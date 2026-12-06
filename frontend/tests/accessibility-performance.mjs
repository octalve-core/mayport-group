import assert from "node:assert/strict";
import {createRequire} from "node:module";
const require=createRequire(process.env.MAYPORT_BROWSER_PACKAGE+"/package.json");
const {chromium}=require("playwright");
const axePath=require.resolve("axe-core/axe.min.js");
const browser=await chromium.launch();
const base="http://127.0.0.1:3000";
const reports=[];
try {
 for(const viewport of [{width:375,height:812},{width:1440,height:900}]){
  const context=await browser.newContext({viewport,reducedMotion:"reduce"});
  // Local deterministic fixture; external stock media excluded from timing.
  await context.route("https://images.unsplash.com/**",route=>route.abort());
  await context.addInitScript({path:axePath});
  for(const path of ["/","/who-we-are","/services","/services/upstream","/sustainability","/careers/openings","/contact/enquiry","/sign-in"]){
   const page=await context.newPage();
   const response=await page.goto(base+path,{waitUntil:"load"});
   assert.equal(response.status(),200,path);
   const audit=await page.evaluate(async()=>{const a=await window.axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}});return a.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target.join(" ")).slice(0,8),count:v.nodes.length}));});
   const perf=await page.evaluate(()=>{const n=performance.getEntriesByType("navigation")[0];return {domContentLoaded:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),transferBytes:n.transferSize};});
   assert.ok(perf.load>0&&perf.load<15000,"Local load regression "+path);
   reports.push({path,width:viewport.width,violations:audit,performance:perf});await page.close();
  }
  await context.close();
 }
}finally{await browser.close();}
for(const row of reports)console.log("MAYPORT_A11Y_PERF "+JSON.stringify(row));
const critical=reports.reduce((n,row)=>n+row.violations.filter(v=>v.impact==="critical").length,0);
const serious=reports.reduce((n,row)=>n+row.violations.filter(v=>v.impact==="serious").length,0);
console.log("MAYPORT_A11Y_SUMMARY "+JSON.stringify({checks:reports.length,critical,serious,other:reports.reduce((n,row)=>n+row.violations.filter(v=>!["critical","serious"].includes(v.impact)).length,0),maxLocalLoadMs:Math.max(...reports.map(r=>r.performance.load))}));
assert.equal(critical,0,"Critical accessibility findings block acceptance");
assert.equal(serious,0,"Serious accessibility findings block acceptance");
