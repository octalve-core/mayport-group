import { configuration } from "./server";
import {trustedEdgeIp} from "./edge-trust";
import { allowedRoute, allowedSetCookie, selectedCookies } from "./policy";

function failure(status:number){return Response.json({detail:status===503?"Service temporarily unavailable.":"Request could not be accepted."},{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});}
async function boundedBody(request:Request,max:number){
 if(!request.body)return new Uint8Array();
 const reader=request.body.getReader();const chunks:Uint8Array[]=[];let length=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>max){await reader.cancel();return null;}chunks.push(value);}}
 finally{reader.releaseLock();}
 const result=new Uint8Array(length);let offset=0;for(const c of chunks){result.set(c,offset);offset+=c.length;}return result;
}
export async function relay(request:Request,parts:string[]){
 const query=new URL(request.url).searchParams;
 if(!allowedRoute(request.method,parts,query))return failure(404);
 const config=configuration();
 if(!config)return failure(503);
 const headers=new Headers({accept:"application/json"});
 if(config.gatewaySecret)headers.set("x-mayport-gateway",config.gatewaySecret);
 if(process.env.MAYPORT_TRUST_EDGE_IP==="true"){
  const ip=trustedEdgeIp(request.headers,process.env.MAYPORT_EDGE_IP_SECRET||"");
  if(!config.secure||!ip)return failure(403);
  headers.set("x-mayport-client-ip",ip);
 }
 const cookie=selectedCookies(request.headers.get("cookie")||"",config.secure);
 if(cookie)headers.set("cookie",cookie);
 let body:Uint8Array<ArrayBuffer>|undefined;
 if(request.method!=="GET"){
  if(request.headers.get("origin")!==config.origin || request.headers.get("sec-fetch-site")==="cross-site")return failure(403);
  const csrf=request.headers.get("x-csrftoken");
  if(!csrf||!/^[A-Za-z0-9]{32,64}$/.test(csrf))return failure(403);
  if(request.headers.get("content-type")?.split(";")[0].trim()!=="application/json")return failure(415);
  try{const bytes=await boundedBody(request,131072);if(!bytes)return failure(413);body=new Uint8Array(bytes);}catch{return failure(400);}
  headers.set("origin",config.origin);headers.set("x-csrftoken",csrf);headers.set("content-type","application/json");
 }
 try{
  const upstream=await fetch(config.backend+"/api/v1/"+parts.join("/")+"/"+(query.size?"?"+query.toString():""),{method:request.method,headers,body,cache:"no-store",redirect:"manual",signal:AbortSignal.timeout(12000)});
  if(upstream.status>=300&&upstream.status<400)return failure(503);
  const out=new Headers({"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Content-Type":"application/json"});
  for(const value of upstream.headers.getSetCookie())if(allowedSetCookie(value,config.secure))out.append("Set-Cookie",value);
  const requestId=upstream.headers.get("x-request-id");if(requestId&&/^[0-9a-f-]{36}$/.test(requestId))out.set("X-Request-ID",requestId);
  const retry=upstream.headers.get("retry-after");if(retry&&/^\d{1,8}$/.test(retry))out.set("Retry-After",retry);
  if(!upstream.headers.get("content-type")?.startsWith("application/json")||upstream.status>=500)return new Response(JSON.stringify({detail:"Service temporarily unavailable."}),{status:upstream.status>=500?503:upstream.status,headers:out});
  const reader=upstream.body?.getReader();
  if(!reader)return failure(503);
  const chunks:Uint8Array[]=[];let size=0;
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>4_000_000){await reader.cancel();return failure(503);}chunks.push(value);}}finally{reader.releaseLock();}
  const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
  const text=new TextDecoder("utf-8",{fatal:true}).decode(bytes);JSON.parse(text);
  return new Response(text,{status:upstream.status,headers:out});
 }catch{return failure(503);}
}
