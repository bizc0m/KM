// Exports a batch of fiches whose three-line interest breaks the rules, with their evidence,
// for an external redactor (Claude) — the text is then applied by km-interest-apply.mjs.
// Usage: node scripts/km-interest-export.mjs --offset 0 --limit 25 --out batch.json
// Evidence = primary repository README/page (cleaned, truncated), else the fiche's own documented
// sections. No raw NotePlan text. Evidence is cached so km-interest-apply grounds against the same text.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {interestNeedsReview} from './km-interest-text.mjs';
import {loadPublicPage} from './km-source-crawl.mjs';
import {blocked} from './km-technical-policy.mjs';
import {ownedRepositories} from './km-tool-fiches.mjs';
const arg=name=>{const i=process.argv.indexOf(name);return i>0?process.argv[i+1]:undefined;};
const offset=Number(arg('--offset')||0),limit=Number(arg('--limit')||25),out=arg('--out')||'interest-batch.json';
const cacheDir=path.join(os.homedir(),'Library/Application Support/KM/pipeline/interest-evidence');await fs.mkdir(cacheDir,{recursive:true,mode:0o700});
const section=(text,name)=>text.match(new RegExp('## '+name+'[ \\t]*\\n+([\\s\\S]*?)(?=\\n## |$)'))?.[1]?.trim()||'';
// Strip markup, badges, images and URLs: keep the prose a reader would use.
const clean=t=>String(t).replace(/<[^>]+>/g,' ').replace(/!\[[^\]]*\]\([^)]*\)/g,' ').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/https?:\/\/\S+/g,' ').replace(/```[\s\S]*?```/g,m=>m.slice(0,400)).replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();
export const evidenceFile=p=>path.join(cacheDir,crypto.createHash('sha256').update(p).digest('hex').slice(0,24)+'.txt');
const paths=JSON.parse(await fs.readFile('public/index.json','utf8')).rows.map(r=>r.path).filter(p=>/^(watch|resources|books)\/[a-zA-Z0-9_./-]+\.md$/.test(p)&&!p.includes('..')).sort();
// Fiches already reviewed (answered or without readable evidence) are not exported again.
const handledFile=path.join(cacheDir,'..','interest-handled.json');const handled=new Set(JSON.parse(await fs.readFile(handledFile,'utf8').catch(()=>'[]')));
const pending=[];for(const p of paths){if(handled.has(p))continue;const t=await fs.readFile(p,'utf8').catch(()=>'');if(t&&interestNeedsReview(section(t,'Intérêts')))pending.push(p);}
const batch=[];
for(const p of pending.slice(offset,offset+limit)){
 const text=await fs.readFile(p,'utf8');const primary=ownedRepositories(text)[0]||'';let evidence='',origin='fiche';
 // Evidence chain: primary repository → first non-social source (official site) → origin post → fiche sections.
 const urls=[...new Set((section(text,'Sources')+'\n'+section(text,'Identité')).match(/https?:\/\/[^\s)\]>]+/g)||[])];
 const site=urls.find(u=>!/(x|twitter|t|github|raw\.githubusercontent)\.(com|co)\//.test(u)),post=urls.find(u=>/(x|twitter)\.com\/.*\/status\//.test(u));
 for(const url of [primary,site,post].filter(Boolean)){try{const page=await loadPublicPage(url);const t=clean(page.text);if(!blocked(page.text)&&t.length>80){evidence=t;origin=url;break;}}catch{}}
 if(!evidence)evidence=clean(['Résumé','Resume court','Capacités documentées','Usages documentés','Limites'].map(n=>section(text,n)).filter(Boolean).join('\n'));
 // Generated boilerplate (« … est une fiche KM de veille … ») is not evidence about the tool.
 if(/est une fiche KM de veille/i.test(evidence))evidence='';
 if(blocked(evidence)||evidence.length<80){batch.push({path:p,title:text.match(/^# (.+)/m)?.[1]||p,origin:'aucune',current:section(text,'Intérêts'),evidence:''});handled.add(p);continue;}
 await fs.writeFile(evidenceFile(p),evidence,{mode:0o600});
 batch.push({path:p,title:text.match(/^# (.+)/m)?.[1]||p,origin,current:section(text,'Intérêts'),evidence:evidence.slice(0,3500)});
}
await fs.writeFile(handledFile,JSON.stringify([...handled]),{mode:0o600});
await fs.writeFile(out,JSON.stringify({offset,limit,pendingTotal:pending.length,items:batch},null,1));
console.log(JSON.stringify({pendingTotal:pending.length,exported:batch.length,out}));
