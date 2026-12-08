import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const require=createRequire(process.env.MAYPORT_BROWSER_PACKAGE+"/package.json");
const { chromium }=require("playwright");
const base=process.env.MAYPORT_BROWSER_URL||"http://127.0.0.1:3000";
const slugs=["current","completed","case-studies","locations"];
const titles=["Current projects","Completed projects","Project case studies","Operational locations"];
const browser=await chromium.launch();
await mkdir("ui-screenshots",{recursive:true});
try {
  for(const width of [320,375,640,768,1024,1440,1920]){
    const page=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});
    assert.equal((await page.goto(base+"/projects")).status(),200);
    assert.equal(await page.locator("main .ih-hero").count(),1);
    assert.equal(await page.locator("main h1").count(),1);
    const section=page.locator("[data-project-portfolio]");
    const track=section.locator("ul");
    const cards=section.locator("[data-project-card]");
    assert.deepEqual(await cards.locator("h3").allTextContents(),titles);
    for(const [i,slug] of slugs.entries()){
      const card=cards.nth(i);
      assert.equal(await card.getAttribute("href"),"/projects/"+slug);
      assert.equal(await card.locator("h3").evaluate(el=>getComputedStyle(el).fontWeight),"500");
      await card.scrollIntoViewIfNeeded();
      await card.locator("img").evaluate(el=>el.decode());
    }
    await track.evaluate(el=>el.scrollTo({left:0,behavior:"instant"}));
    if(width<1024){
      const previous=section.getByRole("button",{name:"Previous project category"});
      const next=section.getByRole("button",{name:"Next project category"});
      const atStart=()=>page.waitForFunction(()=>{
        const el=document.getElementById("project-portfolio-track");
        return el.scrollLeft<=6 && document.querySelector('button[aria-label="Previous project category"]').disabled;
      });
      await atStart();
      assert.equal(await next.isEnabled(),true);
      await next.click();
      await page.waitForFunction(()=>document.getElementById("project-portfolio-track").scrollLeft>6 && !document.querySelector('button[aria-label="Previous project category"]').disabled);
      await previous.click();
      await atStart();
      // Verify the opposite boundary and button state too, without forcing clicks.
      for(let i=0;i<slugs.length;i++){
        const before=await track.evaluate(el=>({left:el.scrollLeft,remaining:el.scrollWidth-el.clientWidth-el.scrollLeft}));
        if(before.remaining<=6)break;
        await page.waitForFunction(()=>!document.querySelector('button[aria-label="Next project category"]').disabled);
        await next.click();
        await page.waitForFunction(n=>{
          const el=document.getElementById("project-portfolio-track");
          const remaining=el.scrollWidth-el.clientWidth-el.scrollLeft;
          return el.scrollLeft>n+1 && document.querySelector('button[aria-label="Next project category"]').disabled===(remaining<=6);
        },before.left);
      }
      await page.waitForFunction(()=>{
        const el=document.getElementById("project-portfolio-track");
        return el.scrollWidth-el.clientWidth-el.scrollLeft<=6 && document.querySelector('button[aria-label="Next project category"]').disabled;
      });
      await track.evaluate(el=>el.scrollTo({left:0,behavior:"instant"}));
      await atStart();
    }else{
      const geometry=await cards.evaluateAll(els=>els.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,r:r.right};}));
      assert.ok(geometry.every(g=>Math.abs(g.y-geometry[0].y)<2&&Math.abs(g.w-geometry[0].w)<2&&g.r<=width+1));
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"page overflow "+width);
    if([375,1440].includes(width))await section.screenshot({path:"ui-screenshots/projects-"+width+".png"});
    await page.close();
  }
  const page=await browser.newPage();
  for(const slug of slugs)assert.equal((await page.goto(base+"/projects/"+slug)).status(),200,slug);
  await page.close();
  console.log("Projects overview: four category cards, local images, responsive layout, controls and all routes passed.");
}finally{await browser.close();}
