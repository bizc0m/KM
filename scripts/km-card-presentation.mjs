import {interestLines,UNKNOWN_LINE} from './km-interest-text.mjs';
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const generic=/^(agent de |outil[s]? (de |pour |d')|bibliotheque de |collection de |gestion de |utilisation de |depot github |archive |configuration de )/i;
export function cardTitle(item){
 const title=String(item.title||'').trim();
 if(/^(archive|inventaire|catalogue|annuaire)\b/i.test(title))return title;
 const prefix=title.split(/\s*[:：]\s*|\s+[—–-]\s+/)[0].trim();
 if(prefix&&prefix.split(/\s+/).length<=5&&!generic.test(norm(prefix)))return prefix;
 try{const u=new URL(item.github);const repo=u.pathname.split('/').filter(Boolean)[1];if(repo)return repo.replace(/\.git$/,'');}catch{}
 return title;
}
export function cardInterest(item){
 const rows=interestLines(item.raw||item.summary);if(rows.length===3&&rows.every(r=>r.text==='Non établi par la source'))return '';if(rows.length===3)return rows.map(r=>r.label+' · '+r.text).join('\n');
 const text=String(item.summary||'').replace(/\s+/g,' ').trim();
 if(!text||norm(text)===norm(item.title)||norm(text)===norm(cardTitle(item)))return '';
 if(/veille raindrop|base technique (?:reutilisable|reusable)|archive km|interet a verifier|competences (operationnelles|necessaires|structurees)|workflows de securite professionnels|conseils specialises|taches specifiques|ameliorer la productivite|sans intervention humaine|professionnels rapidement/i.test(norm(text)))return '';
 // One documented sentence; do not cut a sentence in the middle to meet a length cap.
 const sentence=text.match(/^.*?[.!?](?:\s|$)/)?.[0]?.trim()||text;
 return sentence.split(/\s+/).length<=22?sentence:'';
}

// Card shows only the established Fonction line; the fiche shows the three lines.
export function interestRows(item){const rows=interestLines(item.raw?String(item.raw).match(/## Intérêts\n\n([\s\S]*?)(?=\n## |$)/)?.[1]||'':item.summary);return rows.length===3&&rows.some(r=>r.text!==UNKNOWN_LINE)?rows:[];}
export function cardFunction(item){const rows=interestRows(item);if(rows.length)return rows[0].text===UNKNOWN_LINE?'':rows[0].label+' · '+rows[0].text;const text=cardInterest(item);return text.includes('\n')?'':text;}
