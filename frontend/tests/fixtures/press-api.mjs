import http from "node:http";
const base={kind:"news",summary:"Editorial fixture for automated verification only.",published_at:"2026-11-30T12:00:00Z",revision:1};
const records=[
 {...base,id:"article-one",slug:"article-one",title:"A concise technical update",publication:{url:"",language:"en",category:"Operations",cover:"operations",featured:false,display_order:0},body:"The first paragraph of the test article.\n\n## Technical considerations\n\nThe second paragraph.\n\n- First point\n- Second point\n\n1. First step\n2. Second step\n\n<em>Literal text, not HTML</em>"},
 {...base,id:"article-two",slug:"article-two",title:"A much longer technical article title to demonstrate that the adjacent publication card maintains exactly the same size and alignment on desktop",publication:{url:"",language:"en",category:"Operations",cover:"marine",featured:false,display_order:0},body:"A second article for the test."},
 {...base,id:"article-three",slug:"article-three",title:"Safety and responsibility",publication:{url:"",language:"en",category:"Safety",cover:"safety",featured:false,display_order:0},body:"A third article for the test."},
 {...base,id:"article-four",slug:"article-four",title:"Corporate information",body:"A legacy news record without metadata."}
];
const prefix="/api/v1/business/public/content/news/";
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,"http://127.0.0.1");
 const send=(status,data)=>{res.writeHead(status,{"Content-Type":"application/json"});res.end(JSON.stringify(data));};
 if(req.method!=="GET")return send(405,{});
 if(u.pathname===prefix){
  const page=u.searchParams.get("page");
  const list=page&&page!=="1"?[]:records.map(({body,...item})=>item);
  return send(200,{results:list,next_page:null});
 }
 if(u.pathname.startsWith(prefix)){
  const item=records.find(item=>u.pathname===prefix+item.slug+"/");
  return send(item?200:404,item??{detail:"Not found"});
 }
 return send(404,{});
});
server.listen(8765,"127.0.0.1");
