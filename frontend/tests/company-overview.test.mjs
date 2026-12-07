import assert from "node:assert/strict";
import {readFile,access} from "node:fs/promises";
import test from "node:test";
const root="src/features/company/who-we-are/";
const sections=["vision-mission-values","our-leadership","our-history","certifications","corporate-policies","our-locations","contact-us"];
test("Who we are owns seven independent sections and local container",async()=>{
 const index=await readFile(root+"sections/editorial-content.tsx","utf8");
 for(const section of sections){
  const content=await readFile(root+"sections/"+section+".tsx","utf8");
  assert.ok(index.includes('./'+section+'"'),section);
  assert.match(content,/from "\.\.\/components\/overview-panel"/);
  assert.ok(content.includes('id="'+section+'"'));
  for(const match of content.matchAll(/image="([^"]+)"/g))await access("public"+match[1]);
 }
 const page=await readFile(root+"page.tsx","utf8");
 assert.ok(page.indexOf("<CorporateIntro")<page.indexOf("<EditorialContent/>")&&page.indexOf("<EditorialContent/>")<page.indexOf("<HomeNews/>"));
 const container=await readFile(root+"components/overview-panel.tsx","utf8");
 assert.match(container,/md:grid-cols-2/);assert.match(container,/font-medium/);
});
