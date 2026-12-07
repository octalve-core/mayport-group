import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
const require = createRequire(process.env.MAYPORT_BROWSER_PACKAGE + "/package.json");
const { chromium } = require("playwright");
const browser = await chromium.launch();
const base = process.env.MAYPORT_BROWSER_URL || "http://127.0.0.1:3000";
await mkdir("ui-screenshots", { recursive: true });
const widths = [320,375,430,768,1024,1100,1200,1280,1440,1920];
const routes = ["/","/services/upstream","/services","/who-we-are/leadership","/sustainability/environment","/sustainability","/careers/graduates","/media","/contact","/privacy"];
const publishedRoutes = ["page","service","project","news","media","document","vacancy"].flatMap(kind=>["/published/"+kind,"/published/"+kind+"/preview-record"]);
const additionalRoutes = ["/accessibility","/careers/apply","/careers/openings","/careers","/cookies","/media/documents","/media/gallery","/media/press-releases","/projects/case-studies","/projects/completed","/projects/current","/projects/locations","/projects","/services/calibration-technical","/services/downstream","/services/engineering-construction","/services/fabrication","/services/marine-offshore","/services/procurement-logistics","/site-map","/sustainability/community-impact","/sustainability/esg","/sustainability/health-safety","/sustainability/local-content","/terms","/who-we-are/certifications","/who-we-are/history","/who-we-are/locations","/who-we-are","/who-we-are/policies","/who-we-are/values","/who-we-are/leadership/victor-emeka","/who-we-are/leadership/juliana-emeka","/who-we-are/leadership/jennifer-emeka","/contact/enquiry"];
// Compare actual pixels with the mask removed, not just CSS declarations.
const decoder=await browser.newPage();
async function pixelCompare(masked,backdrop){
 return decoder.evaluate(async ({masked,backdrop})=>{
  async function raster(base64){
   const bitmap=await createImageBitmap(new Blob([Uint8Array.from(atob(base64),x=>x.charCodeAt(0))],{type:"image/png"}));
   const canvas=document.createElement("canvas");canvas.width=bitmap.width;canvas.height=bitmap.height;
   const ctx=canvas.getContext("2d");ctx.drawImage(bitmap,0,0);
   return {w:canvas.width,h:canvas.height,bytes:ctx.getImageData(0,0,canvas.width,canvas.height).data};
  }
  const a=await raster(masked),b=await raster(backdrop);
  let navy=0,white=0,matching=0,nonwhite=0;
  for(let i=0;i<a.bytes.length;i+=4){
   const [r,g,bl]=[a.bytes[i],a.bytes[i+1],a.bytes[i+2]];
   if(r===11&&g===45&&bl===113)navy++;
   if(r===255&&g===255&&bl===255)white++;
   else if(r<245||g<245||bl<245){
    nonwhite++;
    if(Math.abs(r-b.bytes[i])+Math.abs(g-b.bytes[i+1])+Math.abs(bl-b.bytes[i+2])<=6)matching++;
   }
  }
  return {navy,white,matching,nonwhite,total:a.w*a.h};
 },{masked:masked.toString("base64"),backdrop:backdrop.toString("base64")});
}
async function verifyMask(page,path){
 const hero=page.locator(".ih-hero"),mask=hero.locator(".ih-mask");
 const state=await hero.getAttribute("data-media-state");
 await mask.scrollIntoViewIfNeeded();
 // Both captures use the same locator and preserve its box; do not mix viewport and page coordinates.
 const first=await mask.screenshot({animations:"disabled"});
 let second;
 try{await mask.evaluate(el=>el.style.opacity="0");second=await mask.screenshot({animations:"disabled"});}
 finally{await mask.evaluate(el=>el.style.removeProperty("opacity"));}

 const p=await pixelCompare(first,second);
 assert.ok(p.white>p.total*.35&&p.nonwhite>100,"Readable white mask "+path);
 if(state==="empty")assert.ok(p.navy>100,"Exact brand fallback title "+path);
 else assert.ok(p.matching>p.nonwhite*.45,"Actual image pixels visible through title "+path+JSON.stringify(p));
 console.log("HERO_PIXEL "+JSON.stringify({path,state,...p}));
}
try {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    // Isolate layout from unreliable third-party stock image delivery.
    await page.route("https://images.unsplash.com/**", route => route.abort());
    for (const path of ([320,375,1440].includes(width) ? [...routes,...additionalRoutes,...publishedRoutes] : routes)) {
      const response = await page.goto(base + path, { waitUntil: "domcontentloaded" });
      assert.equal(response.status(),200,path);
      await page.locator(".mp-header").waitFor();
      if (path !== "/") {
        assert.equal(await page.locator("main h1").count(),1,`Single primary heading ${path}`);
        const hero=page.locator(".ih-hero");
        assert.equal(await hero.count(),1,`Shared media hero ${path}`);
        if(await hero.locator(".ih-media img").count()){
          await hero.locator(".ih-media img").evaluate(img=>img.decode());
          await page.waitForFunction(()=>document.querySelector(".ih-hero")?.getAttribute("data-media-state")!=="empty");
        }
        const expectedFolder={"who-we-are":"whoweare",services:"whatwedo",projects:"projects",sustainability:"sustainability",media:"media",careers:"careers",contact:"contact"};
        const parts=path.split("/").filter(Boolean),folder=expectedFolder[parts[0]]||"legal";
        if(!path.startsWith("/published/")){
          const stem=folder==="legal"?parts[0]:parts.length===1?"overview-"+folder:parts.at(-1);
          const expected="/header/"+folder+"/"+stem+".";
          const slot=await hero.getAttribute("data-hero-image");
          assert.ok(slot?.startsWith(expected),"Independent media slot "+path+": "+slot);
          assert.ok(["image","video"].includes(await hero.getAttribute("data-media-state")),"Image must load "+path+" "+slot);
        } else {assert.equal(await hero.locator(".ih-media img").count(),0,"No borrowed published media");}
        const h=await hero.evaluate(el=>{const a=el.querySelector(".ih-mask"),b=el.querySelector("h1"),c=el.querySelector(".ih-picture");return {width:el.getBoundingClientRect().width,media:c.getBoundingClientRect().height,heading:b.getBoundingClientRect().height,line:parseFloat(getComputedStyle(b).lineHeight),mask:getComputedStyle(a).mixBlendMode,state:el.getAttribute("data-media-state"),src:el.querySelector("img")?.getAttribute("src")}});
        assert.ok(h.width<=width+1&&h.media>=300&&h.heading>=h.line-1&&h.mask==="screen"&&(!h.src||h.src.startsWith("/header/")),`Hero geometry ${width} ${path}: ${JSON.stringify(h)}`);
      }
      if(width===1440&&path!=="/") await verifyMask(page,path);
      const geometry = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        width: document.documentElement.clientWidth,
        titles: [...document.querySelectorAll(".title-stage h1")].map(el => {
          const r=el.getBoundingClientRect(); const s=getComputedStyle(el);
          return {left:r.left,right:r.right,height:r.height, size:parseFloat(s.fontSize), line:parseFloat(s.lineHeight), fill:s.webkitTextFillColor, background:s.backgroundColor, blend:s.backgroundBlendMode};
        }),
      }));
      assert.ok(geometry.scrollWidth <= geometry.width+1, `Horizontal overflow ${width} ${path}: ${geometry.scrollWidth}`);
      for (const title of geometry.titles) {
        assert.ok(title.left >= -1 && title.right <= width+1 && title.height >= title.size && title.line >= title.size, `Title geometry ${width} ${path}`);
        if (title.fill === "rgba(0, 0, 0, 0)") {
          assert.equal(title.blend, "multiply");
          assert.notEqual(title.background,"rgba(0, 0, 0, 0)");
        }
      }
      if ([375,1440].includes(width) && path==="/sustainability"){
        const shot=(await page.screenshot({type:"jpeg",quality:48,animations:"disabled"})).toString("base64");
        const chunks=shot.match(/.{1,4096}/g)||[];
        console.log("HERO_REVIEW_META "+JSON.stringify({width,chunks:chunks.length}));
        chunks.forEach((data,i)=>console.log("HERO_REVIEW_CHUNK "+JSON.stringify({width,i,data})));
      }
      if ([375,1440].includes(width) && ["/","/services/upstream","/careers/graduates","/services","/sustainability","/media","/who-we-are","/who-we-are/history","/who-we-are/leadership","/projects","/projects/case-studies","/careers/openings","/contact"].includes(path)) {
        await page.screenshot({path:`ui-screenshots/${width}-${path.replaceAll("/","-")||"home"}.png`, fullPage:true, animations:"disabled"});
      }
    }
    await page.close();
  }
  const desktop=await browser.newPage({viewport:{width:1440,height:900}, reducedMotion:"reduce"});
  await desktop.goto(base);
  assert.deepEqual(await desktop.locator(".mh-division h3").allTextContents(),["Upstream","Midstream","Downstream","Shipping"]);
  assert.equal(await desktop.locator(".mh-footer").count(),1);
  const news=desktop.locator(".mh-news-track");
  assert.equal(await news.locator(".mh-news-slide").count(),4);
  assert.equal(await news.getByRole("button",{name:"Previous story",exact:true}).isDisabled(),true);
  const firstBox=await news.locator(".mh-news-featured").boundingBox();assert.ok(firstBox&&Math.abs(firstBox.x+firstBox.width/2-720)<3);
  await desktop.getByRole("button",{name:"Next story",exact:true}).click();
  await desktop.locator(".mh-news-featured h3").getByText("Precision and technical capability across operations").waitFor();
  const nextBox=await news.locator(".mh-news-featured").boundingBox();assert.ok(nextBox&&Math.abs(nextBox.x+nextBox.width/2-720)<3);
  await news.getByRole("button",{name:"Show newsroom story 4"}).click();
  assert.equal(await news.getByRole("button",{name:"Next story",exact:true}).isDisabled(),true);
  await news.getByRole("link",{name:"See more",exact:false}).first().waitFor();
  await desktop.evaluate(()=>window.scrollTo(0,0));
  const services=desktop.getByRole("button",{name:"What we do"});
  await services.hover();
  await desktop.locator("#desktop-mega-menu").waitFor({state:"visible"});
  const panel=desktop.locator("#desktop-mega-menu");
  const bounds=await panel.boundingBox();assert.ok(bounds&&Math.abs(bounds.width-720)<2&&bounds.height===900&&bounds.x===0);
  assert.equal(await panel.locator("p,aside,img").count(),0);
  assert.deepEqual(await panel.locator("a").allTextContents(),["Overview","Upstream","Midstream","Downstream","Shipping"]);
  await panel.getByRole("link",{name:"Upstream",exact:true}).hover();
  await desktop.screenshot({path:"ui-screenshots/header-desktop-panel.png",animations:"disabled"});
  await desktop.keyboard.press("Escape");
  // Escape is dispatched to a focused element; explicitly exercise keyboard disclosure.
  await services.focus();
  await desktop.keyboard.press("Escape");
  await services.press("Enter");
  await desktop.locator("#desktop-mega-menu").waitFor({state:"visible"});
  await desktop.keyboard.press("Escape");
  await desktop.locator("#desktop-mega-menu").waitFor({state:"hidden"});
  assert.equal(await services.evaluate(el=>document.activeElement===el),true);
  await desktop.getByRole("button",{name:"Search Mayport"}).click();
  await desktop.getByLabel("Find a page").fill("leadership");
  await desktop.getByRole("dialog").getByRole("link",{name:"Leadership",exact:true}).waitFor();
  await desktop.keyboard.press("Escape");
  await desktop.getByRole("dialog").waitFor({state:"hidden"});
  await desktop.goto(base + "/sustainability");
  const section = desktop.locator(".mp-thematic-stack");
  await section.locator("summary").nth(1).click();
  assert.equal(await section.locator("details").nth(1).evaluate(el=>el.open),true);
  await desktop.goto(base + "/contact");
  await desktop.getByRole("link",{name:"Explore vendor registration",exact:false}).click();
  await desktop.waitForURL("**/contact/enquiry?type=vendor");
  await desktop.waitForFunction(()=>document.querySelector('select[name="type"]')?.value==="vendor");
  // Intercept the frontend submission; do not write to a database.
  await desktop.route("**/api/platform/business/public/intake/csrf", route=>route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({csrf_token:"a".repeat(64),privacy_version:"test"})}));
  await desktop.route("**/api/enquiries", route=>route.fulfill({status:201,contentType:"application/json",body:JSON.stringify({ok:true,reference:"ENQ-TEST-001"})}));
  await desktop.locator('input[name="name"]').fill("Browser Test");
  await desktop.locator('input[name="email"]').fill("test@example.invalid");
  await desktop.locator('textarea[name="message"]').fill("Synthetic browser test enquiry.");
  await desktop.getByRole("button",{name:"Submit enquiry",exact:false}).click();
  await desktop.getByRole("status").filter({hasText:"ENQ-TEST-001"}).waitFor();
  assert.equal(await desktop.locator('select[name="type"]').inputValue(),"vendor");
  await desktop.unroute("**/api/enquiries");
  await desktop.route("**/api/enquiries",route=>route.abort());
  await desktop.locator('input[name="name"]').fill("Browser Test");
  await desktop.locator('input[name="email"]').fill("test@example.invalid");
  await desktop.locator('textarea[name="message"]').fill("Synthetic network error enquiry.");
  await desktop.getByRole("button",{name:"Submit enquiry",exact:false}).click();
  await desktop.getByRole("alert").filter({hasText:"could not submit"}).waitFor();
  assert.equal(await desktop.getByRole("button",{name:"Submit enquiry",exact:false}).isEnabled(),true);
  if(process.env.MAYPORT_TEST_HERO_VIDEO==="1"){
    await desktop.goto(base+"/privacy");
    const v=desktop.locator(".ih-media video");
    await v.waitFor({state:"attached"});
    await desktop.waitForFunction(()=>document.querySelector(".ih-media video")?.readyState>=2);
    assert.equal(await v.evaluate(el=>el.paused),true,"Reduced motion prevents autoplay");
    await desktop.getByRole("button",{name:"Play background video"}).click();
    await desktop.waitForFunction(()=>document.querySelector(".ih-media video")?.paused===false);
    await desktop.getByRole("button",{name:"Pause background video"}).click();
    await desktop.waitForFunction(()=>document.querySelector(".ih-media video")?.paused===true);
  }
  await desktop.close();
  const empty=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"reduce"});
  await empty.route("**/header/**",route=>route.abort());
  await empty.goto(base+"/who-we-are");
  await empty.waitForFunction(()=>!document.querySelector(".ih-media img"));
  assert.equal(await empty.locator(".ih-hero").getAttribute("data-media-state"),"empty");
  assert.equal(await empty.locator(".ih-picture").evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(11, 45, 113)");
  await verifyMask(empty,"failed image");
  await empty.goto(base+"/published/news/preview-record");
  assert.equal(await empty.locator(".ih-media img,.ih-media video").count(),0);
  await verifyMask(empty,"missing media");
  await empty.goto(base+"/privacy");
  await empty.waitForFunction(()=>!document.querySelector(".ih-media img,.ih-media video"));
  await verifyMask(empty,"failed image and video");
  await empty.goto(base+"/definitely-not-a-mayport-page");
  assert.equal(await empty.locator(".ih-hero").count(),1);
  await verifyMask(empty,"404");
  await empty.close();
  for(const width of [375,768,1024]){
    const mobile=await browser.newPage({viewport:{width,height:830},reducedMotion:"reduce"});
    await mobile.goto(base);
    const opener=mobile.getByRole("button",{name:"Open navigation"});
    await opener.click();
    const dialog=mobile.getByRole("dialog");
    await dialog.waitFor();
    const rect=await dialog.boundingBox();
    assert.ok(rect&&Math.abs(rect.width-width)<2&&rect.height===830&&rect.x===0);
    const root=dialog.getByRole("navigation",{name:"Main navigation"});
    await root.waitFor();
    assert.deepEqual(await root.locator("button").allTextContents(),["Who we are","What we do","Sustainability","Projects","Newsroom","Careers"]);
    if(width===375)await mobile.screenshot({path:"ui-screenshots/header-mobile-root.png",animations:"disabled"});
    await root.getByRole("button",{name:"What we do",exact:true}).click();
    await dialog.getByRole("navigation",{name:"What we do links"}).waitFor();
    assert.equal(await root.count(),0,"Root and submenu must not coexist");
    await dialog.getByRole("link",{name:"Upstream",exact:true}).waitFor();
    if(width===375)await mobile.screenshot({path:"ui-screenshots/header-mobile-submenu.png",animations:"disabled"});
    await dialog.getByRole("button",{name:"Back to main menu"}).click();
    await root.waitFor();
    assert.equal(await dialog.getByRole("navigation",{name:"What we do links"}).count(),0);
    await mobile.waitForFunction(()=>document.activeElement?.textContent?.trim()==="What we do");
    await mobile.keyboard.press("Escape");
    await dialog.waitFor({state:"hidden"});
    await mobile.waitForFunction(()=>document.activeElement?.getAttribute("aria-label")==="Open navigation");
    await opener.click();
    await root.getByRole("button",{name:"What we do",exact:true}).click();
    await dialog.getByRole("link",{name:"Upstream",exact:true}).click();
    await mobile.waitForURL("**/services/upstream");
    await dialog.waitFor({state:"hidden"});
    await mobile.close();
  }
  console.log("Corporate layout and navigation browser checks passed");
} finally { await decoder.close(); await browser.close(); }
