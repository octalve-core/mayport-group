import http from "node:http";
const common={summary:"Test record for browser verification only.",published_at:"2026-12-01T12:00:00Z",revision:1,body:"Test record body."};
const video=(slug,title,id)=>({...common,id:slug,slug,kind:"media",title,publication:{url:"https://www.youtube.com/watch?v="+id,language:"en",category:"Operations",featured:false,display_order:0,cover:"operations"}});
const doc=(slug,title,language,category,cover,date=common.published_at)=>({...common,id:slug,slug,kind:"document",title,published_at:date,publication:{url:"https://drive.google.com/file/d/"+slug+"/view",language,category,featured:false,display_order:0,cover}});
const media=[video("video-one","Technical video one","abcdefghijk"),video("video-two","Marine video two","lmnopqrstuv")];
const documents=[doc("doc-one","Corporate profile","en","Profile","capability"),doc("doc-two","Environmental policy","fr","Policy","policy"),doc("doc-three","Safety guidance","en","Policy","policy","2026-10-01T12:00:00Z")];
const second={media:[video("video-three","Video on next page","zyxwvutsrqp")],document:[doc("doc-four","Earlier publication","en","Profile","default","2025-03-01T12:00:00Z")]};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,"http://127.0.0.1");
 const send=(status,data)=>{res.writeHead(status,{"Content-Type":"application/json"});res.end(JSON.stringify(data));};
 const match=/^\/api\/v1\/business\/public\/content\/(media|document)\/(?:([a-z0-9-]+)\/)?$/.exec(u.pathname);
 if(req.method!=="GET"||!match)return send(404,{});
 const [,kind,slug]=match;
 const first=kind==="media"?media:documents;
 if(slug){const item=[...first,...second[kind]].find(record=>record.slug===slug);return send(item?200:404,item??{});}
 const page=u.searchParams.get("page")||"1";
 const records=page==="1"?first:page==="2"?second[kind]:[];
 return send(200,{results:records.map(({body,...record})=>record),next_page:page==="1"?2:null});
});
server.listen(8765,"127.0.0.1");
