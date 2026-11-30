// Converts existing fiches to the three-line interest (Fonction · / Avantages · / Gain ·) with the local LLM.
// Usage: node scripts/km-rewrite-interests.mjs [--only a.md,b.md] [--limit N] [--dry-run] [--force]
// --force reconverts fiches whose text already passes the rules (kept if the new text is not better).
// Evidence = the fiche's own primary repository README/page when it has one, never child pages.
// Each line is kept only if valid and grounded; others stay « Non établi par la source ».
// Capacités not grounded in that page move to « Capacités à vérifier » (shown under Sources et détails).
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {INTEREST_PROMPT,validInterest,interestNeedsReview,normalizeInterest,knownLines,groundedIn,interestLines,lineIssue,namedEntities} from './km-interest-text.mjs';
import {loadPublicPage} from './km-source-crawl.mjs';
import {blocked} from './km-technical-policy.mjs';
import {findProductImages} from './km-product-media.mjs';
import {ownedRepositories} from './km-tool-fiches.mjs';
const base=path.join(os.homedir(),'Library/Application Support/KM');
const arg=name=>{const i=process.argv.indexOf(name);return i>0?process.argv[i+1]:undefined;};
const only=arg('--only')?.split(','),force=process.argv.includes('--force'),limit=Number(arg('--limit')||Infinity),dryRun=process.argv.includes('--dry-run');
const MODEL=process.env.KM_OLLAMA_MODEL||'qwen3:8b';
const dest=path.join(base,'backups','rewrite-interests-'+Date.now());if(!dryRun)await fs.mkdir(dest,{recursive:true,mode:0o700});
const files=JSON.parse(await fs.readFile('public/index.json','utf8')).rows.map(r=>r.path).filter(p=>/^(watch|resources|books)\/[a-zA-Z0-9_./-]+\.md$/.test(p)&&!p.includes('..')&&(!only||only.includes(p)));
const section=(text,name)=>text.match(new RegExp('## '+name+'\\n\\n([\\s\\S]*?)(?=\\n## |$)'))?.[1]?.trim();
const setSection=(text,name,body)=>{const re=new RegExp('\\n## '+name+'[ \\t]*\\n[\\s\\S]*?(?=\\n## |$)'),next='\n## '+name+'\n\n'+body.trim()+'\n';return re.test(text)?text.replace(re,next):text.trimEnd()+'\n'+next;};
const dropSection=(text,name)=>text.replace(new RegExp('\\n## '+name+'[ \\t]*\\n[\\s\\S]*?(?=\\n## |$)'),'');
let done=0,review=0,selected=0,unreachable=0,movedFacts=0;const results=[];
const progress=()=>dryRun?null:fs.writeFile(path.join(base,'pipeline/interests-progress.json'),JSON.stringify({version:'three-lines-v2',total:files.length,selected,done,review,unreachable,movedFacts,at:new Date().toISOString()}),{mode:0o600});
await progress();
// Up to three attempts; each retry names the broken rules. Lines still invalid end as « Non établi ».
async function generate(evidence){
 let correction='',best='';
 for(let attempt=0;attempt<3;attempt++){
  const r=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'content-type':'application/json'},signal:AbortSignal.timeout(120000),body:JSON.stringify({model:MODEL,stream:false,think:false,system:INTEREST_PROMPT,prompt:JSON.stringify({source:evidence,correction}),options:{temperature:attempt?0.3:0,num_predict:260,num_ctx:8192}})});
  if(!r.ok)throw Error('model_http_'+r.status);
  const raw=(await r.json()).response.trim();if(blocked(raw))continue;
  const rows=interestLines(raw);
  const issues=rows.length===3?rows.map(lineIssue).filter(Boolean):['exactement trois lignes Fonction · / Avantages · / Gain ·'];
  for(const row of rows)if(row.text!=='Non établi par la source'){const missing=namedEntities(row.text).filter(n=>!groundedIn(n,evidence));if(missing.length)issues.push(row.label+' : nom absent de la source ('+missing.join(', ')+')');}
  const candidate=normalizeInterest(raw,evidence);
  if(candidate&&knownLines(candidate)>knownLines(best))best=candidate;
  if(!issues.length&&knownLines(candidate)===3)return candidate;
  correction='Corrige : '+issues.join(' ; ')+'.';
 }
 return best;
}
for(const name of files){
 if(selected>=limit)break;
 let current=await fs.readFile(name,'utf8');
 const existing=section(current,'Intérêts')||'';if(!force&&!interestNeedsReview(existing))continue;
 selected++;
 // No raw NotePlan text: fallback evidence is the fiche's filtered summary before its sources.
 let evidence=current.split('## Sources')[0],primaryLoaded=false;
 const primary=ownedRepositories(current)[0];
 if(primary){try{const page=await loadPublicPage(primary);if(blocked(page.text)||!page.text.trim()){review++;continue;}evidence=page.text.slice(0,16000);primaryLoaded=true;}catch{unreachable++;review++;await progress();continue;}}
 if(blocked(evidence)){review++;continue;}
 let candidate='';try{candidate=await generate(evidence);}catch(e){console.error(name,e.message);review++;await progress();continue;}
 const before=current,old=validInterest(existing)?existing:normalizeInterest(existing);
 if(candidate&&validInterest(candidate)&&(knownLines(candidate)>knownLines(old||'')||(!validInterest(existing)&&knownLines(candidate)>=knownLines(old||''))))current=setSection(current,'Intérêts',candidate);
 // Ground existing capacities against the primary page only; unverifiable ones are kept, not deleted.
 if(primaryLoaded){const facts=(section(current,'Capacités documentées')||'').split('\n').map(l=>l.replace(/^-\s*/,'').trim()).filter(Boolean);
  if(facts.length){const ok=facts.filter(f=>groundedIn(f,evidence)),bad=facts.filter(f=>!groundedIn(f,evidence));
   if(bad.length){movedFacts+=bad.length;current=ok.length?setSection(current,'Capacités documentées',ok.map(f=>'- '+f).join('\n')):dropSection(current,'Capacités documentées');const prior=(section(current,'Capacités à vérifier')||'').split('\n').filter(Boolean);current=setSection(current,'Capacités à vérifier',[...new Set([...prior,...bad.map(f=>'- '+f)])].join('\n'));}}}
 if(!/## Aperçus/.test(current)){const url=primary||current.match(/https:\/\/[^\s<>]+/)?.[0];if(url){const images=await findProductImages(url);if(images.length)current=current.trimEnd()+'\n\n## Aperçus\n\n'+images.map(i=>'!['+i.alt.replace(/[\[\]]/g,'')+']('+i.url+')\n\n[Origine]('+i.source+')').join('\n\n')+'\n';}}
 const after=section(current,'Intérêts')||'';results.push({file:name,known:knownLines(after),interest:after});if(dryRun&&only)console.log('--- '+name+'\nAVANT\n'+existing+'\nAPRÈS\n'+(candidate||'(rien)'));
 if(current===before){review++;await progress();continue;}
 if(dryRun){done++;continue;}
 if(await fs.readFile(name,'utf8')!==before){review++;continue;} // concurrent edit: never overwrite
 await fs.mkdir(path.dirname(path.join(dest,name)),{recursive:true});await fs.writeFile(path.join(dest,name),before,{mode:0o600});
 await fs.writeFile(name,current,{mode:0o600});done++;if(interestNeedsReview(after))review++;
 await progress();
 if(done===1||done%10===0)execFileSync(process.execPath,['scripts/build-search-v1.12-html.mjs'],{stdio:'ignore'});
}
if(!dryRun){execFileSync(process.execPath,['scripts/build-search-v1.12-html.mjs'],{stdio:'ignore'});execFileSync(process.execPath,['scripts/km-verify-placement.mjs'],{stdio:'inherit'});}
await progress();
const full=results.filter(r=>r.known===3).length,partial=results.filter(r=>r.known>0&&r.known<3).length;
console.log(JSON.stringify({selected,done,review,unreachable,movedFacts,full,partial,none:results.length-full-partial,backup:dryRun?null:dest}));
