import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {mkdir} from "node:fs/promises";
const require=createRequire(process.env.MAYPORT_BROWSER_PACKAGE+"/package.json");
const {chromium}=require("playwright");
const base=process.env.MAYPORT_BROWSER_URL||"http://127.0.0.1:3000";
const browser=await chromium.launch();
await mkdir("ui-screenshots",{recursive:true});
try{
 for(const width of [320,375,768,1024,1440,1920]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce"});
  await page.route("https://www.youtube-nocookie.com/**",route=>route.fulfill({status:200,contentType:"text/html",body:"<!doctype html><title>Fixture player</title><p>Fixture player</p>"}));
  assert.equal((await page.goto(base+"/media/gallery")).status(),200);
  assert.equal(await page.locator("main .ih-hero").count(),1);
  const videos=page.locator("[data-library-video]");
  assert.equal(await videos.count(),2);
  assert.equal(await videos.locator("iframe").count(),0);
  for(const video of await videos.all()){
   await video.locator("img").scrollIntoViewIfNeeded();
   await video.locator("img").evaluate(el=>el.decode());
   const geometry=await video.evaluate(el=>{const p=el.querySelector("[data-video-player]").getBoundingClientRect(),h=el.querySelector("h3").getBoundingClientRect();return {pX:p.x,pY:p.y,pBottom:p.bottom,hX:h.x,hY:h.y};});
   if(width>=768)assert.ok(geometry.hX>geometry.pX&&Math.abs(geometry.hY-geometry.pY)<2);
   else assert.ok(geometry.hY>=geometry.pBottom);
  }
  await videos.first().getByRole("button",{name:"Play Technical video one (loads YouTube)"}).click();
  await videos.first().locator("iframe").contentFrame().getByText("Fixture player").waitFor();
  assert.match(await videos.first().locator("iframe").getAttribute("src"),/youtube-nocookie\.com\/embed\/abcdefghijk/);
  assert.equal(await videos.last().locator("iframe").count(),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"video overflow "+width);
  if([375,1440].includes(width))await page.screenshot({path:"ui-screenshots/video-library-"+width+".png",fullPage:true});
  await page.getByRole("link",{name:"Next page →"}).click();
  await page.waitForURL("**/media/gallery?page=2");
  await page.getByRole("heading",{name:"Video on next page"}).waitFor();
  assert.equal(await page.locator("[data-library-video]").count(),1);
  assert.match(await page.locator("[data-library-video]").innerText(),/Video on next page/);
  await page.goto(base+"/media/documents");
  assert.equal(await page.locator("main .ih-hero").count(),1);
  const rows=page.locator("[data-publication-row]");
  assert.equal(await rows.count(),3);
  const first=await rows.nth(0).boundingBox(),second=await rows.nth(1).boundingBox();
  if(width>=768){assert.ok(second.x>first.x&&Math.abs(first.y-second.y)<2);assert.ok(Math.abs(first.width-second.width)<2);}
  else assert.ok(second.y>first.y);
  for(const row of await rows.all()){
   await row.locator("img").scrollIntoViewIfNeeded();
   await row.locator("img").evaluate(el=>el.decode());
   assert.equal(await row.locator("a").first().getAttribute("rel"),"noopener noreferrer");
   assert.match(await row.locator("a").first().getAttribute("href"),/^https:\/\/drive\.google\.com/);
  }
  await page.getByLabel("Language",{exact:true}).selectOption("fr");
  assert.equal(await rows.count(),1);
  assert.match(await rows.first().innerText(),/Environmental policy/);
  await page.getByRole("button",{name:"Clear filters"}).click();
  await page.getByLabel("Document type",{exact:true}).selectOption("Policy");
  assert.equal(await rows.count(),2);
  await page.getByRole("button",{name:"Clear filters"}).click();
  await page.getByLabel("Search",{exact:true}).fill("corporate profile");
  assert.equal(await rows.count(),1);
  await page.getByRole("button",{name:"Clear filters"}).click();
  assert.equal(await rows.count(),3);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"document overflow "+width);
  if([375,1440].includes(width))await page.screenshot({path:"ui-screenshots/publications-"+width+".png",fullPage:true});
  await page.getByRole("link",{name:"Next page →"}).click();
  await page.waitForURL("**/media/documents?page=2");
  await page.getByRole("link",{name:"Open Earlier publication (new tab)"}).waitFor();
  assert.match(await page.locator("[data-publication-row]").innerText(),/Earlier publication/);
  await page.close();
 }
 const page=await browser.newPage();
 await page.goto(base+"/published/media/video-one");
 assert.ok(page.url().endsWith("/media/gallery"));
 await page.goto(base+"/published/document?page=2");
 assert.ok(page.url().endsWith("/media/documents?page=2"));
 assert.equal((await page.goto(base+"/published/media/not-published")).status(),404);
 await page.close();
 console.log("Video and publication libraries: responsive rows, local images, playback, filters, pagination and redirects passed.");
}finally{await browser.close();}
