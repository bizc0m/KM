# Reprise — réécriture des trois lignes des fiches (Paseo)

État au 30 novembre 2026, 19 h 20 : 205 fiches traitées sur les 653 hors règles (≈ 448 restantes). Méthode validée par l'utilisateur : rédaction par un agent Claude/Codex depuis la preuve exportée, le LLM local qwen3:8b étant jugé insuffisant. Lancer depuis ce Mac (M5), dans `/Users/JOB/#DEV/06-km/KM` ; les fiches et l'application vivent sur le M2 (`ssh m2`).

## Règles du texte (contrôlées par `scripts/km-interest-text.mjs`)

- Exactement trois lignes : `Fonction · …` / `Avantages · …` / `Gain · …`, 3 à 12 mots chacune, français.
- Fonction et Gain commencent par un verbe à l'infinitif (Extraire, Piloter, Éviter…). Pas de nom en tête (« Gestion de… », « Mémoire… »).
- Avantages : un fait distinctif nommé par la source (technique, format, compatibilité).
- Interdits : « lancer des tâches », « sans configuration », « complexe », « rapidement », « facilement », « simplement », « efficace », « puissant », « productivité », « gain de temps », listes séparées par « · », liens, « … ».
- Mots anglais à traduire (search, workflow, tasks, tools, features, support, caching, training, reranking…). Noms propres et sigles conservés.
- Tout nom de produit cité doit figurer dans la preuve exportée (sinon la ligne devient « Non établi par la source »). Écrire GDPR et non RGPD si la source dit GDPR.
- Rien d'inventé : une ligne non étayée = `null` (devient « Non établi par la source »). Aucune promesse chiffrée du post d'origine.
- Annuaire / liste : décrire la liste (« Lister… », « Recenser… »), pas chaque outil cité.
- Preuve vide, page d'erreur, bandeau cookies ou contenu sans rapport avec le titre : ne rien rédiger (`interest` vide) ; la fiche est marquée traitée et reste « Non établi ».

## Boucle par lot de 30

1. Exporter le lot suivant (exclut automatiquement les fiches déjà traitées, liste dans `~/Library/Application Support/KM/pipeline/interest-handled.json` sur le M2) :

```bash
ssh m2 'cd "/Users/JOB/#DEV/06-km/KM" && export PATH=/opt/homebrew/bin:$PATH && node scripts/km-interest-export.mjs --limit 30 --out /tmp/km-batch.json'
scp m2:/tmp/km-batch.json /tmp/km-batch.json
```

2. Lire `items[].title` et `items[].evidence` (les 700 premiers caractères suffisent en général), puis écrire `/tmp/km-answers.json` :

```json
[{"path":"watch/x.md","interest":"Fonction · …\nAvantages · …\nGain · …"},
 {"path":"watch/sans-preuve.md","interest":""}]
```

Une entrée par item du lot, y compris les fiches sans preuve (`interest` vide), pour qu'elles ne reviennent pas.

3. Appliquer (sauvegarde automatique dans `~/Library/Application Support/KM/backups/interest-apply-*`, reconstruction du viewer M2) :

```bash
scp /tmp/km-answers.json m2:/tmp/km-answers.json
ssh m2 'cd "/Users/JOB/#DEV/06-km/KM" && export PATH=/opt/homebrew/bin:$PATH && node scripts/km-interest-apply.mjs /tmp/km-answers.json'
```

4. Lire `rejectedLines` : réécrire les lignes refusées dans un petit fichier de correction et le réappliquer de la même façon. Continuer jusqu'à `pendingTotal` = 0.

Contrôle à blanc possible avec `--dry-run` à l'étape 3.

## Fin de chantier

1. Vérifier l'affichage sur le viewer M2 (cartes = ligne Fonction seule ; fiche = trois lignes complètes).
2. Vérifier que le publisher a importé le snapshot M2 (commit « Refresh filtered KM snapshot from M2 » postérieur) puis contrôler https://bizc0m.github.io/KM/search-v2.html (Crawlee, agency-agents, cinq fiches au hasard). Un HTTP 200 ne prouve pas le contenu visible.
3. Rapporter : fiches écrites (complètes / partielles), restées « Non établi », lignes rejetées, sauvegardes, hash de commit, état de publication.

## Points ouverts signalés à l'utilisateur (hors périmètre, ne pas corriger sans accord)

- Fiche non technique publique : `resources/global-network-sex-work-projects-resources.md`.
- Doublon agency-agents : `watch/agency-agents-ai-agency.md` et `watch/technical-1e83b6596b947b071d50.md`.
- Bloc brut « Metadata GitHub publique » sur certaines fiches (ex. Aider).
- Dernier cycle pipeline M2 complet constaté : 14 novembre ; à vérifier côté déclenchement Paseo 08:00/12:00.
- Sur le M2, Git est sur `main` et diverge : les scripts y ont été copiés par `scp`, pas par Git.

## Prompt de reprise Paseo

```text
Tu reprends dans /Users/JOB/#DEV/06-km/KM (Mac M5, accès ssh m2). Lis AGENTS.md puis REPRISE-FICHES-INTERETS.md et applique-le exactement : boucle export → rédaction → application par lots de 30 jusqu'à pendingTotal = 0, en respectant les règles du texte (rien d'inventé, null si non étayé). Ne modifie aucun script, ne touche pas aux points ouverts. À la fin, vérifie le viewer M2 puis la publication GitHub Pages, et rapporte séparément : écrit, partiel, non établi, rejeté, publication vérifiée ou en attente.
```
