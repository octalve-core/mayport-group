import assert from "node:assert/strict";
import {readFile,readdir} from "node:fs/promises";
import {inflateSync} from "node:zlib";
import path from "node:path";
import test from "node:test";

async function files(dir){
 const entries=await readdir(dir,{withFileTypes:true});
 return (await Promise.all(entries.map(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]))).flat();
}
function crc32(buffer){
 let crc=0xffffffff;
 for(const byte of buffer){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
 return (crc^0xffffffff)>>>0;
}
test("Every repository PNG contains valid CRCs, complete pixel data and a terminating IEND",async()=>{
 for(const file of (await files("public")).filter(p=>p.endsWith(".png"))){
  const data=await readFile(file);
  assert.equal(data.subarray(0,8).toString("hex"),"89504e470d0a1a0a",file);
  let pos=8,ihdr,ended=false;const compressed=[];
  while(pos+12<=data.length){
   const length=data.readUInt32BE(pos),end=pos+12+length;
   assert.ok(end<=data.length,"Truncated PNG chunk: "+file);
   const kind=data.toString("ascii",pos+4,pos+8);
   assert.equal(crc32(data.subarray(pos+4,end-4)),data.readUInt32BE(end-4),"PNG CRC: "+file);
   if(kind==="IHDR")ihdr=data.subarray(pos+8,end-4);
   if(kind==="IDAT")compressed.push(data.subarray(pos+8,end-4));
   pos=end;
   if(kind==="IEND"){ended=true;break;}
  }
  assert.ok(ended&&pos===data.length&&ihdr&&compressed.length,"Incomplete PNG: "+file);
  const raw=inflateSync(Buffer.concat(compressed),{maxOutputLength:100*1024*1024});
  const width=ihdr.readUInt32BE(0),height=ihdr.readUInt32BE(4),depth=ihdr[8],channels={0:1,2:3,3:1,4:2,6:4}[ihdr[9]];
  assert.ok(width&&height&&channels&&raw.length,file);
  if(ihdr[12]===0)assert.equal(raw.length,(1+Math.ceil(width*channels*depth/8))*height,"Incomplete image scanlines: "+file);
 }
});
