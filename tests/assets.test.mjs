import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path, encoding) =>
  readFile(new URL('../' + path, import.meta.url), encoding);

test('звуковые ресурсы идентичны вложению и подключены без предзагрузки', async () => {
  const assets = JSON.parse(await read('assets_manifest.json', 'utf8'));
  const html = await read('dist/index.html', 'utf8');
  const audio = assets.filter((asset) => asset.mime === 'audio/mpeg');
  assert.equal(audio.length, 7);
  for (const asset of audio) {
    const file = await read('dist/' + asset.relative_path);
    assert.equal(file.length, asset.bytes);
    assert.equal(createHash('sha256').update(file).digest('hex'), asset.sha256);
    const tag = [...html.matchAll(/<audio\b[^>]*>(?:<source[^>]*>)?/g)].find(
      ([markup]) => markup.includes('"' + asset.relative_path + '"'),
    )?.[0];
    assert.ok(tag, asset.name);
    assert.match(tag, /preload="none"/);
    assert.match(tag, /\bdata-src=/);
    assert.doesNotMatch(tag, /\ssrc=/);
    assert.doesNotMatch(tag, /\bautoplay\b/);
  }
});

test('сборка содержит все разделы, цену и рабочие локальные ссылки', async () => {
  const html = await read('dist/index.html', 'utf8');
  assert.equal([...html.matchAll(/<section\b/g)].length, 7);
  assert.equal([...html.matchAll(/class="example-card"/g)].length, 6);
  assert.match(html, /299 ₽/);
  assert.doesNotMatch(html, /<!-- component:|data:audio/);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, path] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (path.startsWith('#')) assert.ok(ids.includes(path.slice(1)), path);
    else if (!/^(?:https?:|mailto:|tel:)/.test(path)) await read('dist/' + path);
  }
});
