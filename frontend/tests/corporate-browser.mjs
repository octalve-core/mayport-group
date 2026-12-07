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
const additionalRoutes = ["/accessibility","/careers/apply","/careers/openings","/careers","/cookies","/media/documents","/media/gallery","/media/press-releases","/projects/case-studies","/projects/completed","/projects/current","/projects/locations","/projects","/services/calibration-technical","/services/downstream","/services/engineering-construction","/services/fabrication","/services/marine-offshore","/services/procurement-logistics","/site-map","/sustainability/community-impact","/sustainability/esg","/sustainability/health-safety","/sustainability/local-content","/terms","/who-we-are/certifications","/who-we-are/history","/who-we-are/locations","/who-we-are","/who-we-are/policies","/who-we-are/values","/who-we-are/leadership/victor-emeka","/who-we-are/leadership/juliana-emeka","/who-we-are/leadership/jennifer-emeka","/contact/enquiry"];
try {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    // Isolate layout from unreliable third-party stock image delivery.
    await page.route("https://images.unsplash.com/**", route => route.abort());
    for (const path of ([320,375,1440].includes(width) ? [...routes,...additionalRoutes] : routes)) {
      const response = await page.goto(base + path, { waitUntil: "domcontentloaded" });
      assert.equal(response.status(),200,path);
      await page.locator(".mp-header").waitFor();
      if (path !== "/") {
        assert.equal(await page.locator("main h1").count(),1,`Single primary heading ${path}`);
        const hero=page.locator(".ih-hero");
        assert.equal(await hero.count(),1,`Shared media hero ${path}`);
        await hero.locator(".ih-media img").evaluate(img=>img.decode());
        const h=await hero.evaluate(el=>{const a=el.querySelector(".ih-mask"),b=el.querySelector("h1"),c=el.querySelector(".ih-picture");return {width:el.getBoundingClientRect().width,media:c.getBoundingClientRect().height,heading:b.getBoundingClientRect().height,line:parseFloat(getComputedStyle(b).lineHeight),mask:getComputedStyle(a).mixBlendMode,src:el.querySelector("img").getAttribute("src")}});
        assert.ok(h.width<=width+1&&h.media>=300&&h.heading>=h.line-1&&h.mask==="screen"&&h.src.startsWith("/header/"),`Hero geometry ${width} ${path}`);
      }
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
  await desktop.getByRole("button",{name:"Next story",exact:true}).click();
  await desktop.locator(".mh-news-featured h3").getByText("Precision and technical capability across operations").waitFor();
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
} finally { await browser.close(); }
