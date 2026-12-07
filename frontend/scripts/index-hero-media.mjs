import { readdir,writeFile } from "node:fs/promises";
import path from "node:path";
const root=path.resolve("public/header");
const out=Object.create(null);
const images=[".webp",".avif",".jpg",".jpeg",".png"];
const videos=[".mp4",".webm"];
async function walk(dir){
 for(const item of await readdir(dir,{withFileTypes:true})){
  const full=path.join(dir,item.name);
  if(item.isDirectory()){await walk(full);continue;}
  if(!item.isFile())continue;
  const ext=path.extname(item.name).toLowerCase();
  if(!images.includes(ext)&&!videos.includes(ext))continue;
  const rel=path.relative(root,full).split(path.sep).join("/");
  const key=rel.slice(0,-ext.length);
  if(!/^[a-z0-9-]+(?:\/[a-z0-9-]+)+$/.test(key))throw Error("Invalid hero filename: "+rel);
  const field=images.includes(ext)?"image":"video",order=field==="image"?images:videos;
  const record=out[key]??(out[key]={});
  if(!record[field]||order.indexOf(ext)<order.indexOf(path.extname(record[field]).toLowerCase()))record[field]="/header/"+rel;
 }
}
await walk(root);
const sorted=Object.fromEntries(Object.entries(out).sort(([a],[b])=>a.localeCompare(b)));
await writeFile("src/lib/hero-media.generated.json",JSON.stringify(sorted,null,2)+"\n");
console.log("Indexed "+Object.keys(sorted).length+" local inner-page hero media keys.");
