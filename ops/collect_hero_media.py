"""CI-only collection of named, licensed reference photos. Validate and export complete WebP."""
import base64,hashlib,io,json,sys,urllib.request
from pathlib import Path
from PIL import Image,ImageOps
key=sys.argv[1]
record=json.loads(Path("ops/hero-media-sources.json").read_text())["stock"][key]
url=record["cdn"]
assert url.startswith("https://images.unsplash.com/photo-")
request=urllib.request.Request(url,headers={"User-Agent":"Mayport media collection/1.0"})
with urllib.request.urlopen(request,timeout=45) as response:
    data=response.read(20*1024*1024+1)
    if len(data)>20*1024*1024:raise ValueError("Photo exceeds limit")
image=ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGB")
image.load()
image.thumbnail((1800,1600),Image.Resampling.LANCZOS)
assert image.width>=700 and image.height>=350
out=io.BytesIO()
image.save(out,format="WEBP",quality=78,method=6)
raw=out.getvalue()
with Image.open(io.BytesIO(raw)) as check:check.load()
encoded=base64.b64encode(raw).decode()
parts=[encoded[i:i+4096] for i in range(0,len(encoded),4096)]
print("HERO_MEDIA_META "+json.dumps({"key":key,"width":image.width,"height":image.height,"size":len(raw),"sha256":hashlib.sha256(raw).hexdigest(),"parts":len(parts)}))
for i,part in enumerate(parts):print("HERO_MEDIA_CHUNK "+json.dumps({"i":i,"data":part}))
