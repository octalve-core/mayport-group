export type Draft={name:string;email:string;phone:string;statement:string;cv_url:string;step:number};
const key=(vacancy:string)=>"mayport-career-draft-v1:"+vacancy;
const ttl=7*24*60*60*1000;
async function derive(passphrase:string,salt:Uint8Array<ArrayBuffer>){
 const source=await crypto.subtle.importKey("raw",new TextEncoder().encode(passphrase),"PBKDF2",false,["deriveKey"]);
 return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:600000,hash:"SHA-256"},source,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
function bytes(value:unknown,length?:number):Uint8Array<ArrayBuffer>{
 if(!Array.isArray(value)||value.length>100000||(length!==undefined&&value.length!==length)||!value.every(n=>Number.isInteger(n)&&n>=0&&n<=255))throw Error("Invalid saved draft.");
 return new Uint8Array(value);
}
export async function saveDraft(vacancy:string,draft:Draft,passphrase:string){
 if(passphrase.length<12||passphrase.length>128)throw Error("Choose a passphrase of 12 to 128 characters.");
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const expires=Date.now()+ttl;
 const aad=new TextEncoder().encode(vacancy+":"+expires);
 const encrypted=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad},await derive(passphrase,salt),new TextEncoder().encode(JSON.stringify(draft)));
 localStorage.setItem(key(vacancy),JSON.stringify({v:1,expires,salt:Array.from(salt),iv:Array.from(iv),cipher:Array.from(new Uint8Array(encrypted))}));
}
export function deleteDraft(vacancy:string){localStorage.removeItem(key(vacancy));}
export async function restoreDraft(vacancy:string,passphrase:string):Promise<Draft>{
 const raw=localStorage.getItem(key(vacancy));if(!raw)throw Error("No saved draft for this vacancy in this browser.");
 const data=JSON.parse(raw);
 if(data.v!==1||typeof data.expires!=="number"||data.expires<=Date.now()){deleteDraft(vacancy);throw Error("The saved draft has expired.");}
 if(passphrase.length<12||passphrase.length>128)throw Error("Enter your saved passphrase.");
 let result:Draft;
 try{
  const decrypted=await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes(data.iv,12),additionalData:new TextEncoder().encode(vacancy+":"+data.expires)},await derive(passphrase,bytes(data.salt,16)),bytes(data.cipher));
  result=JSON.parse(new TextDecoder().decode(decrypted));
 }catch{throw Error("Could not unlock the draft. Check your passphrase.");}
 const limits={name:160,email:320,phone:40,statement:5000,cv_url:2048};
 for(const field of Object.keys(limits) as (keyof typeof limits)[])if(typeof result[field]!=="string"||result[field].length>limits[field])throw Error("Invalid saved draft.");
 if(![0,1,2].includes(result.step))throw Error("Invalid saved step.");
 return result;
}
