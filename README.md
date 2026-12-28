# Jeux de société

Cinq jeux de cartes en français : Odin, Cabanga, Papayoo, belote et tarot. On joue seul contre des adversaires simulés, avec un coach et trois niveaux, ou en ligne entre amis.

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

## Belote et tarot

- `belote.js` et `tarot.js` : règles, comptage et adversaires. Le tarot suit le [règlement officiel de la Fédération Française de Tarot](https://fftarot.fr/assets/documents/ReglementFFT_DonnesLibres.pdf).
- `plis.js` : simulation rapide commune aux deux jeux, utilisée par les adversaires et le coach.
- `tapis.js` : l'interface et les options à cocher. `regles.js` : les pages de règles et les icônes.
- `node outils/essais-regles.mjs` vérifie des points précis des règles. `python3 outils/affiches.py`, lancé à la racine, redessine les deux affiches.

## Aide, idées et messagerie

- `aide.js` : bouton Aide, nouveautés et formulaire. Pour une nouvelle version, ajouter une ligne en tête de `VERSIONS`, puis lancer `python3 outils/readme.py`.
- `messages.js` : conversations à deux et groupes. Verrouillée tant que l'option `messagerie` de la table `jeux_options` est fausse.
- `supabase/2-messagerie-et-retours.sql` : tables et fonctions de la base, à passer après `installation.sql`.
- `supabase/3-messages-en-attente.sql` : écrire à un ami sans compte. Le message l’attend et lui est remis quand il en crée un.
- `supabase/functions/jeux-retour` : range chaque message du formulaire dans `jeux_retours` et prévient l'admin par e-mail. Secrets : `RESEND_API_KEY` et `JEUX_ADMIN_EMAIL`.

## Versions

<!-- versions -->
**Version actuelle : 3.0** (28 décembre 2026)

### 3.0 : La belote et le tarot sont ouverts

_28 décembre 2026_

- Joue à la belote et au tarot, seul contre des Vikings ou en ligne avec tes amis.
- Coche tes règles : belote et rebelote, annonces, capot, coinchée, poignées, petit au bout, chelem.
- Dans tous les jeux, choisis le niveau de chaque adversaire et vois le niveau moyen de la table.

### 2.12 : Une nouvelle affiche pour le tarot

_28 décembre 2026_

- Une main de cartes avec l’Excuse au centre remplace le soleil et les étoiles.

### 2.11 : Les vraies règles du tarot

_28 décembre 2026_

- Le bouton Règles du tarot explique le règlement officiel, à trois, quatre ou cinq joueurs.
- La belote a aussi ses règles.
- Les réglages de ces deux jeux s’ouvriront en même temps qu’eux.

### 2.10 : Belote et tarot à venir

_28 décembre 2026_

- Deux nouvelles affiches sur l’accueil. Les jeux ouvriront plus tard.
- Choisis déjà tes règles : belote et rebelote, annonces, poignées, petit au bout.
- Les messages sont maintenant à côté de ton personnage.

### 2.9 : Des messages pour tous tes amis

_28 décembre 2026_

- Écris à un ami hors ligne ou qui n’a pas encore de compte : ton message l’attend.
- Les messages s’ouvrent depuis une icône en haut de l’accueil.

### 2.8 : Les messages sont ouverts

_28 décembre 2026_

- Discute avec un ami, ou crée un groupe et donne-lui un nom.
- Tu peux supprimer tes messages et signaler ceux qui posent problème.
- Il faut un compte pour écrire et pour lire.

### 2.7 : Aide et boîte à idées

_27 décembre 2026_

- Un bouton Aide avec les questions courantes et les nouveautés.
- Un formulaire pour nous envoyer une idée ou signaler un problème.
- La mention « sans aide » ne s’affiche plus quand les aides sont coupées.
- La messagerie entre amis et les groupes sont prêts.

### 2.6 : Des Vikings à ton image

_27 décembre 2026_

- Visage, cheveux, barbe, casque, tenue et détails à choisir sur ton propre personnage.
- Un bouton « Au hasard » et des adversaires qui ont chacun leur tête.

### 2.5 : Profil sauvegardé en ligne

_27 décembre 2026_

- Un compte avec e-mail et mot de passe pour retrouver ton profil sur tous tes appareils.
- Prénom, Viking, amis et résultats s’enregistrent tout seuls.

### 2.4 : À toi de jouer

_27 décembre 2026_

- Une étiquette dorée te prévient quand c’est ton tour, dans les trois jeux.
- Le bilan de fin de manche d’Odin est réservé aux modes avec aide.

### 2.3 : Le jeu en application

_27 décembre 2026_

- Un bouton « Installer » sur Android et iPhone.
- Le jeu se met à jour tout seul.
- Nouvelle affiche pour Papayoo.

### 2.2 : Profil et amis plus simples

_27 décembre 2026_

- Le prénom s’enregistre dès la création du profil.
- Un lien d’ami à envoyer : la demande part toute seule.
- Nouvelle adresse du site.

### 2.1 : Nouveau look

_27 décembre 2026_

- Le jeu s’appelle « Jeux de société », avec un nouveau logo, des sons et des animations.
- Les aides sont coupées par défaut en solo.

### 2.0 : Trois jeux

_27 décembre 2026_

- Cabanga et Papayoo rejoignent Odin, en solo et en ligne, sur un accueil commun.

### 1.4 : Les amis

_27 décembre 2026_

- Liste d’amis, présence en ligne, invitations dans le jeu et profil personnalisable.

### 1.3 : Le jeu en ligne

_27 décembre 2026_

- Parties d’Odin en ligne de 2 à 6 joueurs, avec invitation par lien, SMS ou WhatsApp.
- Partie à deux avec 4 couleurs.

### 1.2 : Un coach plus fort

_26 décembre 2026_

- Nouveau moteur qui a appris en jouant contre lui-même.
- Exercices « Mon engage » et « Meilleur coup ».

### 1.1 : Des critiques détaillées

_26 décembre 2026_

- L’effet de ton coup, ses risques et comment faire mieux.

### 1.0 : Le premier jeu

_26 décembre 2026_

- Odin contre des adversaires simulés : trois niveaux, de 2 à 6 joueurs, avec un coach.
<!-- /versions -->
