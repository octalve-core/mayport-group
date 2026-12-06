import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = process.cwd();

async function sourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const location = path.join(directory, entry.name);
      return entry.isDirectory() ? sourceFiles(location) : [location];
    }),
  );
  return files.flat();
}

test("source text contains no common encoding corruption", async () => {
  const files = (await sourceFiles(path.join(root, "src"))).filter((file) => /\.(ts|tsx|css)$/.test(file));
  for (const file of files) {
    const content = await readFile(file, "utf8");
    assert.equal(content.charCodeAt(0) === 0xfeff, false, `UTF-8 BOM in ${path.relative(root, file)}`);
    assert.doesNotMatch(content, /â€”|â€™|Ã|Â|�/, `Encoding corruption in ${path.relative(root, file)}`);
  }
});

test("root layout declares smooth scrolling and tolerates extension attributes", async () => {
  const layout = await readFile(path.join(root, "src/app/layout.tsx"), "utf8");
  assert.match(layout, /data-scroll-behavior="smooth"/);
  assert.match(layout, /<body suppressHydrationWarning>/);
});

test("nonce-protected pages use request-time rendering", async () => {
  const layout = await readFile(path.join(root, "src/app/layout.tsx"), "utf8");
  assert.match(layout, /export const dynamic\s*=\s*["']force-dynamic["']/);
});

test("security policy uses a per-request nonce", async () => {
  const proxy = await readFile(path.join(root, "src/proxy.ts"), "utf8");
  assert.match(proxy, /nonce-\$\{nonce\}/);
  assert.match(proxy, /strict-dynamic/);
  assert.doesNotMatch(proxy, /script-src[^;]*'unsafe-inline'/);
});

test("Turbopack is rooted in the Mayport project", async () => {
  const config = await readFile(path.join(root, "next.config.ts"), "utf8");
  assert.notEqual(config.charCodeAt(0), 0xfeff);
  assert.match(config, /turbopack:\s*\{\s*root:\s*process\.cwd\(\)\s*\}/);
});
