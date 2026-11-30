import test from 'node:test';import assert from 'node:assert/strict';
import {validInterest} from '../scripts/km-interest-text.mjs';import {cardInterest} from '../scripts/km-card-presentation.mjs';import {productImages} from '../scripts/km-product-media.mjs';
const text='Fonction · Fournir des profils d’agents Dev, design, marketing.\nAvantages · Consignes et livrables prédéfinis par rôle.\nGain · Adapter un profil au projet sans rédiger le prompt.';
test('three documented operational lines survive card presentation',()=>{assert.ok(validInterest(text));assert.equal(cardInterest({raw:'## Intérêts\n\n'+text}),text);assert.ok(!validInterest('Facilite les tâches avec des agents.'));});
test('only product captures, no badges and no more than two',()=>{const md='![badge](https://img.shields.io/a)\n![Screenshot](images/screenshot.png)\n![Demo](images/demo.png)\n![Preview](images/preview.png)';const images=productImages(md,'https://raw.githubusercontent.com/o/r/HEAD/README.md');assert.equal(images.length,2);assert.match(images[0].url,/HEAD\/images\/screenshot.png/);});
test('interest lines are grounded in the resource own source, line by line',async()=>{
 const {normalizeInterest,groundedIn,validInterest:valid}=await import('../scripts/km-interest-text.mjs');
 const readme='Crawlee: a web scraping and browser automation library. Uses Playwright or HTTP clients. Persistent storage.';
 assert.ok(!groundedIn('Extraction de données structurées avec LLM via Pydantic AI',readme));
 assert.ok(!groundedIn('Contrôle du navigateur en langage naturel avec Stagehand',readme));
 assert.ok(groundedIn('Bibliothèque Python pour le scraping web',readme));
 const out=normalizeInterest('Fonction · Extraire des sites avec Playwright ou HTTP.\nAvantages · Contrôle en langage naturel avec Stagehand.\nGain · Éviter de coder le stockage des résultats.',readme);
 assert.equal(out,'Fonction · Extraire des sites avec Playwright ou HTTP.\nAvantages · Non établi par la source\nGain · Éviter de coder le stockage des résultats.');
 assert.ok(valid(out));
 assert.ok(!valid('Fonction · Capture · Recall · Continue · Inspect\nAvantages · Recherche sémantique des souvenirs\nGain · Retrouver le contexte des sessions'));
 assert.ok(!valid('Fonction · Agents pour projets web variés.\nAvantages · Consignes prêtes à suivre.\nGain · Productivité accrue pour toute équipe.'));
assert.ok(!valid('Fonction · Gestion de spiders via interface web.\nAvantages · Plusieurs langages et bibliothèques pris en charge.\nGain · Suivre les collectes depuis un navigateur.'));
 assert.ok(!valid('Fonction · Rechercher dans des notes locales.\nAvantages · Combinaison de BM25, vector search et reranking.\nGain · Retrouver une note sans ses mots exacts.'));
 assert.ok(!valid('Fonction · Gérer des spiders via interface web.\nAvantages · Plusieurs langages et bibliothèques pris en charge.\nGain · Lancer des tâches sans configuration complexe.'));
 assert.ok(!valid('Fonction · Mémoire persistante pour agents de code.\nAvantages · Stockage local des sessions précédentes.\nGain · Reprendre une session sans réexpliquer le projet.'));
});
test('card shows the Fonction line only; empty when not established',async()=>{
 const {cardFunction,interestRows}=await import('../scripts/km-card-presentation.mjs');
 assert.equal(cardFunction({raw:'## Intérêts\n\n'+text}),'Fonction · Fournir des profils d’agents Dev, design, marketing.');
 assert.equal(interestRows({raw:'## Intérêts\n\n'+text}).length,3);
 const unknown='Fonction · Non établi par la source\nAvantages · Non établi par la source\nGain · Non établi par la source';
 assert.equal(cardFunction({raw:'## Intérêts\n\n'+unknown}),'');assert.deepEqual(interestRows({raw:'## Intérêts\n\n'+unknown}),[]);
});
