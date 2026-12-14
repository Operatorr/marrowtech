import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from 'parse5';

const origin = 'https://www.marrowtech.app';
const read = (path) => readFileSync('dist/' + path, 'utf8');
const files = readdirSync('dist', { recursive: true });
const pages = new Map();

function* elements(node) {
  if (node.tagName) yield node;
  for (const child of node.childNodes ?? []) yield* elements(child);
}

function text(node) {
  return node.value ?? node.childNodes.map(text).join(' ');
}

for (const file of files.filter((name) => name.endsWith('.html'))) {
  const route = '/' + file.replace(/index\.html$/, '');
  const nodes = [...elements(parse(read(file)))].map((node) => ({
    tag: node.tagName,
    attrs: Object.fromEntries(node.attrs.map(({ name, value }) => [name, value])),
    node,
  }));
  pages.set(route, nodes);
}

test('publish only finished posts across public routes, listings and feeds', () => {
  const published = [...pages.keys()].filter((route) => route.startsWith('/blog/') && route !== '/blog/');
  assert.ok(published.length);
  const feed = read('rss.xml');
  for (const route of published) {
    assert.ok(feed.includes(origin + route), route);
    assert.ok(read('blog/index.html').includes(route), route);
  }
  for (const name of files.filter((path) => /\.(html|xml)$/.test(path))) {
    assert.doesNotMatch(read(name), /digitalocean-evidence-publication-fixture|\[MEASURE\]|Working draft/, name);
  }
  // A previously published draft must not remain in the feed or be shadowed by a redirect.
  const { redirects } = JSON.parse(readFileSync('vercel.json', 'utf8'));
  for (const { source, destination } of redirects) {
    assert.ok(!pages.has(source + '/'), source);
    assert.ok(!feed.includes(source), source);
    assert.ok(pages.has(destination), destination);
  }
});

test('robots and sitemap agree with the production host and indexable routes', () => {
  assert.ok(read('robots.txt').includes('Sitemap: ' + origin + '/sitemap-index.xml'));
  assert.ok(read('sitemap-index.xml').includes(origin + '/sitemap-0.xml'));
  const sitemap = read('sitemap-0.xml');
  assert.ok(pages.has('/404.html'));
  assert.doesNotMatch(sitemap, /\/404[./]/);
  for (const route of pages.keys()) {
    if (route !== '/404.html') assert.ok(sitemap.includes('<loc>' + origin + route + '</loc>'), route);
  }
});

for (const [route, nodes] of pages) {
  test(route + ' has a heading, metadata and working local links', () => {
    const find = (tag) => nodes.find((item) => item.tag === tag)?.node;
    const meta = (key) => nodes.find(({ attrs }) => (attrs.property ?? attrs.name) === key)?.attrs.content;
    assert.ok(text(find('title')).trim() && meta('description'));
    assert.ok(text(find('h1')).trim(), 'Heading must work without JavaScript');
    if (route === '/404.html') assert.equal(meta('robots'), 'noindex');
    else assert.equal(nodes.find(({ attrs }) => attrs.rel === 'canonical')?.attrs.href, origin + route);
    const image = new URL(meta('og:image'));
    assert.equal(image.origin, origin);
    assert.ok(existsSync('dist' + image.pathname));
    assert.equal(meta('twitter:image'), image.href);

    for (const { tag, attrs } of nodes) {
      if (tag === 'img') assert.ok('alt' in attrs);
      const target = attrs.href ?? attrs.src;
      if (!target) continue;
      const url = new URL(target, origin + route);
      if (url.origin !== origin) {
        assert.equal(tag, 'a', 'External resources require review: ' + target);
        assert.ok(['mailto:', 'https:'].includes(url.protocol), target);
        continue;
      }
      const path = decodeURIComponent(url.pathname);
      assert.ok(pages.has(path) || files.includes(path.slice(1)), target);
      if (url.hash) {
        const id = decodeURIComponent(url.hash.slice(1));
        assert.ok(pages.get(path)?.some(({ attrs }) => attrs.id === id), target);
      }
    }
  });
}
