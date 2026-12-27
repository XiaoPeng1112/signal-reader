function buildDirectory(){
 // A topic can describe a company, a model family, a tool, or a publication.
 const names=['厂商','模型系列','应用工具','开源项目','研究评测','政策机构','其他'];
 const categories=[
 'OpenAI|Anthropic|DeepSeek|Meta|Mistral AI|字节跳动|Sakana AI|Cohere|NVIDIA|Google|MiniMax|Naver|阿里云|商汤|Hugging Face|xAI|智谱|面壁智能|Zyphra|Liquid AI|Prime Intellect|Rabbit|SubQ|Maincode|中国银联|微软|SK 海力士|Databricks|Waymo|Salesforce|Amazon|ElevenLabs|Tesla|Thinking Machines|北京人形|Fish Audio|Stability AI|Google DeepMind|美团技术团队',
 'Gemini|通义千问|Kimi|腾讯混元|紫东太初|蚂蚁 Ling|LLM-jp|MOSS|EverWorld',
 'WebMCP|Codex|可灵|PixVerse|腾讯 TRTC|Amp|Chrome|Suno|Character.AI|Perplexity|GitHub|Pi Roam|InstaBox|Inkling',
 'Vite|OpenCode|LobeHub|OpenClaw|Dify|LiteLLM|pnpm|Hermes Agent|n8n|Ollama|ComfyUI|Pydantic AI|Biome|LangGraph|LangChain|Babel|Rolldown|React Native|MCP TypeScript SDK|SGLang|Metro|Bun|TypeScript|Magnitude|vLLM|Electron|Playwright|Vue|Node.js|Qwen Code|MCP Inspector',
 'Artificial Analysis|英国 AI 安全研究所|Science|Arena|Epoch AI|METR|ProgramBench|Andon Labs',
 '韩国政府|美国版权局|日本数字厅|WAICO|美国国会|日本经产省|美国商务部|美国四州|印度电子和信息技术部|美国白宫|国家数据局'
 ];
 const byBrand=new Map(categories.flatMap((line,i)=>line.split('|').map(x=>[x,names[i]])));
 const kind=t=>byBrand.get(t.brand)||names.at(-1);
 const until=topicData.flatMap(t=>t.steps.map(e=>e.date)).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)).sort().at(-1);
 const from=new Date(Date.parse(until)-29*86400000).toISOString().slice(0,10);
 const counts=new Map(topicData.map(t=>[t.id,t.steps.filter(e=>e.date>=from&&e.date<=until).length]));
 const heat=t=>counts.get(t.id)||0;
 const name=(a,b)=>a.brand.localeCompare(b.brand,'zh-CN');
 const latest=(a,b)=>(b.steps.at(-1)?.date||'').localeCompare(a.steps.at(-1)?.date||'');
 const total=(a,b)=>b.steps.length-a.steps.length;
 const sorted=mode=>topicData.slice().sort((a,b)=>mode==='name'?name(a,b):
   (mode==='latest'?latest(a,b):mode==='all'?total(a,b):heat(b)-heat(a))||latest(a,b)||total(a,b)||name(a,b));
 window.topicDirectory={names,kind,heat,until,sorted};
 window.openBench=()=>channel(8);
}
buildDirectory();
