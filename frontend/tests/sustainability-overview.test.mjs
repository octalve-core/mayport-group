import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";
const root = "src/features/sustainability/overview/";
const items = [["health-safety","HealthSafety"],["environment","Environment"],["community-impact","CommunityImpact"],["local-content","LocalContent"],["esg","EsgCommitments"]];
test("sustainability overview retains five local panels and shared newsroom", async () => {
  const index = await readFile(root + "sections/editorial-content.tsx", "utf8");
  let prior = -1;
  for (const [slug,component] of items) {
    const section = await readFile(root + "sections/" + slug + ".tsx","utf8");
    assert.match(section,/from "\.\.\/components\/sustainability-panel"/);
    assert.ok(section.includes('href="/sustainability/'+slug+'"'));
    assert.ok(section.includes('icon="/images/sustainability/overview/'+slug+'.svg"'));
    const icon=await readFile("public/images/sustainability/overview/"+slug+".svg","utf8");
    assert.match(icon,/<svg /);
    assert.doesNotMatch(icon,/<script|<image|<foreignObject|\bon\w+\s*=|\bhref\s*=/i);
    await access("src/app/(corporate)/sustainability/"+slug+"/page.tsx");
    const position=index.indexOf("<"+component+" />");
    assert.ok(position>prior,slug);
    prior=position;
  }
  const page=await readFile(root+"page.tsx","utf8");
  assert.ok(page.indexOf("<CorporateIntro")>=0 && page.indexOf("<CorporateIntro")<page.indexOf("<EditorialContent") && page.indexOf("<EditorialContent")<page.indexOf("<HomeNews"));
  assert.match(page,/import \{ HomeNews \} from "@\/src\/features\/home\/sections\/home-news"/);
  const panel=await readFile(root+"components/sustainability-panel.tsx","utf8");
  assert.match(panel,/font-medium/);
  assert.match(panel,/bg-\[#0B2D71\]/);
});
