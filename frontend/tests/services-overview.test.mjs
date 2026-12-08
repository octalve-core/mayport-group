import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import test from "node:test";
const root = "src/features/services/overview/";

test("services overview reuses approved homepage components and retains the public service collection", async () => {
  const page = await readFile(root + "page.tsx", "utf8");
  assert.match(page, /import \{ HomeCapabilities \} from "@\/src\/features\/home\/sections\/home-capabilities"/);
  assert.match(page, /import \{ HomeNews \} from "@\/src\/features\/home\/sections\/home-news"/);
  const order = ["<CorporateIntro", "<HomeCapabilities", "<SpecialistServices", "<PublishedCollection", "<HomeNews", "<ServicesCta"];
  let previous = -1;
  for (const marker of order) {
    const index = page.indexOf(marker);
    assert.ok(index > previous, marker);
    previous = index;
  }
  assert.match(page, /PublishedCollection kind="service"/);
  const cta = await readFile(root + "sections/overview-cta.tsx", "utf8");
  assert.ok(cta.includes("bg-[#0B2D71]"));
  assert.ok(cta.includes("font-medium"));
  assert.ok(cta.includes('href="/contact/enquiry?type=service"'));
  await access("src/app/contact/enquiry/page.tsx");
  const links = await readFile(root + "sections/specialist-services.tsx", "utf8");
  for (const slug of ["engineering-construction","fabrication","calibration-technical"]) {
    assert.ok(links.includes("/services/" + slug));
    await access("src/app/(corporate)/services/" + slug + "/page.tsx");
  }
});
