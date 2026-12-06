import {timingSafeEqual} from "node:crypto";
import {isIP} from "node:net";

// The secret must be inserted by verified Cloudflare ingress after stripping
// client-supplied copies. Never accept CF-Connecting-IP alone on a public origin.
export function trustedEdgeIp(headers:Headers,secret:string):string|null{
 if(secret.length<48||new Set(secret).size<12)return null;
 const supplied=headers.get("x-mayport-edge-key")||"";
 const left=Buffer.from(supplied),right=Buffer.from(secret);
 if(left.length!==right.length||!timingSafeEqual(left,right))return null;
 const ip=headers.get("cf-connecting-ip")||"";
 return ip.length<=45&&isIP(ip)!==0?ip:null;
}
