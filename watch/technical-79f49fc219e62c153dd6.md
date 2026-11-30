# qmd

## Statut

actif

## Tags

#mcp

## Intérêts

Fonction · Rechercher dans ses notes Markdown et documents localement.
Avantages · BM25, recherche vectorielle et reclassement LLM via modèles GGUF.
Gain · Retrouver une note en langage naturel sans service distant.

## Identité

- Dépôt principal : https://github.com/tobi/qmd

## Métadonnées

- Nature : À vérifier
- OS : À vérifier
- Licence : MIT
- Tarification : À vérifier
- Accès : À vérifier
- Preuve : https://github.com/tobi/qmd


## Ontologie

- Version : 1.1
- Identifiants : domain.ai.llm domain.infrastructure domain.ai.agents.integration compatibility.protocol.mcp source.raindrop source.github source.x lifecycle.active
- Sujets : Intelligence artificielle > Modèles de langage ; Infrastructure ; Intelligence artificielle > Agents IA > Connecteurs et outils des agents
- Compatibilités : Protocoles > MCP
- Provenance : Raindrop ; GitHub ; X / Twitter
- État : Actif

## Sources

- https://github.com/tobi/qmd
- https://x.com/i/status/2105961132045570140

## Traçabilité

- Origine : Raindrop
- Identifiant source : 79f49fc219e62c153dd6ddd980efac092390c4110969cf98d53a489807cb0f4f
- Politique : technical-only-2026-10-17
- Lecture KM : 2026-11-14
- Résumé automatique local ; les affirmations restent attribuées aux sources.

## Capacités documentées

- QMD est un moteur de recherche local pour des documents, notes et bases de connaissances.
- Il combine recherche texte complet, recherche sémantique vectorielle et ré-ranking par LLM.
- Il permet de rechercher via des mots-clés ou du langage naturel.
- QMD expose un serveur MCP pour intégration avec des agents et outils externes.

## Usages documentés

- qmd collection add ~/notes --name notes
- qmd context add qmd://notes "Personal notes and ideas"
- qmd embed
- qmd search "project timeline"

## Limites

- Requiert un environnement Node.js ou Bun.
- Utilise des modèles GGUF via node-llama-cpp.
- Nécessite une configuration MCP pour l'intégration externe.

## Qualification

- Méthode : analyse locale de la page propre au dépôt, sans contenu des pages filles.
- Source : https://github.com/tobi/qmd
- Analyse source : 2026-11-14T12:01:07.491Z
- Relecture humaine : non ; les affirmations restent à vérifier dans la source.
