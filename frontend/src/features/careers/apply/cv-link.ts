export function cvLink(value:string):string|null{
 try{
  const u=new URL(value.trim());
  if(u.protocol!=="https:"||u.username||u.password||u.port||!["drive.google.com","docs.google.com","onedrive.live.com","1drv.ms","www.dropbox.com","dropbox.com"].includes(u.hostname))return null;
  return u.href;
 }catch{return null;}
}
