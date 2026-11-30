import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('./', import.meta.url);
const dist = new URL('dist/', root);
const template = await readFile(new URL('page.html', root), 'utf8');
const markers = [...template.matchAll(/<!-- component:([a-z-]+) -->/g)];
const fragments = await Promise.all(
  markers.map(([, name]) =>
    readFile(new URL(`components/${name}.html`, root), 'utf8'),
  ),
);
let next = 0;
const html = template.replace(/<!-- component:[a-z-]+ -->/g, () =>
  fragments[next++].trim(),
);

await mkdir(dist, { recursive: true });
await Promise.all(
  ['assets', 'scripts', 'styles', 'gift'].map((directory) =>
    cp(new URL(directory, root), new URL(directory, dist), {
      recursive: true,
      filter: (source) => !source.endsWith('/logo.png'),
    }),
  ),
);
await writeFile(new URL('index.html', dist), html);
await Promise.all(['privacy.html','terms.html','contacts.html'].map(async name => writeFile(new URL(name, dist), await readFile(new URL(name, root)))));
console.log(fileURLToPath(new URL('index.html', dist)));
