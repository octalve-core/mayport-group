import assert from "node:assert/strict";
import {access,readFile} from "node:fs/promises";
import test from "node:test";
const root="src/features/media/overview/";
test("newsroom reuses homepage and retrieves published collections only",async()=>{
  const section=await readFile(root+"sections/editorial-content.tsx","utf8");
  for(const marker of ["<HomeNews","kind=\"news\"","<FeaturedVideos","<DocumentsGrid","<SubscriptionCta"])assert.ok(section.includes(marker),marker);
  assert.match(section,/business\/public\/content\/media\//);
  assert.match(section,/business\/public\/content\/document\//);
  for(const asset of ["video-placeholder.webp","video-operations.png","video-marine.webp","document-cover-default.svg","document-cover-capability.svg","document-cover-policy.svg"])await access("public/images/media/overview/"+asset);
  const player=await readFile(root+"components/video-player.tsx","utf8");
  assert.match(player,/youtube-nocookie\.com\/embed\//);
  assert.match(player,/playing\?<iframe/);
  const proxy=await readFile("src/proxy.ts","utf8");
  assert.match(proxy,/frame-src https:\/\/challenges\.cloudflare\.com https:\/\/www\.youtube-nocookie\.com;/);
  assert.match(proxy,/frame-ancestors 'none'/);
});
