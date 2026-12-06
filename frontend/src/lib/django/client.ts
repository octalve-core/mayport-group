export class PlatformError extends Error{
 constructor(public status:number){super(status===409?"This record changed. Reload before retrying.":status===403?"Access denied or session expired.":status===429?"Too many attempts. Try again later.":status===503?"Service temporarily unavailable.":status===422?"Security verification failed.":"The request could not be completed.");}
}
export async function platform<T>(path:string,method="GET",data?:unknown,publicIntake=false):Promise<T>{
 const headers:Record<string,string>={accept:"application/json"};
 if(method!=="GET"){
  const token=await platform<{csrf_token:string}>(publicIntake?"business/public/intake/csrf":"auth/csrf");
  headers["x-csrftoken"]=token.csrf_token;headers["content-type"]="application/json";
 }
 const response=await fetch("/api/platform/"+path,{method,headers,body:method==="GET"?undefined:JSON.stringify(data??{}),cache:"no-store",credentials:"same-origin"});
 if(!response.ok)throw new PlatformError(response.status);
 return await response.json() as T;
}
