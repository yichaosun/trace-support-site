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
  "zh/index.html",
  "zh/support/index.html",
  "zh/privacy/index.html",
];

async function html(relativePath) {
  return readFile(path.join(root, relativePath), "utf8");
}

test("publishes English by default and complete Chinese pages under zh", async () => {
  const [home, support, privacy, zhHome, zhSupport, zhPrivacy] = await Promise.all(pages.map(html));

  assert.match(home, /<html lang="en">/);
  assert.match(home, /Record what matters/);
  assert.match(support, /Technical Support/);
  assert.match(support, /footing-cosmos\.5f@icloud\.com/);
  assert.match(privacy, /What we do not collect/);
  assert.match(privacy, /Calendar:/);
  assert.match(privacy, /Clear Records and Media/);
  assert.match(privacy, /Apple services/);
  assert.match(zhHome, /<html lang="zh-CN">/);
  assert.match(zhHome, /完全离线/);
  assert.match(zhSupport, /技术支持/);
  assert.match(zhSupport, /footing-cosmos\.5f@icloud\.com/);
  assert.match(zhPrivacy, /隐私政策/);
  assert.match(zhPrivacy, /日历：/);
  assert.match(zhPrivacy, /清除记录与媒体/);
});

test("connects every localized page to its language counterpart", async () => {
  const pairs = [
    ["index.html", "zh/index.html"],
    ["support/index.html", "zh/support/index.html"],
    ["privacy/index.html", "zh/privacy/index.html"],
  ];

  for (const [englishPath, chinesePath] of pairs) {
    const [english, chinese] = await Promise.all([html(englishPath), html(chinesePath)]);
    assert.match(english, /<html lang="en">/);
    assert.match(chinese, /<html lang="zh-CN">/);
    assert.match(chinese, /hreflang="en"/);
    assert.match(english, /hreflang="zh-CN"/);
    assert.match(chinese, /class="language-switch"/);
    assert.match(english, /class="language-switch"/);
  }
});

test("does not keep duplicate English pages under en", async () => {
  await assert.rejects(access(path.join(root, "en")));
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
