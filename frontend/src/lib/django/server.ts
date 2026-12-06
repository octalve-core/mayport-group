import { cookies } from "next/headers";
import { selectedCookies } from "./policy";

export function configuration() {
 if(process.env.MAYPORT_DJANGO_ENABLED!=="true") return null;
 try {
  const backend=new URL(process.env.MAYPORT_DJANGO_URL||"");
  const origin=new URL(process.env.MAYPORT_BROWSER_ORIGIN||"");
  for(const url of [backend,origin]) {
   if(url.username||url.password||url.pathname!=="/"||url.search||url.hash) return null;
   if(url.protocol!=="https:" && !(process.env.MAYPORT_LOCAL_INTEGRATION==="true" && url.protocol==="http:" && ["localhost","127.0.0.1"].includes(url.hostname)))return null;
  }
  if(backend.origin===origin.origin)return null;
  const gatewaySecret=process.env.MAYPORT_GATEWAY_SECRET||"";
  if(origin.protocol==="https:"&&(gatewaySecret.length<48||new Set(gatewaySecret).size<12))return null;
  return {backend:backend.origin,origin:origin.origin,secure:origin.protocol==="https:",gatewaySecret};
 } catch{return null;}
}
export async function djangoRead<T>(path:string,authenticated=false):Promise<{status:number;data:T|null}> {
 const config=configuration();
 if(!config)return {status:503,data:null};
 try {
  const headers=new Headers({accept:"application/json"});
  if(config.gatewaySecret)headers.set("x-mayport-gateway",config.gatewaySecret);
  if(authenticated){
   const jar=await cookies();
   const cookie=selectedCookies(jar.getAll().map(c=>c.name+"="+c.value).join("; "),config.secure);
   if(cookie)headers.set("cookie",cookie);
  }
  const response=await fetch(config.backend+"/api/v1/"+path,{headers,cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)});
  if(!response.ok||!response.headers.get("content-type")?.startsWith("application/json"))return {status:response.status,data:null};
  return {status:response.status,data:await response.json() as T};
 }catch{return {status:503,data:null};}
}
