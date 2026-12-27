// From the repository root, after building dist/server/index.js:
// node --experimental-sqlite scripts/test-backend.mjs  (Node 22.5+)
// Only the built module runs. This test never connects to a deployed database.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const seed = JSON.parse(readFileSync('src/seed.json', 'utf8'));
assert.ok(seed.length && seed[0].items.length, 'Missing demo issue');
const code = readFileSync('dist/server/index.js').toString('base64');
const { default: worker } = await import('data:text/javascript;base64,' + code);
assert.equal(typeof worker.fetch, 'function');
const db = new DatabaseSync(':memory:');

// Implement just the D1 operations used in the worker, including atomic batches.
const DB = {
  prepare(sql) {
    const statement = db.prepare(sql);
    const bind = (...args) => ({
      bind,
      first(column) {
        const row = statement.get(...args);
        return (column === undefined ? row : row?.[column]) ?? null;
      },
      all() { return { success: true, results: statement.all(...args) }; },
      run() { return { success: true, meta: { changes: statement.run(...args).changes } }; }
    });
    return bind();
  },
  batch(commands) {
    db.exec('BEGIN');
    try {
      const result = commands.map(command => command.run());
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
};

const origin = 'https://signal.test';
const other = 'https://other.test';
const randomKey = () => randomBytes(32).toString('hex');
const env = { DB, SIGNAL_WRITE_KEY: randomKey() };
const viewer = id => ({ 'oai-authenticated-user-id': id });
const service = { 'X-Signal-Action': 'append', 'X-Signal-Key': env.SIGNAL_WRITE_KEY };
async function request(path, { headers = {}, payload, bindings = env, denied = false } = {}) {
  const options = payload === undefined ? { headers } : {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: { 'Content-Type': 'application/json', ...headers }
  };
  const response = await worker.fetch(new Request(origin + path, options), bindings);
  if (denied) {
    assert.ok([401, 403].includes(response.status), path + ' should deny access, got ' + response.status);
    return;
  }
  assert.equal(response.status, 200, path);
  return response.json();
}

const briefs = id => request('/api/briefs', { headers: id ? viewer(id) : {} });
const initialise = (offset, headers = service, denied = false, bindings = env) =>
  request('/api/initialise', { payload: { offset }, headers, denied, bindings });
const count = table => db.prepare('SELECT count(*) AS n FROM ' + table).get().n;
const story = seed[0].channel + '-' + seed[0].published + '#0';
const flag = (headers, name = 'saved', on = true, denied = false) =>
  request('/api/flags', { headers, payload: { key: story, flag: name, on }, denied });

try {
  for (const name of readdirSync('drizzle').filter(s => s.endsWith('.sql')).sort()) {
    db.exec(readFileSync('drizzle/' + name, 'utf8'));
  }
  const guest = await briefs();
  assert.equal(guest.remote, false);
  assert.equal(guest.stored, 0);
  assert.deepEqual(guest.flags, []);
  assert.deepEqual(guest.issues, seed, 'Unexpected content in the public build');

  const action = { 'X-Signal-Action': 'append' };
  await initialise(0, action, true);
  await initialise(0, { ...action, 'X-Signal-Key': randomKey() }, true);
  await initialise(0, { 'X-Signal-Key': env.SIGNAL_WRITE_KEY }, true);
  await initialise(0, { ...service, Origin: other }, true);
  await initialise(0, service, true, { DB, SIGNAL_WRITE_KEY: '' });
  assert.equal(count('issues'), 0);
  for (let offset = 0; offset < seed.length; offset += 10) {
    const first = await initialise(offset);
    assert.equal(first.inserted, Math.min(10, seed.length - offset));
    assert.equal((await initialise(offset)).inserted, 0);
  }
  assert.equal(count('issues'), seed.length);
  const stored = await briefs();
  assert.equal(stored.stored, seed.length);
  assert.deepEqual(stored.issues, guest.issues);

  const a = await briefs('reader-a');
  const b = await briefs('reader-b');
  for (const state of [a, b]) {
    assert.equal(state.remote, true);
    assert.equal(typeof state.viewerScope, 'string');
    assert.ok(state.viewerScope.length > 0);
    assert.deepEqual(state.flags, []);
  }
  assert.notEqual(a.viewerScope, b.viewerScope);
  const A = { ...viewer('reader-a'), Origin: origin, 'X-Signal-Viewer': a.viewerScope };
  const B = { ...viewer('reader-b'), Origin: origin, 'X-Signal-Viewer': b.viewerScope };
  for (const invalid of [
    { Origin: origin, 'X-Signal-Viewer': a.viewerScope },
    { ...viewer('reader-a'), Origin: origin },
    { ...A, Origin: other },
    { ...A, 'X-Signal-Viewer': b.viewerScope }
  ]) await flag(invalid, 'saved', true, true);
  assert.equal(count('flags'), 0);

  await flag(A);
  await flag(A);
  assert.equal(count('flags'), 1);
  assert.deepEqual((await briefs('reader-b')).flags, []);
  await flag(B, 'read');
  const again = await briefs('reader-a');
  assert.equal(again.viewerScope, a.viewerScope);
  assert.deepEqual(again.flags, [{ story_id: story, flag: 'saved' }]);
  assert.deepEqual((await briefs()).flags, []);
  await flag(A, 'saved', false);
  assert.deepEqual((await briefs('reader-a')).flags, []);
  assert.deepEqual((await briefs('reader-b')).flags, [{ story_id: story, flag: 'read' }]);
  await flag(B, 'read', false);
  assert.equal(count('flags'), 0);
  const source=seed.find(i=>i.channel==='ai'&&i.items[0]?.links?.[0]);
  const entry={channel:source.channel,published:source.published,items:[{
    index:0,link:0,title:'公开来源测试标题',summary:'独立摘要不应带有个人阅读记录或整期内容，仅验证接口结构。'
  }]};
  const payload={issues:[entry],preview:true};
  const digest=()=>request('/api/digests',{headers:service,payload});
  await request('/api/digests',{headers:action,payload,denied:true});
  await request('/api/check-issue',{headers:action,payload:entry,denied:true});
  await request('/api/releases',{headers:A,payload:{},denied:true});
  const clean=await digest();
  assert.equal(count('public_digests'),0);
  const unpublishable=async item=>{
    const body=JSON.stringify({issues:[{...entry,items:[{...entry.items[0],...item}]}],preview:false});
    const r=await worker.fetch(new Request(origin+'/api/digests',{method:'POST',headers:{...service,'content-type':'application/json'},body}),env);
    assert.equal(r.status,422);
    assert.equal(count('public_digests'),0);
  };
  await unpublishable({summary:'这条暂存记录里有无效的测试邮箱 test@example.org'});
  await unpublishable({link:700});
  await unpublishable({title:source.items[0].title});
  payload.preview=false;
  assert.equal((await digest()).inserted,1);
  assert.equal((await digest()).inserted,0);
  const feed=await request('/api/public-feed',{headers:A});
  assert.deepEqual(feed.issues,clean.issues);
  assert.deepEqual(Object.keys(feed).sort(),['issues','releases','schema','sge','updatedAt']);
  assert.deepEqual(Object.keys(feed.issues[0].items[0]).sort(),['brand','category','links','place','summary','title']);
  assert(!JSON.stringify(feed).includes(source.original));
  console.log('PASS: separate summary feed, preview, validation and public field limits.');
  console.log('PASS: demo content, protected import, deduplication, origin and viewer isolation.');
} finally {
  db.close();
}
