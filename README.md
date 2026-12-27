# Entraîneur Odin

Jeu d'entraînement en français pour apprendre le jeu de cartes Odin et progresser : adversaires simulés, coach qui conseille ou corrige, mode sans aide avec bilan, trois niveaux, de 2 à 6 joueurs.

Jouer : https://kboucaul.github.io/Odin/

Le jeu tient dans `index.html` et `moteur.js`, sans serveur ni installation. Chaque envoi sur `main` republie la page (GitHub Actions).

## Jouer en ligne

Onglet « En ligne » : une partie de 2 à 6 joueurs par lien d'invitation, sans compte. Il n'y a pas de serveur à nous : les téléphones échangent par des relais MQTT publics et gratuits (EMQX, HiveMQ, Mosquitto), utilisés en même temps. Les messages sont chiffrés avec le code de la partie. Ces relais n'offrent aucune garantie de service ; la liste est dans `RELAIS`, dans `index.html`. Les numéros de téléphone saisis restent sur l'appareil.

Amis et profil : chaque joueur a un code ami, qui sert d'adresse et de clé à sa boîte aux lettres sur les relais. Seuls les amis acceptés voient sa présence. Profil, amis et contacts sont enregistrés dans le navigateur de l'appareil. `sw.js` affiche les notifications tant que la page tourne en arrière-plan ; prévenir quelqu'un dont le jeu est fermé demanderait un serveur d'envoi (Web Push).

Limite connue : chaque téléphone connaît l'état complet de la partie. Quelqu'un qui fouille le code de la page pourrait voir les mains des autres.

## Le moteur

Le coach a appris Odin en jouant des millions de manches contre lui-même. Pour conseiller, il simule des milliers de fins de manche sans voir les mains cachées.

- `moteur/engine.c` : règles, valeur apprise, simulations. `moteur/wasm.c` : interface avec la page.
- `moteur/train.c` : apprentissage (`./train 4 200` : 4 joueurs, 200 secondes, écrit `w4.bin`).
- `moteur/duel.c` : fait s'affronter deux stratégies. `moteur/regles.c` et `moteur/engage.c` : mesurent ce que valent les conseils affichés.

Reconstruire `moteur.js`, depuis `moteur/` :

```
clang --target=wasm32 -O3 -mbulk-memory -nostdlib -Wl,--no-entry -Wl,-z,stack-size=262144 -o moteur.wasm wasm.c
python3 emballe.py
```

Outil non officiel, d'après les règles publiées par l'éditeur Helvetiq. Les dessins sont originaux.
