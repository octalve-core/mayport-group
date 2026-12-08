import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = "src/features/company/who-we-are/";
const expected = [
  [
    "vision-mission-values",
    "VisionMissionValues",
    "/who-we-are/values"
  ],
  [
    "our-leadership",
    "OurLeadership",
    "/who-we-are/leadership"
  ],
  [
    "our-history",
    "OurHistory",
    "/who-we-are/history"
  ],
  [
    "certifications",
    "Certifications",
    "/who-we-are/certifications"
  ],
  [
    "corporate-policies",
    "CorporatePolicies",
    "/who-we-are/policies"
  ],
  [
    "our-locations",
    "OurLocations",
    "/who-we-are/locations"
  ],
  [
    "contact-us",
    "ContactUs",
    "/contact"
  ]
];

test("overview contains all seven local panels in navigation order and reuses approved components", async () => {
  const index = await readFile(root + "sections/editorial-content.tsx", "utf8");
  let cursor = -1;
  for (const [file, component, href] of expected) {
    const section = await readFile(root + "sections/" + file + ".tsx", "utf8");
    assert.match(section, /from "\.\.\/components\/overview-panel"/);
    assert.ok(section.includes('href="' + href + '"'));
    assert.ok(section.includes('id="' + file + '"'));
    const position = index.indexOf("<" + component + " />");
    assert.ok(position > cursor, file + " order");
    cursor = position;
    for (const match of section.matchAll(/image="([^"]+)"/g)) await access("public" + match[1]);
    await access("src/app/(corporate)" + href + "/page.tsx");
  }
  const page = await readFile(root + "page.tsx", "utf8");
  assert.ok(page.indexOf("<CorporateIntro") < page.indexOf("<EditorialContent/>"));
  assert.ok(page.indexOf("<EditorialContent/>") < page.indexOf("<HomeNews/>"));
  const container = await readFile(root + "components/overview-panel.tsx", "utf8");
  assert.match(container, /md:grid-cols-2/);
  assert.match(container, /font-medium/);
});
