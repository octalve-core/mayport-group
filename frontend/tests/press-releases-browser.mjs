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
  assert.equal((await page.goto(base+"/media/press-releases")).status(),200);
  assert.equal(await page.locator("main .ih-hero").count(),1);
  const cards=page.locator("[data-press-card]");
  assert.equal(await cards.count(),4);
  const boxes=await cards.evaluateAll(els=>els.map(el=>{const b=el.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height};}));
  assert.ok(boxes.every(b=>Math.abs(b.h-boxes[0].h)<2&&Math.abs(b.w-boxes[0].w)<2),"equal card size "+width);
  if(width>=768){assert.ok(Math.abs(boxes[0].y-boxes[1].y)<2);assert.ok(boxes[1].x>boxes[0].x);}
  else assert.ok(boxes[1].y>boxes[0].y);
  for(const card of await cards.all()){
    assert.equal(await card.locator("h3").evaluate(el=>getComputedStyle(el).color),"rgb(255, 255, 255)");
    assert.equal(await card.locator("h3").evaluate(el=>getComputedStyle(el).fontWeight),"500");
    await card.locator("img").scrollIntoViewIfNeeded();
    await card.locator("img").evaluate(el=>el.decode());
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"listing overflow "+width);
  if([375,1440].includes(width))await page.screenshot({path:"ui-screenshots/press-grid-"+width+".png",fullPage:true});
  await cards.first().locator("a").click();
  await page.waitForURL("**/published/news/article-one");
  await page.locator("[data-press-article]").waitFor();
  assert.equal(await page.locator("main h1").innerText(),"A concise technical update");
  assert.match(await page.title(),/A concise technical update/);
  const article=page.locator("[data-press-article]>article");
  assert.equal(await article.evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(255, 255, 255)");
  assert.equal(await article.locator("h1").evaluate(el=>getComputedStyle(el).color),"rgb(36, 39, 44)");
  const body=page.locator("[data-article-body]");
  assert.equal(await body.getByRole("heading",{name:"Technical considerations"}).count(),1);
  assert.equal(await body.locator("ul li").count(),2);
  assert.equal(await body.locator("ol li").count(),2);
  assert.equal(await body.locator("em").count(),0);
  assert.match(await body.innerText(),/<em>Literal text, not HTML<\/em>/);
  const related=page.locator("[data-related-news]");
  assert.equal(await related.evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(11, 45, 113)");
  assert.equal(await related.locator(".mh-news-slide").count(),3);
  assert.equal(await related.locator('a[href="/published/news/article-one"]').count(),0);
  assert.equal(await related.locator(".mh-news-featured h3").innerText(),"A much longer technical article title to demonstrate that the adjacent publication card maintains exactly the same size and alignment on desktop");
  await related.getByRole("button",{name:"Next story"}).click();
  assert.equal(await related.locator(".mh-news-featured").getAttribute("data-story-index"),"1");
  assert.equal(await page.locator("[data-newsroom-contact] a").getAttribute("href"),"/contact/enquiry?type=media");
  assert.ok(await page.evaluate(()=>document.querySelector("[data-related-news]").compareDocumentPosition(document.querySelector("[data-newsroom-contact]"))&Node.DOCUMENT_POSITION_FOLLOWING));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"article overflow "+width);
  if([375,1440].includes(width))await page.screenshot({path:"ui-screenshots/article-"+width+".png",fullPage:true});
  await page.close();
 }
 const page=await browser.newPage();
 await page.goto(base+"/published/news");
 assert.ok(page.url().endsWith("/media/press-releases"));
 await page.goto(base+"/media/press-releases?page=2");
 assert.equal(await page.locator("[data-press-card]").count(),0);
 assert.equal((await page.goto(base+"/published/news/not-published")).status(),404);
 await page.close();
 console.log("Press releases: listing, article, related stories, pagination and missing record checks passed.");
}finally{await browser.close();}
