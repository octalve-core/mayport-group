import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const require=createRequire(process.env.MAYPORT_BROWSER_PACKAGE+"/package.json");
const {chromium}=require("playwright");
const base=process.env.MAYPORT_BROWSER_URL||"http://127.0.0.1:3000";
const slugs=["health-safety","environment","community-impact","local-content","esg"];
const browser=await chromium.launch();
await mkdir("ui-screenshots",{recursive:true});
try {
  for(const width of [320,375,768,1024,1440,1706,1920]){
    const page=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});
    assert.equal((await page.goto(base+"/sustainability")).status(),200);
    assert.equal(await page.locator("main .ih-hero").count(),1);
    assert.equal(await page.locator("main h1").count(),1);
    const panels=page.locator("[data-sustainability-panel]");
    assert.deepEqual(await panels.evaluateAll(els=>els.map(el=>el.dataset.sustainabilityPanel)),slugs);
    for(const [i,slug] of slugs.entries()){
      const panel=panels.nth(i);
      await panel.scrollIntoViewIfNeeded();
      const image=panel.locator("img");
      assert.equal(await image.getAttribute("src"),"/images/sustainability/overview/"+slug+".svg");
      await image.evaluate(el=>el.decode());
      assert.equal(await panel.locator('a[href="/sustainability/'+slug+'"]').count(),1);
      const g=await panel.evaluate(el=>{
        const h=el.querySelector("h2"),r=el.getBoundingClientRect(),hr=h.getBoundingClientRect(),img=el.querySelector("img").parentElement.getBoundingClientRect();
        return {bg:getComputedStyle(el).backgroundColor,weight:getComputedStyle(h).fontWeight,width:r.width,headingWidth:hr.width,circle:img.width,circleH:img.height,scroll:el.scrollWidth};
      });
      assert.equal(g.bg,i%2===0?"rgb(11, 45, 113)":"rgb(255, 255, 255)",slug);
      assert.equal(g.weight,"500",slug);
      assert.ok(g.headingWidth<=g.width&&g.scroll<=g.width+1,slug);
      assert.ok(Math.abs(g.circle-g.circleH)<1,slug);
      if([375,1706].includes(width))await panel.screenshot({path:"ui-screenshots/sustainability-"+width+"-"+slug+".png"});
    }
    const news=page.locator("main .mh-news-track");
    assert.equal(await news.count(),1);
    assert.ok(await page.evaluate(()=>document.querySelector("[data-sustainability-panel='esg']").compareDocumentPosition(document.querySelector("main .mh-news-track"))&Node.DOCUMENT_POSITION_FOLLOWING));
    await news.getByRole("button",{name:"Next story"}).click();
    assert.equal(await news.locator(".mh-news-featured").getAttribute("data-story-index"),"1");
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"overflow "+width);
    if([375,1706].includes(width))await page.screenshot({path:"ui-screenshots/sustainability-"+width+".png",fullPage:true});
    await page.close();
  }
  const page=await browser.newPage();
  for(const slug of slugs)assert.equal((await page.goto(base+"/sustainability/"+slug)).status(),200,slug);
  await page.close();
  console.log("Sustainability: five panels, local SVGs, seven widths, all destinations and newsroom passed.");
}finally{await browser.close();}
