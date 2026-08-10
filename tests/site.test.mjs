import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pages = [
  "index.html",
  "support/index.html",
  "privacy/index.html",
  "en/index.html",
  "en/support/index.html",
  "en/privacy/index.html",
];

async function html(relativePath) {
  return readFile(path.join(root, relativePath), "utf8");
}

test("publishes complete Chinese and English App Store pages", async () => {
  const [home, support, privacy, enHome, enSupport, enPrivacy] = await Promise.all(pages.map(html));

  assert.match(home, /<title>Trace · 日迹<\/title>/);
  assert.match(home, /完全离线/);
  assert.match(support, /技术支持/);
  assert.match(support, /footing-cosmos\.5f@icloud\.com/);
  assert.match(privacy, /隐私政策/);
  assert.match(privacy, /developer-operated backend/);
  assert.match(enHome, /Record what matters/);
  assert.match(enSupport, /Technical Support/);
  assert.match(enSupport, /footing-cosmos\.5f@icloud\.com/);
  assert.match(enPrivacy, /What we do not collect/);
  assert.match(enPrivacy, /Apple services/);
});

test("connects every localized page to its language counterpart", async () => {
  const pairs = [
    ["index.html", "en/index.html"],
    ["support/index.html", "en/support/index.html"],
    ["privacy/index.html", "en/privacy/index.html"],
  ];

  for (const [chinesePath, englishPath] of pairs) {
    const [chinese, english] = await Promise.all([html(chinesePath), html(englishPath)]);
    assert.match(chinese, /<html lang="zh-CN">/);
    assert.match(english, /<html lang="en">/);
    assert.match(chinese, /hreflang="en"/);
    assert.match(english, /hreflang="zh-CN"/);
    assert.match(chinese, /class="language-switch"/);
    assert.match(english, /class="language-switch"/);
  }
});

test("uses project-page-safe relative navigation", async () => {
  for (const relativePath of pages) {
    const source = await html(relativePath);
    assert.doesNotMatch(source, /(?:href|src)="\/(?!\/)/, relativePath);
  }
});

test("all local links and assets resolve", async () => {
  for (const relativePath of pages) {
    const source = await html(relativePath);
    const directory = path.dirname(path.join(root, relativePath));
    const references = [...source.matchAll(/(?:href|src)="([^"]+)"/g)].map((match) => match[1]);

    for (const reference of references) {
      if (/^(?:https?:|mailto:|#)/.test(reference)) continue;
      const clean = reference.split(/[?#]/, 1)[0];
      const target = path.resolve(directory, clean);
      const candidate = clean.endsWith("/") ? path.join(target, "index.html") : target;
      await access(candidate);
    }
  }
});

test("includes GitHub Pages deployment configuration", async () => {
  const workflow = await readFile(path.join(root, ".github/workflows/pages.yml"), "utf8");
  assert.match(workflow, /actions\/deploy-pages@v4/);
  assert.match(workflow, /npm test/);
  await access(path.join(root, ".nojekyll"));
});
