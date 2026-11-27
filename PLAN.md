# Algorithm Lab — EuroMillions

## 1. Mission

Implémenter un module interactif de génération de grilles EuroMillions dans une application Next.js existante. L’expérience doit évoquer un visualiseur algorithmique moderne et un mini-jeu de simulation scientifique, sans interface de casino.

L’utilisateur choisit l’un des huit algorithmes dans un menu déroulant, lance le tirage et observe les numéros rejoindre progressivement le panneau de résultats. Il peut ajuster la vitesse pendant la lecture.

Priorités : minimalisme, qualité des animations, clarté du processus, modularité, performances et accessibilité.

Contrainte mathématique : 5 numéros distincts de 1 à 50, 2 étoiles distinctes de 1 à 12. Chaque méthode doit échantillonner uniformément sans remise. Les animations ne constituent pas une prédiction des tirages. Ne pas intégrer de mise, de paiement, de mécanisme de récompense, de relance automatique ou de promesse de gain.

## 2. Instructions pour l’agent

- Inspecter d’abord le dépôt : package.json, lockfile, version de Next.js, conventions App Router/Pages Router, composants, Tailwind et système de design existant.
- Réutiliser l’architecture et les dépendances installées. Ne pas recréer l’application ni modifier les fonctionnalités existantes sans nécessité.
- Si Motion est déjà installé, conserver l’import compatible : framer-motion pour le package historique, motion/react pour le package motion. Ne pas installer les deux.
- Utiliser TypeScript strict, des fonctions pures testables pour les algorithmes et des composants React clients uniquement là où l’interactivité le nécessite.
- Réaliser le MVP en trois méthodes, puis valider les critères d’acceptation avant d’ajouter d’autres visualisations.
- Ne pas créer de backend, de base de données, d’API IA ou de système de compte pour cette fonctionnalité.

## 3. Direction artistique et layout

### Desktop

```text
┌─────────────────────────────────────────────────────────────┐
│                       ALGORITHM LAB                         │
│                [ Divide & Conquer ⌄ ]        ● En attente  │
│                                                             │
│                    ZONE DE VISUALISATION                    │
│               Nœuds / cellules / barres / points           │
│                                                             │
│                                                             │
│   Progression           [ Générer ]        RÉSULTAT · 0/7  │
│   ━━━━━━━━━─────    ×0,5  ×1  ×2  ×4      [--][--][--]…    │
└─────────────────────────────────────────────────────────────┘
          Sélection aléatoire, sans avantage prédictif.
```

- Un seul écran, sans sidebar, sans dashboard, sans console volumineuse.
- Menu déroulant centré sur ordinateur, avec une icône, un chevron animé et une coche sur la méthode active dans les navigateurs qui prennent en charge la personnalisation du menu natif.
- Zone centrale suffisamment haute et stable pour éviter les sauts de mise en page entre méthodes.
- État du tirage à droite dans l’en-tête. En bas de la simulation, la progression est à gauche et les résultats à droite. Le bouton principal et le sélecteur de vitesse occupent la colonne centrale.
- Sur mobile, le menu et l’état partagent la même ligne. La progression, les commandes et les résultats s’empilent dans cet ordre.
- Les numéros retenus restent visibles jusqu’à la prochaine génération ou au changement de méthode.

### Style

| Élément          | Recommandation                                           |
| ---------------- | -------------------------------------------------------- |
| Fond             | #0A0A0C en thème sombre, ou tokens du thème existant     |
| Surface          | #131317                                                  |
| Bordures         | #26262D, 1 px                                            |
| Texte principal  | #F4F4F5                                                  |
| Texte secondaire | #A1A1AA                                                  |
| Candidats actifs | Cyan doux #67E8F9                                        |
| Numéros retenus  | Émeraude #34D399                                         |
| Étoiles          | Ambre #FBBF24                                            |
| Typographie      | Police existante (ex. Geist), monospace pour les nombres |
| Rayon            | 8 à 12 px                                                |

