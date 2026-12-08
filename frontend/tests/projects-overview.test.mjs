import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";
const root="src/features/projects/overview/";
test("project overview has four local category cards and retains CMS project publishing",async()=>{
  const data=await readFile(root+"portfolio-data.ts","utf8");
  for(const slug of ["current","completed","case-studies","locations"]){
    assert.ok(data.includes('"/projects/'+slug+'"'));
    const image=slug==="case-studies"?slug+".png":slug+".webp";
    assert.ok(data.includes('"/images/projects/overview/'+image+'"'));
    await access("public/images/projects/overview/"+image);
    await access("src/app/(corporate)/projects/"+slug+"/page.tsx");
  }
  const section=await readFile(root+"sections/editorial-content.tsx","utf8");
  assert.match(section,/from "\.\.\/components\/project-portfolio"/);
  const page=await readFile(root+"page.tsx","utf8");
  assert.ok(page.indexOf("<CorporateIntro")<page.indexOf("<EditorialContent"));
  assert.ok(page.indexOf("<EditorialContent")<page.indexOf("<PublishedCollection"));
  assert.match(page,/PublishedCollection kind="project"/);
  const card=await readFile(root+"components/project-portfolio-card.tsx","utf8");
  assert.match(card,/font-medium/);
  const portfolio=await readFile(root+"components/project-portfolio.tsx","utf8");
  assert.match(portfolio,/lg:grid-cols-4/);
  assert.match(portfolio,/prefers-reduced-motion/);
});
