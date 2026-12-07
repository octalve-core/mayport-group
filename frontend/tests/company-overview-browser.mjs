import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {createRequire} from "node:module";
const require=createRequire(process.env.MAYPORT_BROWSER_PACKAGE+"/package.json");
const {chromium}=require("playwright");
const browser=await chromium.launch();
const base=process.env.MAYPORT_BROWSER_URL||"http://127.0.0.1:3000";
const expected=[
 ["vision-mission-values","Vision, mission & values","/who-we-are/values"],
 ["our-leadership","Our leadership","/who-we-are/leadership"],
 ["our-history","Our history","/who-we-are/history"],
 ["certifications","Certifications","/who-we-are/certifications"],
 ["corporate-policies","Corporate policies","/who-we-are/policies"],
 ["our-locations","Our locations","/who-we-are/locations"],
 ["contact-us","Contact us","/contact"],
];
await mkdir("ui-screenshots",{recursive:true});
try{
 for(const width of [320,375,768,1024,1440,1705,1920]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});
  await page.route("https://images.unsplash.com/**",route=>route.abort());
  const response=await page.goto(base+"/who-we-are");
  assert.equal(response.status(),200);
  const panels=page.locator("[data-company-panel]");
  assert.deepEqual(await panels.evaluateAll(els=>els.map(el=>el.dataset.companyPanel)),expected.map(x=>x[0]));
  assert.equal(await page.locator("main h1").count(),1);
  for(let i=0;i<expected.length;i++){
   const panel=panels.nth(i);
   const [id,title,href]=expected[i];
   assert.equal(await panel.getByRole("heading",{name:title,exact:true}).count(),1);
   const link=panel.getByRole("link");
   assert.equal(await link.count(),1);
   assert.equal(await link.getAttribute("href"),href);
   const geom=await panel.evaluate(el=>{
    const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,b:r.bottom}};
    const intro=el.querySelector("[data-panel-intro]"),story=el.querySelector("[data-panel-story]"),img=el.querySelector("[data-panel-image]"),heading=el.querySelector("h2");
    return {panel:rect(el),intro:rect(intro),story:rect(story),img:rect(img),heading:rect(heading),copy:rect(el.querySelector("[data-panel-copy]")),link:rect(el.querySelector("a")),weight:getComputedStyle(heading).fontWeight,radius:parseFloat(getComputedStyle(el).borderTopLeftRadius)};
   });
   assert.equal(geom.weight,"500",id+" weight");assert.ok(geom.radius>=12,id+" radius");
   assert.ok(geom.panel.x>=0&&geom.panel.x+geom.panel.w<=width+1,id+" width");
   assert.ok(geom.heading.x>=geom.intro.x&&geom.heading.x+geom.heading.w<=geom.intro.x+geom.intro.w+1,id+" heading");
   assert.ok(geom.img.h>100,id+" image height");
   assert.ok(geom.link.b<=geom.copy.b+1,id+" CTA fits supporting panel "+JSON.stringify(geom));
   if(width>=768){
    assert.ok(Math.abs(geom.intro.w-geom.story.w)<2&&Math.abs(geom.intro.y-geom.story.y)<2&&Math.abs(geom.intro.h-geom.story.h)<2,id+" balanced columns "+JSON.stringify(geom));
    assert.equal(geom.intro.x<geom.story.x,i%2===0,id+" alternation");
    assert.ok(Math.abs(geom.img.h-geom.story.h/2)<3,id+" balanced image/story "+JSON.stringify(geom));
   }else{
    assert.ok(geom.intro.b<=geom.story.y+1&&Math.abs(geom.intro.w-geom.story.w)<2,id+" mobile stack");
   }
   await panel.locator("img").evaluateAll(async images=>{for(const img of images)await img.decode();});
   if([375,1705].includes(width))await panel.screenshot({path:"ui-screenshots/company-"+width+"-"+id+".png",animations:"disabled"});
  }
  assert.equal(await page.locator("main .mh-news-track").count(),1);
  const order=await page.evaluate(()=>document.querySelector("[data-company-panel='contact-us']").compareDocumentPosition(document.querySelector("main .mh-news-track"))&Node.DOCUMENT_POSITION_FOLLOWING);
  assert.ok(order,"Newsroom follows all seven panels");
  const news=page.locator("main .mh-news-track");assert.equal(await news.getByRole("heading",{name:"Latest at Mayport",level:2,exact:true}).count(),1);await news.getByRole("button",{name:"Next story"}).click();assert.equal(await news.locator(".mh-news-featured").getAttribute("data-story-index"),"1");
  const dimensions=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,content:document.documentElement.scrollWidth}));assert.ok(dimensions.content<=dimensions.viewport+1,JSON.stringify(dimensions));
  if([375,1705].includes(width))await page.screenshot({path:"ui-screenshots/company-"+width+"-complete.png",fullPage:true,animations:"disabled"});
  await page.close();
 }
 const page=await browser.newPage();
 for(const [,,href] of expected){const res=await page.goto(base+href);assert.equal(res.status(),200,href);}
 await page.close();
 console.log("Who we are: seven panels, all destinations, seven responsive widths, imagery, typography and newsroom passed");
}finally{await browser.close();}
