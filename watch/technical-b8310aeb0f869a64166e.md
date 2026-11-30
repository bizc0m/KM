# DOVER

## Statut

actif

## Tags

## Intérêts

Fonction · Évalue la qualité vidéo en séparant aspects esthétique et technique.
Avantages · Prédit des scores fusionnés via des normes ITU.
Gain · Comparer rapidement une vidéo à des bases de données existantes.

## Identité

- Dépôt principal : https://github.com/vqassessment/dover

## Métadonnées

- Nature : À vérifier
- OS : À vérifier
- Licence : Non précisée
- Tarification : À vérifier
- Accès : À vérifier
- Preuve : https://github.com/VQAssessment/DOVER


## Ontologie

- Version : 1.1
- Identifiants : domain.media.video source.noteplan source.github source.x lifecycle.active
- Sujets : Audio, vidéo et création > Vidéo
- Provenance : NotePlan Calendar ; GitHub ; X / Twitter
- État : Actif

## Sources

- https://github.com/vqassessment/dover
- https://x.com/i/status/2116115718571737587

## Traçabilité

- Origine : NotePlan
- Identifiant source : b8310aeb0f869a64166eb4503862ed1d8ee3925ee4d497b1e352824ffe7165ef
- Politique : technical-only-2026-10-17
- Lecture KM : 2026-11-12
- Résumé automatique local ; les affirmations restent attribuées aux sources.

## Capacités documentées

- Fonction · Évalue la qualité vidéo en séparant les aspects esthétique et technique.
- Avantages · Prise en charge des bases de données comme KoNViD-1k et LIVE-VQC.
- Gain · Conversion en ONNX pour déployment sur divers appareils.

## Usages documentés

- python convert_to_onnx.py
- python onnx_inference.py -v ./demo/17734.mp4
- python evaluate_one_video.py -v ./demo/17734.mp4 -f

## Limites

- Requiert des poids pré-entraînés.
- Nécessite des données vidéo pour l'évaluation.
- Compatibilité limitée aux systèmes avec des ressources GPU.

## Qualification

- Méthode : analyse locale de la page propre au dépôt, sans contenu des pages filles.
- Source : https://github.com/vqassessment/dover
- Analyse source : 2026-11-12T11:28:42.365Z
- Relecture humaine : non ; les affirmations restent à vérifier dans la source.