Privilégier les tokens CSS/Tailwind plutôt que des couleurs dispersées. Pas de gradients agressifs, de confettis, de jackpots, de sons de casino, de classement ou de points de fidélité. Le côté ludique provient de la visualisation du calcul, pas d’une récompense liée au résultat.

## 4. Comportement utilisateur

1. Choisir un algorithme dans le menu pour afficher sa visualisation.
2. Cliquer sur « Générer » : créer une nouvelle trace algorithmique avec une source aléatoire uniforme.
3. Rejouer la trace : afficher les partitions, échanges ou échantillons et leur progression.
4. Lors de chaque événement select, afficher le numéro dans son emplacement de résultat, avec une animation de transfert.
5. Après les cinq numéros principaux, passer aux deux étoiles (pool séparé).
6. À la fin, afficher « Grille générée » et conserver le résultat. Proposer une copie simple au presse-papiers, sans relance automatique.

Pendant le calcul, « Arrêter » et « Passer » remplacent le bouton « Générer une grille ». Changer de méthode annule la lecture et réinitialise la simulation. « Passer » révèle immédiatement le résultat de la trace en cours.

La lecture dure environ 4,5 s à ×1, la vitesse par défaut. Les réglages ×0,5, ×2 et ×4 donnent environ 9 s, 2,25 s et 1,13 s. Un changement de vitesse conserve la position de lecture et le tirage en cours. La préférence de mouvement réduit raccourcit la lecture et supprime les transferts spatiaux.

### Comparer la grille aux tirages passés

Une fois la grille complète, y compris après « Passer », proposer sous les sept valeurs un volet replié intitulé « Comparer aux N tirages ». Lire `N` et la période couverte dans `data/euromillions.json`. Avec l’archive du 24 novembre 2026, le libellé est « Comparer aux 711 tirages ». Refermer le volet au début d’une nouvelle génération ou au changement de méthode.

- **Résultat historique.** Indiquer sur combien de tirages la grille aurait atteint l’un des 13 rangs de gain EuroMillions. Compter les correspondances entre numéros et entre étoiles dans leurs ensembles respectifs, quel que soit leur ordre. Compter chaque tirage une seule fois. Afficher le meilleur rang atteint, la date du tirage et les valeurs communes en surbrillance. À rang égal, montrer le tirage le plus récent. Si aucun rang n’a été atteint, l’indiquer explicitement.
- **Fréquences observées.** Pour chacun des cinq numéros et chacune des deux étoiles, afficher le nombre de tirages où la valeur est apparue, le total et le pourcentage. Exemple pour l’archive ci-dessus : le 37 est apparu dans 79 tirages sur 711 (11,1 %). À côté, indiquer la probabilité théorique d’apparition au prochain tirage, soit 10 % pour un numéro et environ 16,7 % pour une étoile.
- **Probabilité de la grille complète.** Afficher dans le volet « 5 numéros et 2 étoiles au prochain tirage · 1 chance sur 139 838 160 ». Cette valeur est commune à toutes les grilles et aux huit méthodes. L’historique sert uniquement à la comparaison après génération.

## 5. Méthodes de calcul

### A. Divide & Conquer — partition récursive (méthode par défaut)

Principe réel : diviser la liste de candidats disponibles en deux sous-listes. Choisir la branche gauche avec une probabilité left.length / pool.length et la droite avec la probabilité complémentaire. Répéter jusqu’à un singleton, retirer ce numéro du pool et recommencer. Même méthode pour les étoiles.

Une sélection 50/50 à chaque division serait biaisée lorsque les branches n’ont pas la même taille. Utiliser un entier aléatoire uniforme dans [0, pool.length) et comparer sa valeur à left.length.

#### Visualisation

- Matrice initiale de 50 cellules (10 × 5 sur desktop, adaptation mobile).
- Séparation spatiale des deux groupes, branche active en cyan, branche inactive atténuée.
- Petit arbre SVG représentant le chemin réellement parcouru.
- Le candidat isolé se déplace vers un emplacement du panneau résultat.
- Les candidats non sélectionnés réapparaissent pour la prochaine extraction ; les candidats déjà extraits restent exclus.
- Pour les étoiles, remplacer le pool par les 12 étoiles et employer les mêmes principes.

