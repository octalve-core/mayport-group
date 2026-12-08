import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const require=createRequire(process.env.MAYPORT_BROWSER_PACKAGE+"/package.json");
const {chromium}=require("playwright");
const base=process.env.MAYPORT_BROWSER_URL||"http://127.0.0.1:3000";
const browser=await chromium.launch();
await mkdir("ui-screenshots",{recursive:true});
try {
  for(const width of [320,375,768,1024,1440,1920]){
    const page=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});
    assert.equal((await page.goto(base+"/media")).status(),200);
    assert.equal(await page.locator("main .ih-hero").count(),1);
    assert.equal(await page.locator("main .mh-news-track").count(),1);
    assert.equal(await page.locator("[data-featured-videos]").count(),1);
    assert.equal(await page.locator("[data-corporate-documents]").count(),1);
    assert.equal(await page.locator("[data-newsroom-contact] a").getAttribute("href"),"/contact/enquiry?type=media");
    assert.equal(await page.locator("[data-featured-videos] iframe").count(),0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"overflow "+width);
    if([375,1440].includes(width))await page.screenshot({path:"ui-screenshots/newsroom-"+width+".png",fullPage:true});
    await page.route("https://www.youtube-nocookie.com/**",route=>route.fulfill({status:200,contentType:"text/html",body:"<!doctype html><title>Test embed</title><p>Test player</p>"}));
    assert.equal((await page.goto(base+"/newsroom-ui-verification")).status(),200);
    const videos=page.locator("[data-featured-videos]");
    assert.equal(await videos.locator("iframe").count(),0);
    await videos.getByRole("button",{name:"Play Example technical video (loads YouTube)",exact:true}).click();
    const iframe=videos.locator("iframe");
    assert.equal(await iframe.count(),1);
    assert.match(await iframe.getAttribute("src"),/^https:\/\/www\.youtube-nocookie\.com\/embed\/abcdefghijk\?/);
    await iframe.contentFrame().getByText("Test player").waitFor();
    await videos.getByRole("button",{name:"Next video"}).click();
    assert.equal(await videos.locator("iframe").count(),0);
    assert.equal(await videos.getByRole("heading",{name:"Example marine video"}).count(),1);
    await videos.getByRole("button",{name:"Previous video"}).click();
    assert.equal(await videos.getByRole("heading",{name:"Example technical video"}).count(),1);
    const doc=page.locator("[data-document-card]");
    assert.equal(await doc.count(),1);
    assert.match(await doc.innerText(),/French/);
    assert.equal(await doc.locator("a").getAttribute("href"),"https://drive.google.com/file/d/example/view");
    assert.equal(await doc.locator("a").getAttribute("rel"),"noopener noreferrer");
    await doc.locator("img").scrollIntoViewIfNeeded();
    await doc.locator("img").evaluate(el=>el.decode());
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"fixture overflow "+width);
    if([375,1440].includes(width))await page.screenshot({path:"ui-screenshots/newsroom-populated-"+width+".png",fullPage:true});
    await page.close();
  }
  console.log("Newsroom responsive layouts, approved media cards, click-to-play embed and document link checks passed.");
} finally {await browser.close();}
