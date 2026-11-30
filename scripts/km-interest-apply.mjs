// Applies externally written three-line interests after the same checks as the local model:
// every line valid (lineIssue) and every product name present in the cached evidence.
// Usage: node scripts/km-interest-apply.mjs answers.json [--dry-run]
// answers.json = [{path, interest}] ; a rejected line becomes « Non établi par la source »,
// never a guess. Backup before write; no write if the fiche changed since export.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {normalizeInterest,validInterest,knownLines,interestLines,lineIssue,namedEntities,groundedIn} from './km-interest-text.mjs';
const file=process.argv[2],dryRun=process.argv.includes('--dry-run');
const base=path.join(os.homedir(),'Library/Application Support/KM');
const evidenceFile=p=>path.join(base,'pipeline/interest-evidence',crypto.createHash('sha256').update(p).digest('hex').slice(0,24)+'.txt');
const dest=path.join(base,'backups','interest-apply-'+Date.now());
const section=(text,name)=>text.match(new RegExp('## '+name+'\\n\\n([\\s\\S]*?)(?=\\n## |$)'))?.[1]?.trim()||'';
const setSection=(text,name,body)=>{const re=new RegExp('\\n## '+name+'[ \\t]*\\n[\\s\\S]*?(?=\\n## |$)'),next='\n## '+name+'\n\n'+body.trim()+'\n';return re.test(text)?text.replace(re,next):text.trimEnd()+'\n'+next;};
const answers=JSON.parse(await fs.readFile(file,'utf8'));const report={written:0,full:0,partial:0,skipped:[],rejectedLines:[]};
for(const {path:p,interest} of answers){
 if(!/^(watch|resources|books)\/[a-zA-Z0-9_./-]+\.md$/.test(p)||p.includes('..')){report.skipped.push(p+' : chemin refusé');continue;}
 const evidence=await fs.readFile(evidenceFile(p),'utf8').catch(()=>null);if(evidence===null){report.skipped.push(p+' : preuve absente (exporter d’abord)');continue;}
 for(const row of interestLines(interest)){const issue=lineIssue(row);const missing=row.text==='Non établi par la source'?[]:namedEntities(row.text).filter(n=>!groundedIn(n,evidence));if(issue||missing.length)report.rejectedLines.push(p+' · '+(issue||row.label+' : absent de la source ('+missing.join(', ')+')'));}
 const text=normalizeInterest(interest,evidence);if(!text||!validInterest(text)||!knownLines(text)){report.skipped.push(p+' : texte inutilisable');continue;}
 const before=await fs.readFile(p,'utf8');if(section(before,'Intérêts')===text){report.skipped.push(p+' : inchangé');continue;}
 const after=setSection(before,'Intérêts',text);
 if(!dryRun){await fs.mkdir(path.dirname(path.join(dest,p)),{recursive:true,mode:0o700});await fs.writeFile(path.join(dest,p),before,{mode:0o600});
  if(await fs.readFile(p,'utf8')!==before){report.skipped.push(p+' : modifié pendant l’application');continue;}
  await fs.writeFile(p,after);}
 report.written++;knownLines(text)===3?report.full++:report.partial++;
}
if(!dryRun){const hf=path.join(base,'pipeline/interest-handled.json');const h=new Set(JSON.parse(await fs.readFile(hf,'utf8').catch(()=>'[]')));for(const a of answers)h.add(a.path);await fs.writeFile(hf,JSON.stringify([...h]),{mode:0o600});}
if(!dryRun&&report.written){execFileSync(process.execPath,['scripts/build-search-v1.12-html.mjs'],{stdio:'ignore'});execFileSync(process.execPath,['scripts/km-verify-placement.mjs'],{stdio:'inherit'});}
console.log(JSON.stringify({...report,backup:dryRun?null:dest},null,1));