Événements : init, split, focus, select, phase, complete.

### B. Fisher–Yates — mélange partiel

Principe réel : pour chaque position i de 0 à k - 1, tirer un index uniforme j dans [i, n - 1], échanger pool[i] et pool[j], puis sélectionner pool[i]. Répéter pour les 5 numéros et pour les 2 étoiles dans un pool indépendant.

#### Visualisation

- Afficher les candidats sous forme de petites cartes ou barres numérotées.
- Mettre en évidence les deux indices impliqués dans chaque échange.
- Animer l’échange des positions par Motion layout ; la carte sélectionnée rejoint le panneau résultat.
- Distinguer visuellement la partie verrouillée du pool encore disponible.

Événements : init, focus, swap, select, phase, complete.

### C. Monte Carlo — échantillonnage uniforme par simulation

Principe réel : générer un ensemble de grilles indépendantes et uniformes, chacune via Fisher-Yates partiel. Choisir ensuite une grille avec un index uniforme indépendant. Cette procédure reste uniforme. Les fréquences observées sont descriptives : ne jamais retenir les numéros les plus fréquents, ni scorer les grilles comme plus prometteuses.

Valeur de départ : 512 simulations ; animation par lots de 32 ou 64, en regroupant les événements. Calculer un histogramme pour les numéros et, séparément, les étoiles. Choisir l’index de la grille finale avant la révélation, indépendamment des fréquences.

#### Visualisation

- Nuage discret de points simulant les échantillons, ou histogramme de 50 barres.
- Compteur 0 / 512 puis accumulation progressive des fréquences.
- La ligne « Occurrences attendues » utilise la même échelle que les barres. Après chaque lot de `n` grilles traitées au total, la ligne se situe à `n × 5 / 50` pour les numéros et à `n × 2 / 12` pour les étoiles. À 512 grilles, ces repères valent respectivement 51,2 et environ 85,3 occurrences par valeur.
- Mettre en évidence la grille tirée uniformément à la fin.
- Révéler ses cinq numéros, puis ses deux étoiles, vers le panneau résultat.

Événements : init, batch, focus, select, phase, complete.

### D. Particle Swarm — champ de particules

Les particules convergent successivement vers les numéros et les étoiles retenus par un Fisher–Yates partiel. Le déplacement des particules illustre la sélection.

### E. Random Walk — parcours sur un réseau circulaire

Chaque extraction part d’un nœud tiré uniformément parmi les candidats restants. Trois déplacements aléatoires parcourent le réseau circulaire. Chaque déplacement préserve l’uniformité du point d’arrivée, qui est ensuite retiré du pool.

### F. Genetic Algorithm — croisement et mutation

La visualisation présente deux parents aléatoires, leur enfant issu d’un croisement ordonné, puis la mutation d’un seul gène vers un candidat absent de l’enfant. Les opérations traitent tous les numéros de façon symétrique, ce qui conserve l’uniformité. Le mode illustre une évolution neutre.

### G. Reservoir Sampling — remplacements progressifs

Les premiers candidats remplissent le réservoir de cinq numéros ou de deux étoiles. Pour le candidat de rang `i`, un index uniforme parmi les `i` candidats traités déclenche un remplacement s’il désigne une case du réservoir. La visualisation montre les ajouts, les remplacements et le compteur.

### H. Randomized Quickselect — partition et élimination

Une permutation uniforme attribue une priorité distincte à chaque candidat. Des pivots tirés au hasard réduisent le pool jusqu’à isoler les cinq numéros ou les deux étoiles de plus petite priorité. La visualisation montre le pivot, les groupes et les candidats écartés.

Les cinq méthodes ajoutées utilisent les événements `phase`, `frame`, `select` et `complete`. Les événements `frame` contiennent les données de la visualisation.

## 6. Architecture

Principaux fichiers de la fonctionnalité dans l’App Router.

