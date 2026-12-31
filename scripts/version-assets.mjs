import { createHash } from 'node:crypto';
import { copyFileSync, cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

// Build from the tracked public files, keeping stable URLs for older HTML.
const output = new URL('../dist/', import.meta.url);
rmSync(output, { recursive: true, force: true });
cpSync(new URL('../public/', import.meta.url), output, { recursive: true });
const asset = name => new URL(name, output);
const versions = new Map();
for (const name of ['styles.css', 'site.js']) {
  const version = createHash('sha256').update(readFileSync(asset(name))).digest('hex').slice(0, 12);
  const destination = name.replace('.', '.' + version + '.');
  copyFileSync(asset(name), asset(destination));
  versions.set(name, destination);
}
for (const page of ['index.html', '404.html']) {
  const html = readFileSync(asset(page), 'utf8');
  const revised = html.replace(/(styles\.css|site\.js)(?=")/g, name => versions.get(name));
  writeFileSync(asset(page), revised);
}

// Only content-addressed assets can safely stay in browser caches for a year.
const headers = asset('_headers');
const immutable = Array.from(versions.values(), name =>
  '/' + name + '\n  Cache-Control: public, max-age=31536000, immutable\n'
);
writeFileSync(headers, readFileSync(headers, 'utf8').trimEnd() + '\n' + immutable.join(''));
