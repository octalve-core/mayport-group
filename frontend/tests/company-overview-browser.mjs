import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const require = createRequire(process.env.MAYPORT_BROWSER_PACKAGE + "/package.json");
const { chromium } = require("playwright");
const base = process.env.MAYPORT_BROWSER_URL || "http://127.0.0.1:3000";
const expected = [
  [
    "vision-mission-values",
    "Vision, mission & values",
    "/who-we-are/values"
  ],
  [
    "our-leadership",
    "Our leadership",
    "/who-we-are/leadership"
  ],
  [
    "our-history",
    "Our history",
    "/who-we-are/history"
  ],
  [
    "certifications",
    "Certifications",
    "/who-we-are/certifications"
  ],
  [
    "corporate-policies",
    "Corporate policies",
    "/who-we-are/policies"
  ],
  [
    "our-locations",
    "Our locations",
    "/who-we-are/locations"
  ],
  [
    "contact-us",
    "Contact us",
    "/contact"
  ]
];
const browser = await chromium.launch();
await mkdir("ui-screenshots", {recursive:true});
try {
  for (const width of [320,375,768,1024,1440,1705,1920]) {
    const page = await browser.newPage({viewport:{width,height:900}, reducedMotion:"reduce"});
    const response = await page.goto(base + "/who-we-are");
    assert.equal(response.status(), 200);
    assert.equal(await page.locator("main .ih-hero").count(), 1);
    const panels = page.locator("[data-company-panel]");
    assert.deepEqual(await panels.evaluateAll(els => els.map(el => el.dataset.companyPanel)), expected.map(row=>row[0]));
    for (const [i,[id,title,href]] of expected.entries()) {
      const panel = panels.nth(i);
      assert.equal(await panel.getByRole("heading",{name:title,exact:true}).count(),1);
      assert.equal(await panel.getByRole("link").getAttribute("href"),href);
      await panel.scrollIntoViewIfNeeded();
      await panel.locator("img").evaluateAll(async imgs => {for(const img of imgs) await img.decode();});
      const g = await panel.evaluate(el=>{
        const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,b:r.bottom,r:r.right}};
        return {p:rect(el),a:rect(el.querySelector("[data-panel-intro]")),m:rect(el.querySelector("[data-panel-image]")),c:rect(el.querySelector("[data-panel-copy]")),l:rect(el.querySelector("a")),heading:rect(el.querySelector("h2")),weight:getComputedStyle(el.querySelector("h2")).fontWeight};
      });
      assert.equal(g.weight,"500",id);
      assert.ok(g.p.x>=0&&g.p.r<=width+1,id+" viewport");
      assert.ok(g.heading.r<=g.a.r+1&&g.heading.x>=g.a.x-1,id+" heading");
      assert.ok(g.l.b<=g.c.b+1&&g.l.r<=g.c.r+1,id+" CTA");
      if(width>=768){
        assert.ok(Math.abs(g.a.w-g.m.w)<2&&Math.abs(g.a.y-g.m.y)<2,id+" balanced columns");
        assert.equal(g.a.x<g.m.x,i%2===0,id+" alternating sides");
        assert.ok(Math.abs(g.a.h-g.m.h-g.c.h)<2,id+" full height");
      }else{
        assert.ok(g.a.b<=g.m.y+1&&g.m.b<=g.c.y+1,id+" mobile stack");
      }
      if([375,1705].includes(width)) await panel.screenshot({path:"ui-screenshots/company-"+width+"-"+id+".png"});
    }
    const news=page.locator("main .mh-news-track");
    assert.equal(await news.count(),1);
    assert.ok(await page.evaluate(()=>document.querySelector("[data-company-panel='contact-us']").compareDocumentPosition(document.querySelector("main .mh-news-track")) & Node.DOCUMENT_POSITION_FOLLOWING));
    await news.getByRole("button",{name:"Next story"}).click();
    assert.equal(await news.locator(".mh-news-featured").getAttribute("data-story-index"),"1");
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1), "horizontal overflow "+width);
    if([375,1705].includes(width)) await page.screenshot({path:"ui-screenshots/company-"+width+".png",fullPage:true});
    await page.close();
  }
  const page=await browser.newPage();
  for(const [,,href] of expected) assert.equal((await page.goto(base+href)).status(),200,href);
  await page.close();
  console.log("Who we are: all seven sections, seven viewport sizes, imagery, typography, destinations and newsroom passed.");
} finally {await browser.close();}