```text
src/
  app/
    page.tsx
    globals.css
  features/
    algorithm-lab/
      components/
        AlgorithmLab.tsx
        AlgorithmSelect.tsx
        ResultPanel.tsx
        Visualizers.tsx
        SimulationPlots.tsx
      algorithms/
        types.ts
        random.ts
        divide-conquer.ts
        fisher-yates.ts
        monte-carlo.ts
        extensions.ts
        registry.ts
      player.ts
      tests/
        algorithms.test.mjs
        player.test.mjs
```

### Séparation stricte

```text
Algorithme pur + RNG injecté
          ↓
Trace immuable : événements + résultat
          ↓
Lecteur d’événements : temps, état, annulation
          ↓
React / Motion : visualisation et panneau résultat
```

Le moteur ne dépend ni de React, ni du DOM, ni de Motion. Le rendu ne choisit jamais les numéros. Une modification de la vitesse, une interruption visuelle ou un onAnimationComplete ne doit pas changer le résultat calculé.

## 7. Contrats TypeScript

Extrait des contrats de `algorithms/types.ts`. Le type `SimulationFrame` y décrit les données propres aux cinq visualisations ajoutées.

```ts
export type MethodId =
  | "divide-conquer"
  | "fisher-yates"
  | "monte-carlo"
  | "particle-swarm"
  | "random-walk"
  | "genetic"
  | "reservoir"
  | "quickselect";
export type PoolKind = "numbers" | "stars";
export type RandomInt = (maxExclusive: number) => number;

export type Draw = {
  numbers: readonly number[];
  stars: readonly number[];
};

type Timed = { durationMs: number };

export type AlgorithmEvent = Timed &
  (
    | { type: "init"; pool: PoolKind; candidates: readonly number[] }
    | { type: "phase"; pool: PoolKind }
    | {
        type: "split";
        pool: PoolKind;
        left: readonly number[];
        right: readonly number[];
        chosen: "left" | "right";
      }
    | { type: "focus"; pool: PoolKind; candidates: readonly number[] }
    | { type: "frame"; frame: SimulationFrame; focus: readonly number[] }
    | {
        type: "swap";
        pool: PoolKind;
        from: number;
        to: number;
        order: readonly number[];
      }
    | {
        type: "batch";
        processed: number;
        total: number;
        numberCounts: readonly number[];
        starCounts: readonly number[];
      }
    | { type: "select"; pool: PoolKind; value: number; slot: number }
    | { type: "complete"; result: Draw }
  );

export type AlgorithmTrace = {
  events: readonly AlgorithmEvent[];
  result: Draw;
};

export interface AlgorithmDefinition {
  id: MethodId;
  label: string;
  description: string;
  run: (randomInt: RandomInt) => AlgorithmTrace;
}
```

Le registre associe chaque méthode à sa définition et à son visualiseur. Les événements contiennent des copies des tableaux et compteurs, jamais des références mutables réutilisées par le moteur. Le résultat conserve l’ordre de sélection ; si une présentation triée est souhaitée, trier une copie uniquement à l’affichage final ou lors de la copie.

### RNG uniforme

Utiliser crypto.getRandomValues côté client avec rejet du biais de modulo. Injecter un RNG déterministe dans les tests.

```ts
export const randomInt: RandomInt = (maxExclusive) => {
  if (
    !Number.isInteger(maxExclusive) ||
    maxExclusive < 1 ||
    maxExclusive > 2 ** 32
  ) {
    throw new RangeError("Invalid upper bound");
  }
  const range = 2 ** 32;
  const limit = range - (range % maxExclusive);
  const buffer = new Uint32Array(1);
  do {
    globalThis.crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);
  return buffer[0] % maxExclusive;
};
```

Appeler le RNG lors d’une action utilisateur, pas pendant le rendu React ou la génération SSR. Ne pas utiliser sort(() => Math.random() - 0.5).

## 8. Motion — stratégie d’animation

L’interface utilise `motion/react`. Le menu repose sur un `<select>` natif. Le CSS personnalise la liste et la coche dans les navigateurs compatibles avec `appearance: base-select`. Les autres utilisent la liste native.

### Transitions de méthode

