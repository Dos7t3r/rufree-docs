// Check the static HTML that a crawler can actually request after astro build.
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const dist = new URL("../dist/", import.meta.url);
const read = path => readFileSync(new URL(path, dist), "utf8");
const origin = "https://docs.rufree.app";
const locations = xml => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]));
assert.ok(read("robots.txt").includes(`Sitemap: ${origin}/sitemap.xml`));
assert.equal(read("sitemap.xml"), read("sitemap-index.xml"));
const pages = locations(read("sitemap.xml")).flatMap(file => {
  assert.equal(file.origin, origin);
  return locations(read(file.pathname.slice(1)));
});
const urls = new Set(pages.map(page => page.href));
assert.ok(urls.has(origin + "/") && urls.has(origin + "/en/"));
assert.equal(urls.size, pages.length);
const titles = new Set();
for (const { pathname, href } of pages) {
  assert.equal(new URL(href).origin, origin);
  assert.ok(!pathname.includes("/404"), href);
  const html = read(pathname.slice(1) + "index.html");
  const head = html.split("</head>")[0];
  const en = pathname.startsWith("/en/");
  const base = en ? pathname.slice(3) : pathname;
  const title = head.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.ok(title && !titles.has(title), href);
  titles.add(title);
  assert.notEqual(title.split(" | ")[0], title.split(" | ")[1], href);
  assert.match(head, /<meta name="description" content="[^"]+"/, href);
  assert.doesNotMatch(head, /noindex/i, href);
  assert.ok(head.includes(`<html lang="${en ? "en" : "zh-CN"}"`), href);
  assert.ok(head.includes(`rel="canonical" href="${href}"`), href);
  for (const [lang, path] of Object.entries({ "zh-CN": base, en: "/en" + base, "x-default": base })) {
    assert.ok(urls.has(origin + path), href);
    assert.ok(head.includes(`rel="alternate" hreflang="${lang}" href="${origin + path}"`), href);
  }
  const image = new URL(head.match(/property="og:image" content="([^"]+)"/)?.[1]);
  assert.equal(image.origin, origin);
  assert.ok(existsSync(new URL(image.pathname.slice(1), dist)), href);
  // Both home pages and the article navigation should link to the same-language public site.
  const destinations = en
    ? ["https://rufree.app/", "https://rufree.app/features"]
    : ["https://rufree.app/zh", "https://rufree.app/zh/features"];
  const publicLinks = [];
  for (const [, link] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
    const target = new URL(link, href);
    if (target.origin === "https://rufree.app" && ["/", "/zh", "/features", "/zh/features"].includes(target.pathname)) {
      publicLinks.push(link);
    }
    if (target.origin === origin) assert.ok(urls.has(origin + target.pathname), href + " → " + link);
  }
  assert.deepEqual(publicLinks.sort(), destinations.sort(), href);
}
for (const file of ["404.html", "en/404/index.html"]) {
  assert.match(read(file), /name="robots" content="noindex"/);
  assert.doesNotMatch(read(file), /rel="(canonical|alternate)"/);
}
console.log(`Verified ${urls.size} docs pages, their internal links and both error pages.`);
