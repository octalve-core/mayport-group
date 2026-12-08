import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const require = createRequire(process.env.MAYPORT_BROWSER_PACKAGE + "/package.json");
const { chromium } = require("playwright");
const base = process.env.MAYPORT_BROWSER_URL || "http://127.0.0.1:3000";
const browser = await chromium.launch();
await mkdir("ui-screenshots", {recursive:true});
try {
  for (const width of [320,375,768,1024,1440,1706,1920]) {
    const page = await browser.newPage({viewport:{width,height:900}, reducedMotion:"reduce"});
    assert.equal((await page.goto(base + "/services")).status(),200);
    assert.equal(await page.locator("main .ih-hero").count(),1);
    assert.equal(await page.locator("main h1").count(),1);
    const capabilities = page.locator("[data-services-capabilities]");
    assert.deepEqual(await capabilities.locator(".mh-division h3").allTextContents(),["Upstream","Midstream","Downstream","Shipping"]);
    assert.equal(await capabilities.locator('a[href="/services"]').isVisible(),false,"No redundant self-link");
    for (const image of await capabilities.locator("img").all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate(el=>el.decode());
    }
    const newsroom = page.locator("main .mh-news-track");
    assert.equal(await newsroom.count(),1);
    await newsroom.getByRole("button",{name:"Next story"}).click();
    assert.equal(await newsroom.locator(".mh-news-featured").getAttribute("data-story-index"),"1");
    const cta = page.locator("[data-services-cta]");
    assert.equal(await cta.count(),1);
    assert.ok(await page.evaluate(()=>document.querySelector("main .mh-news-track").compareDocumentPosition(document.querySelector("[data-services-cta]")) & Node.DOCUMENT_POSITION_FOLLOWING));
    const styles=await cta.evaluate(el=>({background:getComputedStyle(el).backgroundColor,weight:getComputedStyle(el.querySelector("h2")).fontWeight,heading:el.querySelector("h2").getBoundingClientRect().width,width:el.getBoundingClientRect().width}));
    assert.equal(styles.background,"rgb(11, 45, 113)");
    assert.equal(styles.weight,"500");
    assert.ok(styles.heading<=styles.width);
    const link=cta.getByRole("link",{name:"Make an enquiry"});
    assert.equal(await link.getAttribute("href"),"/contact/enquiry?type=service");
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"horizontal overflow "+width);
    if([375,1706].includes(width)){
      await cta.screenshot({path:"ui-screenshots/services-cta-"+width+".png"});
      await page.screenshot({path:"ui-screenshots/services-"+width+".png",fullPage:true});
    }
    if(width===1440){
      await link.click();
      await page.waitForURL("**/contact/enquiry?type=service");
      await page.waitForFunction(()=>document.querySelector('select[name="type"]')?.value==="service");
      await page.goto(base+"/");
      assert.equal(await page.locator('main a[href="/services"]').first().isVisible(),true,"Homepage self-link retained as navigation");
    }
    await page.close();
  }
  const page=await browser.newPage();
  for(const slug of ["upstream","procurement-logistics","downstream","marine-offshore","engineering-construction","fabrication","calibration-technical"]) assert.equal((await page.goto(base+"/services/"+slug)).status(),200,slug);
  await page.close();
  console.log("Services overview: shared components, seven viewport widths, specialist routes and enquiry navigation passed.");
}finally{await browser.close();}