- AnimatePresence mode="wait" pour les visualiseurs, avec key={methodId}.
- Entrée : opacité 0 → 1, translation verticale 6 px → 0, environ 180 ms.
- Sortie : opacité 1 → 0, environ 100–150 ms.
- Conserver le panneau résultat en dehors de la transition du visualiseur pour stabiliser le layout ; réinitialiser son état explicitement.

### Animation d’un numéro sélectionné

Deux possibilités : privilégier un calque de transfert commun pour garantir le déplacement même lorsque le pool change de structure.

1. Mesurer la position de la cellule source et du slot destination via getBoundingClientRect() relativement au conteneur commun.
2. Créer un motion.div absolu dans un calque pointer-events-none.
3. Animer x, y, scale et opacity vers la destination sur 220–350 ms. Une légère courbe de trajectoire est facultative.
4. Atténuer le candidat à la source et révéler le slot final à l’arrivée. Les deux ne doivent pas être annoncés en double aux technologies d’assistance.
5. Nettoyer le calque lors de l’annulation, du changement de méthode ou du démontage.
   Alternative : layoutId partagé dans un LayoutGroup commun si la cellule source disparaît réellement au même événement où la cible apparaît. Préfixer les identifiants par session et type de pool (numéros et étoiles peuvent avoir la même valeur). Ne pas partager un layoutId entre plusieurs cellules encore visibles.

La progression logique vient du lecteur de trace ; les callbacks Motion ne pilotent pas le RNG. En cas de resize, d’élément non mesurable ou de mouvement réduit, révéler directement le slot sans transfert spatial.

### Partition / shuffle / histogramme

| Effet                     | API ou technique                  | Durée indicative |
| ------------------------- | --------------------------------- | ---------------- |
| Division des groupes      | layout, animate, variants         | 90–160 ms        |
| Branche SVG active        | motion.path, opacité / pathLength | 100–160 ms       |
| Échange de deux cellules  | layout, spring amorti             | 160–250 ms       |
| Barre histogramme         | scaleY avec origine basse         | 80–140 ms        |
| Apparition d’un résultat  | scale 0.9 → 1, opacité            | 150–220 ms       |
| Indicateur de progression | scaleX avec origine gauche        | 120 ms           |

Éviter d’animer la taille de centaines d’éléments à chaque frame ; privilégier transform et opacity. Pour Monte Carlo, animer les lots de données plutôt que chaque simulation. SVG suffit pour le MVP ; Canvas optionnel si le nuage dépasse les capacités du DOM. Aucun moteur 3D nécessaire.

### Budget temporel

- Les traces durent environ 4,5 s à ×1, avec environ 250 ms par transfert. La vitesse adapte à la fois les délais du lecteur et la durée des animations de la simulation.
- Pour Divide & Conquer, regrouper les micro-étapes si nécessaire sans supprimer la logique ; éviter 7 longues séquences de zooms successifs.
- Pour Shuffle, superposer la mise en évidence à l’échange lorsque possible.
- Pour Monte Carlo, environ 1,5–2 s de lots, puis 7 révélations.
- Prévoir un facteur d’accélération pour le mode réduit. Ne pas rallonger artificiellement un calcul instantané pour créer une attente pseudo-scientifique.

## 9. Lecteur d’événements et gestion d’état

États : idle | running | completed | cancelled | error.

Le lecteur expose `start(makeTrace, reduced)`, `setSpeed(speed)`, `cancel()`, `skip()` et `reset()`. L’interface s’abonne à son état.

- Générer une trace au démarrage et la conserver en référence.
- Lors d’un changement de vitesse, conserver le temps écoulé dans la trace et reprogrammer le prochain événement selon le nouveau rythme.
- Chaque session reçoit un identifiant monotone et/ou un AbortController.
- Utiliser une boucle asynchrone à attente annulable ou un scheduler avec nettoyage ; ne pas empiler des setTimeout impossibles à annuler.
- Le reducer applique les événements pour mettre à jour les pools, l’histogramme, les résultats et le statut.
- La progression visuelle est fondée sur les événements/leur durée ; ne pas afficher 100 % avant que les 7 slots soient remplis.
- skip() annule la lecture en cours et applique l’état final de la même trace, sans RNG supplémentaire.
- cancel() invalide la session et supprime les transferts ; revenir à un état clairement identifiable sans résultat partiel présenté comme une grille complète.
- Nettoyer les timers, écouteurs et contrôles d’animation au démontage. Vérifier le comportement en React Strict Mode.
- Gérer les erreurs du RNG et de génération avec un message neutre et une possibilité de retour à l’état initial.

