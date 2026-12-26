# Entraîneur Odin

Jeu d'entraînement en français pour apprendre le jeu de cartes Odin et progresser : adversaires simulés, coach qui conseille ou corrige, mode sans aide avec bilan, trois niveaux, de 2 à 6 joueurs.

Jouer : https://kboucaul.github.io/Odin/

Le jeu tient dans `index.html` et `moteur.js`, sans serveur ni installation. Chaque envoi sur `main` republie la page (GitHub Actions).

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
