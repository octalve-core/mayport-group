"""Recover only complete scanlines from corrupt, non-interlaced PNG assets.
Run once against the known damaged source revision. Never fabricate lost pixels.
Outputs are separately reviewed before committing. Uses Python stdlib + Pillow.
"""
import base64, binascii, hashlib, io, json, struct, sys, zlib
from pathlib import Path
from PIL import Image

path=Path(sys.argv[1])
data=path.read_bytes()
assert data[:8]==b"\x89PNG\r\n\x1a\n"
pos=8
header=None
parts=[]
while pos+12<=len(data):
    n,kind=struct.unpack(">I4s",data[pos:pos+8])
    end=pos+12+n
    if end>len(data):break
    payload=data[pos+8:pos+8+n]
    if binascii.crc32(kind+payload)&0xffffffff!=struct.unpack(">I",data[end-4:end])[0]:break
    if kind==b"IHDR":header=payload
    elif kind==b"IDAT":parts.append(payload)
    elif kind==b"IEND":raise SystemExit("Source already complete; refusing unnecessary repair.")
    pos=end
w,h,depth,colour,compression,filter_method,interlace=struct.unpack(">IIBBBBB",header)
assert depth==8 and colour in (2,6) and compression==filter_method==interlace==0
stride=1+w*(3 if colour==2 else 4)
raw=zlib.decompressobj().decompress(b"".join(parts))
rows=min(h,len(raw)//stride)
assert rows>=64 and rows<h
def chunk(kind,payload):
    return struct.pack(">I",len(payload))+kind+payload+struct.pack(">I",binascii.crc32(kind+payload)&0xffffffff)
recovered=b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",w,rows,depth,colour,0,0,0))+chunk(b"IDAT",zlib.compress(raw[:rows*stride],9))+chunk(b"IEND",b"")
im=Image.open(io.BytesIO(recovered));im.load()
# Preserve all recovered rows. Indexed PNG keeps the binary export small; no upscaling.
im=im.convert("RGB").quantize(colors=256,method=Image.Quantize.MEDIANCUT)
out=io.BytesIO();im.save(out,format="PNG",optimize=True)
result=out.getvalue()
with Image.open(io.BytesIO(result)) as verify:verify.verify()
encoded=base64.b64encode(result).decode()
chunks=[encoded[i:i+4096] for i in range(0,len(encoded),4096)]
print("MAYPORT_IMAGE_META "+json.dumps({"path":str(path),"original_width":w,"original_height":h,"recovered_rows":rows,"bytes":len(result),"sha256":hashlib.sha256(result).hexdigest(),"chunks":len(chunks)}))
for i,part in enumerate(chunks):print("MAYPORT_IMAGE_CHUNK "+json.dumps({"i":i,"data":part}))
