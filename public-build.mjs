// Build the static SIGNAL demo from this repository's public assets.
// Run with Node.js 18+ from any working directory. --check validates without writing.
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';

const root = dirname(fileURLToPath(import.meta.url));
const src = join(root, 'src');
const docs = join(root, 'docs');
const check = process.argv.includes('--check');
const expectedSeed = '4784620ea8d0b93b43d2f23b58fa60f55aed5bc6084167771fd370d8b930b2cd';

// Explicit lists keep local config, drafts and server-only files out of the bundle.
// Scripts are classic scripts. Their evaluation order matters.
const scripts = [
  'icons', 'library', 'newdata', 'sources', 'network', 'pair', 'market-series',
  'gold', 'market-v2', 'topics', 'review', 'geo', 'map', 'nav', 'reader',
  'range', 'directory', 'desk', 'appearance', 'picker', 'date-control', 'public-feed'
];
const styles = ['style', 'controls', 'palette', 'picker', 'date-control', 'topic-layout', 'design', 'public-feed'];
const icons = [
  'favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'signal-512.png',
  'symbol.svg', 'symbol-ink.svg'
];
const publicAssets = new Set([...icons, 'manifest.webmanifest']);

function bytes(name) {
  const path = join(src, name);
  assert(lstatSync(path).isFile(), 'Expected a regular file in src/: ' + name);
  return readFileSync(path);
}
const text = name => bytes(name).toString('utf8');
assert(lstatSync(src).isDirectory(), 'src must be a directory in this checkout.');

// Fail before opening output files. Never substitute a local archive for the demo.
const seed = bytes('seed.json');
assert.equal(createHash('sha256').update(seed).digest('hex'), expectedSeed,
  'Refusing to publish an unrecognized seed. Restore the public demo src/seed.json (UTF-8, LF).');
const issues = JSON.parse(seed.toString('utf8'));
assert(Array.isArray(issues) && issues.length > 0);
assert(lstatSync(join(src, 'wuxiang')).isDirectory(), 'Missing public icon directory.');
const sge = JSON.parse(text('sge.json')).map(({date, close, source, url}) => {
  assert(/^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(close) && close > 0,
    'Invalid public SGE observation.');
  const ref = new URL(url);
  assert(ref.origin === 'https://www.sge.com.cn' && !ref.username && !ref.password,
    'Expected an official SGE source link.');
  assert(typeof source === 'string' && source.length < 160, 'Invalid SGE source label.');
  return {date, close, source, url: ref.href};
});
const initial = {pages: true, demo: true, remote: false, stored: 0, issues, sge, flags: [], releases: []};
const json = JSON.stringify(initial).replaceAll('<', '\\u003c');
const manifest = {
  name: 'SIGNAL · 公开简报', short_name: 'SIGNAL', lang: 'zh-CN',
  id: './', start_url: './', scope: './', display: 'standalone',
  theme_color: '#101518', background_color: '#080d10',
  icons: [
    {src: './apple-touch-icon.png', sizes: '180x180', type: 'image/png'},
    {src: './signal-512.png', sizes: '512x512', type: 'image/png', purpose: 'any'}
  ]
};

function insert(source, token, value) {
  assert.equal(source.split(token).length, 2, 'Expected one template marker ' + token);
  return source.replace(token, () => value);
}
const css = styles.map(name => text(name + '.css')).join('\n');
assert(!/<\/style\b/i.test(css), 'Unexpected closing style tag in CSS.');
// The reader's placeholder is inside a single-quoted JavaScript string.
const readerStyle = text('reader.css').replaceAll('\\', '\\\\').replaceAll("'", "\\'")
  .replaceAll('\r', '\\r').replaceAll('\n', '\\n');
const js = scripts.map(name => {
  let body = text(name + '.js');
  if (name === 'reader') body = insert(body, '@@RSTYLE@@', readerStyle);
  body = body.replace(/<\/script\b/gi, match => '<\\/' + match.slice(2));
  new Script(body, {filename: name + '.js'});
  return '<script>' + body + '\n</script>';
}).join('\n');

// Project Pages normally live below /<repository>/. Keep every icon beside index.html.
let html = text('index.html')
  .replace(/\s+crossorigin=["']use-credentials["']/gi, '')
  .replace(/\b(src|href)=(["'])\/([^"'?#]+)(?=["'?#])/gi, (whole, attr, quote, name) => {
    assert(publicAssets.has(name), 'Unrecognized root-relative asset ' + name);
    return attr + '=' + quote + './' + name;
  });
html = html.replace('<title>SIGNAL · AI 科技情报中心</title>', '<title>SIGNAL · 公开简报</title><meta name="referrer" content="no-referrer">').replaceAll('任务原文','演示原文');
html = insert(html, '@@CSS@@', css);
html = insert(html, '@@INITIAL@@', json);
html = insert(html, '@@JS@@', js);
assert(!/@@[A-Z0-9_]+@@/.test(html), 'Unresolved template marker.');
assert(!/\/(?:Users|private\/var\/folders)\/|-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(html),
  'Refusing to publish a local path or a private key.');

const outputs = new Map([
  ['index.html', html],
  ['LICENSE.txt', readFileSync(join(root, 'LICENSE'))],
  ['manifest.webmanifest', JSON.stringify(manifest, null, 2) + '\n'],
  ['.nojekyll', ''],
  ...icons.map(name => [name, bytes(join('wuxiang', name))])
]);
if (!check) {
  if (!existsSync(docs)) mkdirSync(docs);
  assert(lstatSync(docs).isDirectory(), 'docs must be a directory in this checkout.');
  for (const name of outputs.keys()) {
    const file = lstatSync(join(docs, name), {throwIfNoEntry: false});
    assert(!file || (file.isFile() && file.nlink === 1), 'Unsafe output path: docs/' + name);
  }
  for (const [name, contents] of outputs) writeFileSync(join(docs, name), contents);
}
console.log((check ? 'Checked' : 'Built') + ' SIGNAL public demo: ' + issues.length +
  ' issues, ' + issues.reduce((n, issue) => n + issue.items.length, 0) +
  ' articles, ' + outputs.size + ' files.');
