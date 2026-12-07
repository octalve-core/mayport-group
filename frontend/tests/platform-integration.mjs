import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createRequire} from "node:module";
const require=createRequire(process.env.MAYPORT_BROWSER_PACKAGE+"/package.json");
const {chromium}=require("playwright");
const fixtures=JSON.parse(await readFile(process.env.MAYPORT_TEST_FIXTURES,"utf8"));
const base="http://localhost:3000";
const browser=await chromium.launch();
const contexts=[];
async function makeContext(){const context=await browser.newContext({viewport:{width:1440,height:900}});contexts.push(context);return context;}
async function credentials(page,fixture){
 await page.getByLabel("Email address").fill(fixture.email);
 await page.getByLabel("Password",{exact:true}).fill(fixture.password);
 await page.getByRole("button",{name:"Sign in securely"}).click();
}
async function privileged(role){
 const context=await makeContext();const page=await context.newPage();const fixture=fixtures[role];
 await page.goto(base+"/sign-in");
 const cdp=await context.newCDPSession(page);
 await cdp.send("WebAuthn.enable");
 await cdp.send("WebAuthn.addVirtualAuthenticator",{options:{protocol:"ctap2",transport:"internal",hasResidentKey:true,hasUserVerification:true,isUserVerified:true,automaticPresenceSimulation:true}});
 await page.getByRole("button",{name:"Have an authorised enrolment code?"}).click();
 await page.getByLabel("Enrolment code").fill(fixture.code);
 await page.getByLabel("Password",{exact:true}).fill(fixture.password);
 await page.getByRole("button",{name:"Register passkey"}).click();
 await page.getByRole("status").filter({hasText:"Passkey enrolled"}).waitFor({timeout:30000});
 await credentials(page,fixture);
 await page.waitForURL("**/admin",{timeout:30000});
 await page.getByRole("heading",{name:"Administration overview"}).waitFor();
 return {context,page,cdp};
}
async function api(page,path,method="GET",data={}){
 return page.evaluate(async ({path,method,data})=>{
  const headers={accept:"application/json"};
  if(method!=="GET"){
   const csrf=await fetch("/api/platform/auth/csrf").then(r=>r.json());
   headers["x-csrftoken"]=csrf.csrf_token;headers["content-type"]="application/json";
  }
  const r=await fetch("/api/platform/"+path,{method,headers,body:method==="GET"?undefined:JSON.stringify(data)});
  return {status:r.status,body:await r.json(),cache:r.headers.get("cache-control")};
 },{path,method,data});
}
try{
 const direct=await fetch("http://127.0.0.1:8000/api/v1/auth/csrf/");assert.equal(direct.status,403);
 const anon=await makeContext();const publicPage=await anon.newPage();
 await publicPage.goto(base+"/admin");await publicPage.waitForURL("**/sign-in");
 assert.equal((await api(publicPage,"accounts/me")).status,403);
 assert.equal((await publicPage.request.post(base+"/api/auth/sign-in",{data:{email:"legacy",password:"legacy"}})).status(),410);
 const staffContext=await makeContext();const staff=await staffContext.newPage();
 await staff.goto(base+"/sign-in");await credentials(staff,fixtures.staff);await staff.waitForURL("**/portal");
 await staff.getByRole("heading",{name:"Staff resources"}).waitFor();
 assert.equal((await api(staff,"business/content")).status,403);
 await staff.goto(base+"/admin");await staff.waitForURL("**/portal");
 const editor=await privileged("editor");
 const reviewer=await privileged("approver");
 await editor.page.goto(base+"/admin/content");
 await editor.page.getByRole("button",{name:"New content"}).click();
 await editor.page.getByLabel("Content type").selectOption("news");
 await editor.page.getByLabel("Unique slug").fill("integration-story");
 await editor.page.getByLabel("Title",{exact:true}).fill("Integration story");
 await editor.page.getByLabel("Summary",{exact:true}).fill("Approved fixture summary");
 await editor.page.getByLabel("Body (plain text)").fill("First published fixture");
 await editor.page.getByRole("button",{name:"Save draft revision"}).click();
 await editor.page.getByRole("heading",{name:"Integration story"}).waitFor();
 const list=await api(editor.page,"business/content");assert.equal(list.status,200);assert.match(list.cache,/no-store/);
 const item=list.body.results.find(row=>row.slug==="integration-story");assert.ok(item);
 assert.equal((await api(editor.page,"business/content/"+item.id+"/actions","POST",{version:item.version,action:"approve"})).status,403);
 let result=await api(editor.page,"business/content/"+item.id+"/actions","POST",{version:item.version,action:"submit"});assert.equal(result.status,200);
 let current=result.body;
 result=await api(reviewer.page,"business/content/"+item.id+"/actions","POST",{version:current.version,action:"approve"});assert.equal(result.status,200);
 current=result.body;
 result=await api(reviewer.page,"business/content/"+item.id+"/actions","POST",{version:current.version,action:"publish"});assert.equal(result.status,200);
 current=result.body;
 await publicPage.goto(base+"/published/news/integration-story");await publicPage.getByText("First published fixture",{exact:true}).waitFor();
 result=await api(editor.page,"business/content/"+item.id+"/revisions","POST",{version:current.version,title:"Updated",summary:"Unapproved draft",body:"Private second revision",closes_at:null});assert.equal(result.status,201);
 await publicPage.reload();await publicPage.getByText("First published fixture",{exact:true}).waitFor();assert.equal(await publicPage.getByText("Private second revision",{exact:true}).count(),0);
 const noCsrf=await editor.page.request.post(base+"/api/platform/business/content",{headers:{origin:base},data:{}});assert.equal(noCsrf.status(),403);
 const crossOrigin=await editor.page.request.post(base+"/api/platform/auth/logout",{headers:{origin:"https://untrusted.invalid","x-csrftoken":"a".repeat(64)},data:{}});assert.equal(crossOrigin.status(),403);
 // The content details sheet intentionally remains open after saving a revision.
 // Dismiss it through the actual UI before testing logout; never force a click through a modal.
 const detail=editor.page.getByRole("dialog",{name:"Integration story"});
 await detail.getByRole("button",{name:"Close details"}).click();
 await detail.waitFor({state:"hidden"});
 await editor.page.getByRole("button",{name:"Sign out",exact:true}).click();await editor.page.waitForURL("**/sign-in");assert.equal((await api(editor.page,"accounts/me")).status,403);
 await staff.getByRole("button",{name:"Sign out",exact:true}).click();await staff.waitForURL("**/sign-in");
 console.log("Live Django + Next.js integration, virtual passkey enrollment/login, publication isolation and permission checks passed");
}finally{for(const context of contexts)await context.close();await browser.close();}
