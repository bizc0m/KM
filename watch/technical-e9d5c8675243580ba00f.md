# channels_redis

## Statut

actif

## Tags

#python

## Intérêts

Fonction · Gère les couches de canaux avec Redis.
Avantages · Supporte des configurations shardées et SSL.
Gain · Éviter la perte de données avec des connexions Sentinel.

## Identité

- Dépôt principal : https://github.com/django/channels_redis

## Métadonnées

- Nature : À vérifier
- OS : À vérifier
- Licence : À vérifier
- Tarification : À vérifier
- Accès : À vérifier
- Preuve : À vérifier


## Ontologie

- Version : 1.1
- Identifiants : domain.infrastructure compatibility.language.python source.noteplan source.github source.x lifecycle.active
- Sujets : Infrastructure
- Compatibilités : Langages > Python
- Provenance : NotePlan Calendar ; GitHub ; X / Twitter
- État : Actif

## Sources

- https://github.com/django/channels_redis
- https://x.com/i/status/2111385478134202774

## Traçabilité

- Origine : NotePlan
- Identifiant source : e9d5c8675243580ba00f3f6ede3eac6595757dbe70e0d743eee49e86c1edbdb8
- Politique : technical-only-2026-10-17
- Lecture KM : 2026-11-12
- Résumé automatique local ; les affirmations restent attribuées aux sources.

## Capacités documentées

- Fournit des couches de canaux pour Django utilisant Redis comme stockage.
- Deux implémentations disponibles : RedisChannelLayer et RedisPubSubChannelLayer.
- Supporte des configurations mono serveur et shardées.
- Testé avec Python 3.10 à 3.14 et différentes versions de redis-py.
- Permet la configuration de la couche de canaux via des paramètres dans les paramètres Django.
- Possibilité d'encryptage symétrique des messages.
- Utilisation de msgpack ou JSON comme format de sérialisation.
- Possibilité de personnaliser les sérialiseurs.
- Requiert un serveur Redis >= 5.0.
- Permet la gestion des événements de déconnexion/reconnexion.
- Utilise des commandes Redis spécifiques selon l'implémentation.
- Possibilité de connecter via UNIX domain socket.
- Configuration de la capacité des canaux et des groupes.
- Gestion de l'expiration des messages et des groupes.

## Qualification

- Méthode : analyse locale de la page propre au dépôt, sans contenu des pages filles.
- Source : https://github.com/django/channels_redis
- Analyse source : 2026-11-12T22:53:57.151Z
- Relecture humaine : non ; les affirmations restent à vérifier dans la source.
