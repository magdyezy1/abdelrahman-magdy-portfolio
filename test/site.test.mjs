import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const file = path => new URL('../public/' + path, import.meta.url);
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
  assert.equal(cases.length, 6);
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
