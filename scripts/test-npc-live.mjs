import { readFile, appendFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
const root=process.env.ZHIHAI_QA_BASE_URL??'http://127.0.0.1:3219';
const log=process.env.ZHIHAI_QA_LOG;
const key=(r)=>[r.careerId,r.npcId,r.question].join('|');
const seen=new Set();
if(log){try{for(const line of (await readFile(log,'utf8')).split(/\r?\n/u)){if(!line.trim())continue;const row=JSON.parse(line);if(row.ok)seen.add(key(row));}}catch(e){if(e.code!=='ENOENT')throw e;}}

const html=await readFile('public/llm-island-scene.html','utf8');
const overrides = JSON.parse(html.match(/const careerQuickQuestions = (\{[^\n]+\});/u)?.[1] ?? "{}");
const presets=[...html.matchAll(/sendRagQuestion\(quickQuestion\('([^']+)'\)\)">([^<]+)<\/button>/gu)].map(([,question,label])=>({question,label}));
if(presets.length!==5) throw new Error("Could not read all five scene presets");
const {industries} = await (await fetch(root+'/api/industries')).json();
const configMap={'ai-product-manager':['pm_1','pm_2','pm_3'],fullstack:['cr_1','cr_2','cr_3']};

async function run(row){
  const {careerId,npcId,question,policy}=row;
  try {
    const r=await fetch(root+'/api/npc-chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({careerId,npcId,question}),signal:AbortSignal.timeout(22500)});
    const j=await r.json();
    const ok=policy==='refuse'?j.status==='no_evidence':j.status==='answered'&&!!j.cite&&!!j.answer;
    return {...row,http:r.status,status:j.status,ok,answer:j.answer?.slice(0,400)};
  } catch(e) {return {...row,ok:false,status:e.name};}
}
const jobs=[];
for(const x of industries.filter(x=>x.status==='open').flatMap(x=>x.careers).filter(x=>x.experienceAvailable)){
 const {careerId}=x;
 const roster=configMap[careerId]??JSON.parse(await readFile('game/generated/'+careerId+'.json','utf8')).npcs.map(n=>n.id);
 for(let i=0;i<presets.length;i++)jobs.push({careerId,npcId:roster[i%roster.length],...presets[i],question:overrides[careerId]?.[presets[i].question]??presets[i].question,policy:presets[i].label==='测防幻觉'?'refuse':'answer'});
}
console.log(JSON.stringify({planned:jobs.length,islands:new Set(jobs.map(j=>j.careerId)).size,npcs:new Set(jobs.map(j=>j.careerId+'/'+j.npcId)).size}));
const selected = jobs.filter(row => !seen.has(key(row)) && (!process.argv[2] || row.careerId === process.argv[2]));
console.log(JSON.stringify({remaining:selected.length}));
for (const job of selected.sort((a,b)=>Number(a.policy==='answer')-Number(b.policy==='answer'))) {
  const row=await run(job);
  console.log(JSON.stringify(row));
  if(log) await appendFile(log,JSON.stringify(row)+'\n','utf8');
  if(row.http===429||row.status==='rate_limited'){process.exitCode=2;break;}
  if(job.policy==='answer') await delay(15500);
}
