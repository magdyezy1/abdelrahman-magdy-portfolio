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
    else if (!target.includes(':')) assert.ok(existsSync(file(target)), target);
  }
  for (const [,path] of readFileSync(file('styles.css'), 'utf8').matchAll(/url\("(.+?)"\)/g)) {
    assert.ok(existsSync(file(path)), path);
  }
});

test('each featured slide has a matching, linkable case study', () => {
  const images = Array.from(source.matchAll(/<img src="([^"]+.webp)"/g), m => m[1]);
  const cases = Array.from(source.matchAll(/class="project" href="#(.+?)"/g), m => m[1]);
  assert.equal(cases.length, 4);
  assert.equal(new Set(cases).size, cases.length);
  assert.deepEqual(images.slice(0, cases.length), images.slice(cases.length));
  for (const id of cases) assert.ok(source.includes('class="story" id="' + id + '"'));
});

test('downloadable CV is a PDF', () => {
  const cv = readFileSync(file('Abdelrahman-Magdy-CV.pdf'));
  assert.equal(cv.subarray(0, 5).toString(), '%PDF-');
});