## 10. Accessibilité et responsive

- Le menu d’algorithmes et le groupe de boutons radio des vitesses utilisent des contrôles natifs, avec navigation clavier et focus visible.
- Utiliser useReducedMotion et une variante sans déplacements ni zooms. Le résultat est identique quel que soit le mode.
- Ne pas s’appuyer seulement sur la couleur : bordure, opacité, texte et état sélectionné explicites.
- Garder les cellules lisibles, les contrôles tactiles suffisamment grands et un contraste suffisant.
- aria-live="polite" pour les étapes importantes ou la grille complète ; ne pas annoncer les centaines de mises à jour de l’histogramme.
- Les calques d’animation décoratifs sont aria-hidden et non focusables.
- Tester au minimum à 360 px, 768 px, 1280 px et 1920 px ; pas de scroll horizontal de la page ni de chevauchement du résultat.
- Le bouton de copie affiche une confirmation sobre et gère l’échec de l’accès au presse-papiers.

## 11. Ordre d’implémentation

- [x] P0 — Audit : identifier les conventions du dépôt, les dépendances et le point d’intégration du module. Choisir l’emplacement de la route sans casser l’existant.
- [x] P1 — Interface initiale avec sélection de la méthode, zone de visualisation, panneau 5+2, progression et bouton principal. Responsive et clavier.
- [x] P2 — Moteur : RNG, contrats, Fisher-Yates partiel, partition récursive, Monte Carlo et registre ; tests unitaires avant animation.
- [x] P3 — Playback : reducer, lecture, contrôle de session, annulation, passage direct au résultat, nettoyage.
- [x] P4 — Divide & Conquer : grille, partitions, SVG, surbrillance et transfert des 7 candidats. Valider la fluidité et la cohérence.
- [x] P5 — Shuffle : réutiliser le pool, les contrôles et le panneau ; animer les swaps réels.
- [x] P6 — Monte Carlo : histogramme animé, compteur de lots, sélection uniforme de la grille finale et révélation.
- [x] P7 — Transitions de méthode, mouvement réduit, copie de la grille, tests responsive et vérifications de performance.
- [x] P8 — Livraison : typecheck, lint, tests, build, documentation courte et rapport des fichiers modifiés. Signaler les limitations éventuelles.
- [x] P9 — Cinq méthodes et visualisations supplémentaires. Sélection des huit méthodes dans un menu déroulant avec chevron.
- [x] P10 — Menu personnalisé, état à droite et bouton de génération centré dans le pied de la simulation. Quatre vitesses réglables en cours de lecture.

- [x] P11 — Ajouter le volet de comparaison historique, les fréquences des sept valeurs et la probabilité théorique de la grille complète.
- [x] P12 — Ajouter le repère théorique aux histogrammes Monte Carlo et l’actualiser à chaque lot.

## 12. Tests et critères d’acceptation

### Fonctionnels

- [x] Le menu donne accès aux huit visualisations et fonctionne au clavier. L’état reste à droite sur ordinateur et mobile.
- [x] Le bouton de génération se trouve entre la progression et les résultats. Les vitesses ×0,5, ×1, ×2 et ×4 sont accessibles sous le bouton.
- [x] Une exécution valide affiche exactement 5 numéros uniques dans [1, 50] et 2 étoiles uniques dans [1, 12].
- [x] Les 7 événements de sélection correspondent au résultat affiché, dans les mêmes pools et emplacements.
- [x] Le panneau est en bas à droite sur desktop ; les numéros apparaissent progressivement.
- [x] Changer de méthode pendant le calcul isole les mises à jour de l’ancienne session.
- [x] Changer de vitesse pendant la lecture conserve la progression et la grille d’origine.
- [x] Passer l’animation conserve exactement la grille de la trace, sans nouveau tirage.
- [x] Le résultat reste visible après la fin ; aucune relance automatique.
- [x] La grille est copiable ; en cas d’erreur de copie, un message adapté apparaît.

