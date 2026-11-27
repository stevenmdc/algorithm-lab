import { divideConquer } from "./divide-conquer.ts";
import {
  genetic,
  particleSwarm,
  quickselect,
  randomWalk,
  reservoir,
} from "./extensions.ts";
import { fisherYates } from "./fisher-yates.ts";
import { monteCarlo } from "./monte-carlo.ts";
import type { AlgorithmDefinition } from "./types.ts";

export const methods = [
  {
    id: "divide-conquer",
    label: "Divide & Conquer",
    description: "Le pool se divise en deux jusqu’à isoler un seul numéro.",
    run: divideConquer,
  },
  {
    id: "fisher-yates",
    label: "Fisher–Yates",
    description:
      "Chaque échange place un candidat tiré au hasard en tête du pool disponible.",
    run: fisherYates,
  },
  {
    id: "monte-carlo",
    label: "Monte Carlo",
    description:
      "Une grille est tirée au hasard parmi 512 simulations indépendantes.",
    run: monteCarlo,
  },
  {
    id: "particle-swarm",
    label: "Particle Swarm",
    description:
      "Les particules convergent vers des cibles tirées uniformément.",
    run: particleSwarm,
  },
  {
    id: "random-walk",
    label: "Random Walk",
    description:
      "Le parcours part d’un nœud uniforme et avance au hasard sur un réseau circulaire.",
    run: randomWalk,
  },
  {
    id: "genetic",
    label: "Genetic Algorithm",
    description:
      "Deux parents aléatoires se croisent, puis un numéro de l’enfant mute.",
    run: genetic,
  },
  {
    id: "reservoir",
    label: "Reservoir Sampling",
    description:
      "Au fil des arrivées, les candidats peuvent remplacer un numéro du réservoir.",
    run: reservoir,
  },
  {
    id: "quickselect",
    label: "Randomized Quickselect",
    description:
      "Des pivots aléatoires isolent les candidats aux plus petites priorités aléatoires.",
    run: quickselect,
  },
] as const satisfies readonly AlgorithmDefinition[];
