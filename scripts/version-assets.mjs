import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

// Keep returning visitors on the same release of the markup, CSS and JavaScript.
const asset = name => new URL('../public/' + name, import.meta.url);
for (const page of ['index.html', '404.html']) {
  const html = readFileSync(asset(page), 'utf8');
  const revised = html.replace(/(styles\.css|site\.js)(?:\?v=[a-f0-9]+)?(?=")/g, (_, name) => {
    const version = createHash('sha256').update(readFileSync(asset(name))).digest('hex').slice(0, 12);
    return name + '?v=' + version;
  });
  if (revised !== html) writeFileSync(asset(page), revised);
}