### Mathématiques et tests unitaires

- [x] RNG : bornes, rejet du modulo et entrées invalides via source contrôlée ou mocks.
- [x] Divide & Conquer : tests des tailles paires, impaires, singleton et des branches pondérées ; validation exhaustive sur de petits pools par énumération pondérée si possible.
- [x] Fisher-Yates : vérification sur petits pools des permutations/échantillons possibles et des index autorisés.
- [x] Monte Carlo : vérifier que le choix de grille est indépendant des fréquences et que les histogrammes somment à 5 × simulations et 2 × simulations.
- [x] Vérifier le seuil de Quickselect, le croisement et la mutation, ainsi que les remplacements et l’immutabilité des états du réservoir.
- [x] Pour chaque méthode, exécuter par exemple 10 000 grilles avec RNG injecté pour vérifier les bornes, doublons et fréquences marginales. Une fréquence moyenne attendue est 10 % par numéro et 1/6 par étoile. Les tests statistiques restent diagnostiques, non une preuve d’uniformité ; éviter des seuils CI instables.
- [x] Tester le lecteur avec faux timers : annulation, skip, double clic, démontage, changement rapide de méthode et Strict Mode.

### Comparaison historique et repères théoriques

- [x] Après lecture complète ou « Passer », le volet s’ouvre au clavier et présente la même analyse pour une même grille. Une nouvelle génération efface la comparaison précédente.
- [x] Sur une petite archive de test, vérifier les 13 rangs, un tirage hors rang, les ex æquo et l’absence de gain. Permuter l’ordre des numéros ou des étoiles conserve les résultats.
- [x] Ajouter un tirage à l’archive de test et vérifier que le libellé, la période, les compteurs et les fréquences s’actualisent. La probabilité théorique de la grille complète reste identique.
- [x] Vérifier la position du repère Monte Carlo à mi-parcours puis au dernier lot, pour les numéros et les étoiles. La grille révélée est celle prévue par la trace.

### Qualité

- [x] Aucune erreur TypeScript, lint ou console ; build valide.
- [x] Animations fluides sur un ordinateur standard et utilisables sur mobile ; aucune chute de fluidité notable lors de la simulation par lots.
- [x] Durée de référence d’environ 4,5 s à ×1 et vérification de la durée des quatre vitesses.
- [x] Mode mouvement réduit fonctionnel et navigation clavier complète.
- [x] Aucun texte ne présente une méthode comme plus susceptible de produire des numéros gagnants.

## 13. Références

- [Règlement EuroMillions FDJ — tableau des 13 rangs et probabilités](https://cdn-media.fdj.fr/static/contrib/files/pdf/2025-03-reglement-euromillions.pdf)
- Inspiration : https://algorithm-visualizer.org/
- Motion pour React : https://motion.dev/docs/react
- VisuAlgo : https://visualgo.net/en
- Web Crypto getRandomValues : https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues

## 14. Livraison

La page d’accueil intègre les huit visualisations, le menu déroulant, les commandes de vitesse et le panneau de résultats. Le moteur de sélection est indépendant du rendu.

La dernière validation a couvert les 20 tests automatisés, le lint et le build de production (`npm test`, `npm run lint`, `npm run build`). Les vérifications dans le navigateur ont porté sur le menu au clavier, le changement de vitesse en cours de lecture et la disposition à six largeurs de 320 à 1 920 px.

La validation de P11 et P12 a couvert 23 tests automatisés, le lint et le build de production. Dans Edge, le volet a été testé au clavier après une lecture normale et après « Passer ». Le repère Monte Carlo et l’affichage à 320 px ont aussi été vérifiés.
