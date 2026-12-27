
import fs from 'node:fs';
import vm from 'node:vm';
const get=n=>fs.readFileSync(n,'utf-8');
const brand={};
for(const name of ['favicon.ico','favicon.svg','apple-touch-icon.png','signal-512.png','symbol.svg','symbol-ink.svg']){
 const type=({'ico':'image/x-icon','svg':'image/svg+xml','png':'image/png'})[name.split('.').at(-1)];
 brand['/'+name]=[type,fs.readFileSync('src/wuxiang/'+name).toString('base64')];
}
const data=JSON.parse(get("src/seed.json"));
const files=['icons','library','newdata','sources','network','pair','market-series','gold','market-v2','topics','review','geo','map','nav','reader','range','directory','desk','appearance','picker','date-control'];
const page=get('src/index.html').replace('@@CSS@@',()=>['style','controls','palette','picker','date-control','topic-layout','design'].map(name=>get('src/'+name+'.css')).join('\n')).replace('@@JS@@',()=>files.map(f=>{
 let js=get('src/'+f+'.js').replace('@@RSTYLE@@',()=>get('src/reader.css').replaceAll('\n',''));
 new vm.Script(js,{filename:f+'.js'});
 return '<script>'+js.replaceAll('</script>','<\\/script>')+'</script>';
}).join('\n'));
const pub=JSON.parse(get('src/newdata.js').split('window.supplement=')[1].split(';\n')[0]);
const code=get('feed.mjs')+'\n'+get('daily.mjs')+'\n'+get('worker.mjs').replace('@@TERMS@@',()=>JSON.stringify(get('LICENSE'))).replace('@@BRAND@@',()=>JSON.stringify(brand)).replace('@@SGE@@',()=>get('src/sge.json')).replace('@@GUIDE@@',()=>JSON.stringify(get('SYNC.md'))).replace('@@RELEASES@@',()=>JSON.stringify(pub.map(i=>i.url))).replace('@@HTML@@',()=>JSON.stringify(page)).replace('@@SEED@@',()=>JSON.stringify(data));
fs.mkdirSync('dist/server',{recursive:true});fs.mkdirSync('dist/.openai',{recursive:true});
const binding=fs.existsSync('.openai/hosting.json')?JSON.parse(get('.openai/hosting.json')):{d1:'DB',r2:null};
fs.writeFileSync('dist/.openai/hosting.json',JSON.stringify(binding));
fs.writeFileSync('dist/server/index.js',code);
