// Disposable loopback-only TLS termination, not a production proxy.
import https from "node:https";
import http from "node:http";
import fs from "node:fs";
const [key,cert]=process.argv.slice(2);
https.createServer({key:fs.readFileSync(key),cert:fs.readFileSync(cert)},(req,res)=>{
 const headers={...req.headers,"x-forwarded-proto":"https"};
 delete headers["x-forwarded-host"];
 const up=http.request({hostname:"127.0.0.1",port:3000,path:req.url,method:req.method,headers},r=>{
  res.writeHead(r.statusCode,r.headers);r.pipe(res);
 });
 up.on("error",()=>{res.writeHead(502);res.end();});req.pipe(up);
}).listen(3443,"127.0.0.1");
