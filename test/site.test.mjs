import { createHash } from 'node:crypto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const file = path => new URL('../dist/' + path, import.meta.url);
const source = readFileSync(file('index.html'), 'utf8');
const ids = Array.from(source.matchAll(/\bid="([^"]+)"/g), match => match[1]);

test('internal links, icons, style sheets and media resolve', () => {
  assert.equal(new Set(ids).size, ids.length);
  for (const [, target] of source.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (target.startsWith('#')) assert.ok(ids.includes(target.slice(1)), target);
    else if (!target.includes(':')) assert.ok(existsSync(file(target.replace(/^\//, ''))), target);
  }
  for (const [,path] of readFileSync(file('styles.css'), 'utf8').matchAll(/url\("(.+?)"\)/g)) {
    assert.ok(existsSync(file(path)), path);
  }
});

test('all case studies have distinct, linkable details', () => {
  const cases = Array.from(source.matchAll(/class="project" href="#(.+?)"/g), m => m[1]);
  assert.equal(cases.length, 8);
  assert.equal(new Set(cases).size, cases.length);
  for (const id of cases) assert.ok(source.includes('class="story" id="' + id + '"'));
});

test('featured images link to the right client regardless of grid order', () => {
  const slides = Array.from(source.matchAll(/data-case="([^"]+)" src="([^"]+)"/g));
  assert.equal(slides.length, 4);
  for (const [,client,photo] of slides) {
    const article = source.split('<article id="' + client + '">')[1]?.split('</article>')[0];
    assert.ok(article?.includes('src="' + photo + '"'), client);
    assert.ok(article.includes('href="#' + client + '-detail"'), client);
  }
});

test('downloadable CV is a PDF', () => {
  const cv = readFileSync(file('Abdelrahman-Magdy-CV.pdf'));
  assert.equal(cv.subarray(0, 5).toString(), '%PDF-');
});

test('every sector has a work example and case links resolve to articles', () => {
  const brands = source.split('<section id="brands"')[1].split('</section>')[0];
  const groups = Array.from(brands.matchAll(/<details>([\s\S]+?)<\/details>/g));
  assert.equal(groups.length, 7);
  for (const [, group] of groups) {
    assert.match(group, /class="roster"/);
    assert.match(group, /<p>[^<]+<\/p>/);
    for (const [, id] of group.matchAll(/<a [^>]*href="#([^"]+)"/g))
      assert.ok(source.includes('class="project" href="#' + id + '"'), id);
  }
});

test('script and style URLs reflect their deployed content', () => {
  for (const page of ['index.html', '404.html']) {
    const html = readFileSync(file(page), 'utf8');
    for (const name of page === 'index.html' ? ['styles.css','site.js'] : ['styles.css']) {
      const version = createHash('sha256').update(readFileSync(file(name))).digest('hex').slice(0,12);
      const deployed = name.replace('.', '.' + version + '.');
      assert.ok(html.includes(deployed), page + ' ' + name);
      assert.deepEqual(readFileSync(file(deployed)), readFileSync(file(name)));
    }
  }
});

test('portfolio discovery and social links use the production domain', () => {
  const root = 'https://amagdy.me/';
  assert.ok(source.includes('rel="canonical" href="' + root + '"'));
  assert.ok(source.includes('property="og:url" content="' + root + '"'));
  assert.ok(source.includes('property="og:image" content="' + root + 'assets/share.jpg"'));
  assert.ok(readFileSync(file('robots.txt'), 'utf8').includes(root + 'sitemap.xml'));
  assert.ok(readFileSync(file('sitemap.xml'), 'utf8').includes('<loc>' + root + '</loc>'));
});
