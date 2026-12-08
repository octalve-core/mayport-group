import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require=createRequire(process.env.MAYPORT_BROWSER_PACKAGE+"/package.json");
const {chromium}=require("playwright");
const base=process.env.MAYPORT_BROWSER_URL||"http://127.0.0.1:3000";
const browser=await chromium.launch();
const white="rgb(255, 255, 255)",navy="rgb(11, 45, 113)";
try {
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"reduce"});
  async function colors(link,normal,hover){
    await link.scrollIntoViewIfNeeded();
    await page.mouse.move(0,0);
    await link.evaluate(el=>el.blur());
    assert.equal(await link.evaluate(el=>getComputedStyle(el).color),normal,"normal "+await link.textContent());
    await link.hover();
    await page.waitForFunction(({selector,value})=>getComputedStyle(document.querySelector(selector)).color===value,{selector:await link.evaluate(el=>{el.dataset.colorAudit="true";return '[data-color-audit="true"]';}),value:hover});
    await link.evaluate(el=>delete el.dataset.colorAudit);
    await page.mouse.move(0,0);
    await page.keyboard.press("Tab");
    await link.focus();
    assert.equal(await link.evaluate(el=>getComputedStyle(el).color),hover,"keyboard focus "+await link.textContent());
    await link.evaluate(el=>el.blur());
  }
  await page.goto(base+"/projects");
  const cards=page.locator("[data-project-card]");
  for(const card of await cards.all()){
    for(const element of await card.locator("h3,p").all())assert.equal(await element.evaluate(el=>getComputedStyle(el).color),white);
    assert.equal(await card.locator("[data-project-caption]").evaluate(el=>getComputedStyle(el).backgroundColor),"rgba(89, 184, 54, 0.5)");
    await colors(card,white,white);
  }
  await colors(page.locator('[data-project-portfolio] a[href="/services"]'),navy,white);
  await colors(page.locator("[data-project-enquiry] a"),navy,white);
  await page.goto(base+"/");
  await colors(page.getByRole("link",{name:"Discover who we are"}),white,navy);
  await colors(page.getByRole("link",{name:"See our services"}),navy,white);
  await page.goto(base+"/services");
  await colors(page.locator("[data-services-cta] a"),white,white);
  await page.goto(base+"/sustainability");
  await colors(page.locator('[data-sustainability-panel="health-safety"] a').first(),white,white);
  await colors(page.locator('[data-sustainability-panel="environment"] a').first(),navy,white);
  await page.goto(base+"/who-we-are");
  for(const panel of await page.locator("[data-company-panel]").all()){
    const link=panel.locator("[data-panel-copy] a");
    assert.equal(await link.evaluate(el=>getComputedStyle(el).color),await panel.locator("[data-panel-copy]").evaluate(el=>getComputedStyle(el).color));
  }
  console.log("Public overview button normal, hover and keyboard focus colors passed.");
}finally{await browser.close();}
