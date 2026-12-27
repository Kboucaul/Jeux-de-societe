# Jeux de société

Trois jeux de cartes en français : Odin, Cabanga et Papayoo. On joue seul contre des adversaires simulés, avec un coach et trois niveaux, ou en ligne entre amis.

Jouer : https://kboucaul.github.io/Jeux-de-societe/

Sans serveur ni installation. Chaque envoi sur `main` republie la page (GitHub Actions).

| Fichier | Rôle |
|---|---|
| `accueil.js` | écran d'accueil et démarrage |
| `odin.js`, `moteur.js` | Odin : jeu, coach, exercices, analyse d'une vraie main |
| `cabanga.js`, `papayoo.js` | règles, adversaires et simulations de chaque jeu |
| `table.js` | table commune à Cabanga et Papayoo, en solo et en ligne |
| `effets.js` | sons, cartes animées, confettis |
| `logo.svg`, `apercu.jpg` | logo et image d'aperçu des liens partagés |
| `enligne.js` | salons, synchronisation, amis, profil, invitations |

Pour ajouter un jeu : un fichier de règles avec `deal`, `act`, `todo`, `know`, `think` et `bot`, une entrée dans `GM` et `GF` (`enligne.js`), une interface dans `GU` (`table.js`).

Les points par carte de Cabanga (fonction `cp` de `cabanga.js`) sont déduits de quelques exemples : à comparer avec la boîte.

## Jouer en ligne

Une partie de 2 à 8 joueurs selon le jeu, par lien d'invitation, sans compte. Il n'y a pas de serveur à nous : les téléphones échangent par des relais MQTT publics et gratuits (EMQX, HiveMQ, Mosquitto), utilisés en même temps. Les messages sont chiffrés avec le code de la partie. Ces relais n'offrent aucune garantie de service ; la liste est dans `RELAIS`, dans `enligne.js`. Les numéros de téléphone saisis restent sur l'appareil.

Amis et profil : chaque joueur a un code ami, qui sert d'adresse et de clé à sa boîte aux lettres sur les relais. Seuls les amis acceptés voient sa présence. Profil, amis et contacts sont enregistrés dans le navigateur de l'appareil. `sw.js` affiche les notifications tant que la page tourne en arrière-plan ; prévenir quelqu'un dont le jeu est fermé demanderait un serveur d'envoi (Web Push).

Limite connue : chaque téléphone connaît l'état complet de la partie. Quelqu'un qui fouille le code de la page pourrait voir les mains des autres.

## Le moteur d'Odin

Le coach a appris Odin en jouant des millions de manches contre lui-même. Pour conseiller, il simule des milliers de fins de manche sans voir les mains cachées.

- `moteur/engine.c` : règles, valeur apprise, simulations. `moteur/wasm.c` : interface avec la page.
- `moteur/train.c` : apprentissage (`./train 4 200` : 4 joueurs, 200 secondes, écrit `w4.bin`).
- `moteur/duel.c` : fait s'affronter deux stratégies. `moteur/regles.c` et `moteur/engage.c` : mesurent ce que valent les conseils affichés.

Reconstruire `moteur.js`, depuis `moteur/` :

```
clang --target=wasm32 -O3 -mbulk-memory -nostdlib -Wl,--no-entry -Wl,-z,stack-size=262144 -o moteur.wasm wasm.c
python3 emballe.py
```

`moteur/reglage.mjs`, `faits.mjs` et `niveaux.mjs` (Node) règlent et mesurent Cabanga et Papayoo.

Outil non officiel, d'après les règles publiées. Odin (Helvetiq), Cabanga (Amigo, Gigamic) et Papayoo (Gigamic) appartiennent à leurs éditeurs. Les dessins sont originaux.

## Sauvegarde en ligne des profils

`compte.js` : compte par e-mail et mot de passe sur Supabase, dans le même projet que le Cahier du CAP Électricien (un seul compte pour les deux). Le profil de jeu a sa propre table, `jeux_profils`, créée par `supabase/installation.sql`. La clé présente dans `compte.js` est la clé publique : la sécurité vient des règles de la table, chacun ne voit que sa ligne. Les contacts téléphoniques ne sont jamais envoyés.
