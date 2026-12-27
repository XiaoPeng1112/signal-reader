import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const read=name=>fs.readFileSync(new URL('../src/'+name,import.meta.url),'utf8');
const dataset=JSON.parse(read('seed.json'));
const keys=new Set();
for(const issue of dataset){
  const dayKey=issue.channel+'|'+(issue.channel==='ai'?issue.published.slice(0,10):issue.published);
  assert(!keys.has(dayKey),'duplicate issue '+dayKey);
  keys.add(dayKey);
  assert(issue.original?.length>10&&issue.items.length);
  if(issue.channel==='gold'){
    assert(!/持仓|加仓|浮盈|浮亏|本人账户|买入均价|本金/.test(issue.original));
    assert(!issue.quote||issue.original.includes(issue.quote.toFixed(2))||issue.original.includes(String(issue.quote)))
  }
  const links=issue.items.flatMap(r=>r.links.map(l=>l[1]));
  const urls=[...issue.original.matchAll(/\]\((https:\/\/[^\s)]+)\)/g)].map(x=>x[1]);
  assert.deepEqual(new Set(links),new Set(urls),dayKey+' source mismatch');
}
const context=vm.createContext({window:{},URL});
for(const f of ['newdata.js','topics.js'])vm.runInContext(read(f),context,{filename:f});
const rows=dataset.flatMap(i=>i.items.map(r=>({...r,channel:i.channel,published:i.published})));
const topics=context.window.buildTopics(rows);
for(const [id,row]of rows.entries()){
  if(row.channel==='gold')continue;
  const t=context.window.topicFor(row);
  assert.equal(t.steps[context.window.topicStepFor(row)].storyId,id);
}
const records=topics.flatMap(t=>t.steps);
for(const t of topics){
  assert(t.steps.length);
  for(const [i,z] of t.steps.entries()){
    assert(!i||t.steps[i-1].date<=z.date);
    assert(z.title&&z.body&&z.links.length&&z.links.every(x=>new URL(x[1]).protocol==='https:'));
  }
}
console.log({issues:dataset.length,articles:rows.length,topics:topics.length,records:records.length,independent:records.filter(e=>e.storyId==null).length,multiple:topics.filter(t=>t.steps.length>1).length});
