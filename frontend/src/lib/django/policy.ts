// Explicit browser-facing route and method allowlist. No generic upstream proxy.
const uuid="[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const slug="[A-Za-z0-9_-]{1,160}";
const rules: [string,RegExp][] = [
 ["GET", /^auth\/csrf$/], ["POST", /^auth\/(login|login\/finish|enroll|enroll\/finish|logout)$/],
 ["GET", /^accounts\/me$/],
 ["GET", /^business\/public\/intake\/csrf$/],
 ["POST", /^business\/public\/(enquiries|applications)$/],
 ["GET", /^business\/(content|enquiries|applications|assets|notifications|audit|staff\/resources)$/],
 ["POST", /^business\/(content|assets)$/],
 ["GET",new RegExp("^business/(content|enquiries|applications)/"+uuid+"$")],
 ["PATCH",new RegExp("^business/(enquiries|applications)/"+uuid+"$")],
 ["GET",new RegExp("^business/content/"+uuid+"/revisions$")],
 ["POST",new RegExp("^business/content/"+uuid+"/(revisions|actions)$")],
 ["POST",new RegExp("^business/notifications/"+uuid+"/read$")],
 ["GET",new RegExp("^business/staff/resources/"+slug+"$")],
];
export function allowedRoute(method:string,parts:string[],search:URLSearchParams) {
 if(parts.some(p=>!p||p.length>160||!/^[A-Za-z0-9_-]+$/.test(p))) return false;
 const path=parts.join("/");
 if(!rules.some(([verb,pattern])=>verb===method&&pattern.test(path))) return false;
 const values=search.getAll("page");
 return [...search.keys()].every(k=>k==="page") && values.length<=1 && (!values.length || (method==="GET" && /^\d{1,5}$/.test(values[0]) && Number(values[0])>=1 && Number(values[0])<=10000));
}
export const djangoCookies = ["__Host-mayport_django_session","__Host-mayport_csrf","mayport_django_session","mayport_csrf"] as const;
export function selectedCookies(raw:string,secure:boolean) {
 const names=secure?djangoCookies.slice(0,2):djangoCookies.slice(2);
 return raw.split(";").map(s=>s.trim()).filter(s=>names.some(n=>s.startsWith(n+"=")) && /^[A-Za-z0-9_-]+=[A-Za-z0-9._~%+-]*$/.test(s)).join("; ");
}
export function allowedSetCookie(raw:string,secure:boolean) {
 const names=secure?djangoCookies.slice(0,2):djangoCookies.slice(2);
 const pieces=raw.split(";").map(s=>s.trim());
 const name=pieces[0].split("=")[0];
 if(!names.some(n=>n===name))return false;
 const attrs=pieces.slice(1).map(p=>p.toLowerCase());
 return attrs.includes("path=/") && attrs.includes("samesite=lax") &&
 !attrs.some(p=>p.startsWith("domain=")) && (!secure||attrs.includes("secure")) &&
 (!name.endsWith("session")||attrs.includes("httponly"));
}
