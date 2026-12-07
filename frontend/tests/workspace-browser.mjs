import assert from "node:assert/strict";
import {createRequire} from "node:module";
const require=createRequire(process.env.MAYPORT_BROWSER_PACKAGE+"/package.json");
const {chromium}=require("playwright");
const browser=await chromium.launch();
const base=process.env.MAYPORT_BROWSER_URL||"http://127.0.0.1:3000";
const row={id:"00000000-0000-4000-8000-000000000002",slug:"synthetic-content",kind:"page",department:"communications",state:"draft",version:1,revision:1,published_version:null,current:{revision:1,title:"Synthetic content",summary:"Browser test only",body:"Synthetic record",closes_at:null,author_id:"00000000-0000-4000-8000-000000000001"}};
try{
 for(const width of [375,768,1440]){
  const page=await browser.newPage({viewport:{width,height:830},reducedMotion:"reduce"});
  let writes=0;
  await page.route("**/api/platform/**",route=>{
   const request=route.request(),url=new URL(request.url());
   if(request.method()!=="GET"){writes++;return route.fulfill({status:403,contentType:"application/json",body:"{}"});}
   const value=url.pathname.endsWith("/revisions")?{results:[row.current]}:url.pathname.endsWith(row.id)?row:{results:[row],next_page:null};
   return route.fulfill({status:200,contentType:"application/json",body:JSON.stringify(value)});
  });
  await page.goto(base+"/ui-verification");
  await page.getByRole("heading",{name:"Administration overview"}).waitFor();
  await page.screenshot({path:"ui-screenshots/workspace-"+width+"-dashboard.png"});
  await page.getByRole("button",{name:"Test content",exact:true}).click();
  await page.getByText("synthetic-content",{exact:true}).filter({visible:true}).waitFor();
  const table=page.getByRole("table",{name:"Content records"});
  assert.equal(await table.isVisible(),width>=1024);
  await page.getByRole("button",{name:"Open",exact:true}).click();
  const dialog=page.getByRole("dialog",{name:"Synthetic content"});
  await dialog.waitFor();
  const rect=await dialog.boundingBox();assert.ok(rect);
  if(width<1024)assert.ok(Math.abs(rect.width-width)<2&&Math.abs(rect.y+rect.height-830)<3,"Mobile bottom sheet");
  else assert.ok(rect.width<width&&Math.abs(rect.x+rect.width/2-width/2)<3,"Desktop modal");
  await dialog.getByRole("button",{name:"Submit for review"}).click();
  await dialog.getByRole("heading",{name:"Confirm submit?"}).waitFor();
  assert.equal(await dialog.getByRole("button",{name:"Approve",exact:true}).count(),0);
  assert.equal(await dialog.getByRole("button",{name:"Publish",exact:true}).count(),0);
  assert.equal(writes,0,"Confirmation does not write");
  await dialog.getByRole("button",{name:"Cancel",exact:true}).click();
  await page.screenshot({path:"ui-screenshots/workspace-"+width+"-detail.png"});
  await page.keyboard.press("Escape");
  await dialog.waitFor({state:"hidden"});
  if(width<1024){await page.getByRole("button",{name:"More workspace navigation"}).click();await page.getByRole("dialog",{name:"Workspace navigation"}).waitFor();await page.keyboard.press("Escape");}
  assert.equal(writes,0);
  await page.goto(base+"/admin");
  await page.waitForURL("**/sign-in");
  await page.close();
 }
 console.log("Workspace desktop tables, mobile cards, sheets and unauthenticated route checks passed");
}finally{await browser.close();}
