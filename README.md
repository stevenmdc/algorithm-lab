# Algorithm Lab

Ce laboratoire interactif permet de suivre la construction d’une grille EuroMillions, de la première partition ou simulation jusqu’à l’extraction des cinq numéros et des deux étoiles.

## Lancer le projet

Avec Node.js 24 et npm, exécuter `npm ci`, puis `npm run dev`. Le laboratoire est accessible sur la [page d’accueil locale](http://localhost:3000).

## Explorer les méthodes

- **Divide & Conquer** divise les candidats en deux groupes et suit une branche avec une probabilité proportionnelle à sa taille.
- **Shuffle** échange deux positions à chaque étape d’un Fisher–Yates partiel.
- **Monte Carlo** construit 512 grilles, affiche les fréquences par lots de 64 et révèle une grille choisie indépendamment de ces fréquences.

Le bouton **Générer une grille** lance une trace de 4,5 secondes. **Passer l’animation** révèle la grille déjà calculée. **Arrêter** ou changer d’onglet efface la session. La grille terminée reste disponible à la copie. Les flèches, Début et Fin parcourent les onglets. La préférence système de mouvement réduit accélère la lecture et supprime les transferts spatiaux.

## Architecture

Chaque grille terminée est ajoutée à `data/results.json` avec son horodatage, sa méthode, ses numéros et ses étoiles. « Passer l’animation » enregistre aussi la grille. Le fichier est écrit par le serveur Node.js et nécessite un dossier `data` accessible en écriture sur un disque persistant. Lancer une seule instance du serveur par fichier.

La route `src/app/page.tsx` charge le composant interactif. Sous `src/features/algorithm-lab/`, les algorithmes produisent des traces avec un générateur injecté. En production, la source utilise Web Crypto avec rejet du biais de modulo. Le lecteur de `player.ts` applique les événements et gère l’annulation. Les composants React et Motion affichent les états successifs.

## Vérification

```sh
npm test
npm run typecheck
npm run lint
npm run build
```

Les tests énumèrent les possibilités sur de petits pools, contrôlent les histogrammes et exercent chaque méthode sur 10 000 grilles reproductibles. Les tests du lecteur couvrent les sessions interrompues, le double démarrage, la révélation immédiate et les erreurs du générateur.
