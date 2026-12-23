import { BENCH_Y, SHELF_Y } from "./materials";

export type Kind =
  | "deskL"
  | "deskGaming"
  | "deskStraight"
  | "chair"
  | "microscope"
  | "solder"
  | "hotair"
  | "scope"
  | "psu"
  | "meter"
  | "drawers"
  | "fume"
  | "lamp"
  | "pegTools"
  | "helping"
  | "breadboard"
  | "monitor"
  | "pc"
  | "keyboard"
  | "bins"
  | "spool"
  | "powerstrip"
  | "glasses"
  | "shelf"
  | "extinguisher"
  | "logic"
  | "flux"
  | "pump"
  | "wick"
  | "ipa"
  | "pcb";

export type Hand = "right" | "left";

export type Item = {
  id: string;
  kind: Kind;
  position: [number, number, number];
  rotationY: number;
};

export type CatalogEntry = {
  kind: Kind;
  label: string;
  group: string;
  blurb: string;
  tip: string;
  spawnY: number;
};

export const CATALOG: CatalogEntry[] = [
  {
    kind: "deskL",
    label: "Établi en L",
    group: "Tables",
    blurb: "Retour à droite, tapis ESD, étagère d’instruments.",
    tip: "Le L garde le fer, le microscope et les tiroirs dans un même arc de bras.",
    spawnY: 0,
  },
  {
    kind: "deskGaming",
    label: "Bureau gaming",
    group: "Tables",
    blurb: "Grand plateau noir, passe-câble, bandeau lumineux.",
    tip: "À séparer de la soudure : écran, clavier et tour ne supportent pas les fumées.",
    spawnY: 0,
  },
  {
    kind: "deskStraight",
    label: "Établi droit",
    group: "Tables",
    blurb: "160 × 75 cm, cadre acier, tapis antistatique.",
    tip: "Bon début si la pièce est étroite. Hauteur ~78 cm, coudes proches de 90°.",
    spawnY: 0,
  },
  {
    kind: "chair",
    label: "Chaise de labo",
    group: "Tables",
    blurb: "Assise à roulettes, dossier, accoudoirs.",
    tip: "Le centre de l’agencement. Les anneaux au sol montrent la portée des bras.",
    spawnY: 0,
  },
  {
    kind: "microscope",
    label: "Microscope trinoculaire",
    group: "Optique",
    blurb: "Deux oculaires + tube caméra, platine, objectifs.",
    tip: "Face au siège, pas sur le côté. Indispensable pour les CMS et l’inspection.",
    spawnY: BENCH_Y,
  },
  {
    kind: "lamp",
    label: "Lampe d’établi",
    group: "Optique",
    blurb: "Bras articulé, tête chaude.",
    tip: "Au-dessus de la zone précise, venant du côté opposé à la main qui soude.",
    spawnY: BENCH_Y,
  },
  {
    kind: "glasses",
    label: "Lunettes de protection",
    group: "Optique",
    blurb: "Monture fermée pour soudure et coupe.",
    tip: "Toujours à portée, jamais dans un tiroir fermé.",
    spawnY: BENCH_Y,
  },
  {
    kind: "solder",
    label: "Station de soudure",
    group: "Soudure",
    blurb: "Base, support, éponge, fer.",
    tip: "Côté main dominante, dans l’anneau vert. Le cordon part vers l’arrière.",
    spawnY: BENCH_Y,
  },
  {
    kind: "hotair",
    label: "Station air chaud",
    group: "Soudure",
    blurb: "Pour CMS, gaines et reprises.",
    tip: "À côté du fer, pas au milieu du tapis de travail.",
    spawnY: BENCH_Y,
  },
  {
    kind: "fume",
    label: "Extracteur de fumées",
    group: "Soudure",
    blurb: "Buse articulée près de la panne.",
    tip: "La buse doit pouvoir toucher le point de soudure sans croiser le fer.",
    spawnY: BENCH_Y,
  },
  {
    kind: "spool",
    label: "Bobine d’étain",
    group: "Soudure",
    blurb: "Fil sur support.",
    tip: "Devant la main libre, pas derrière le fer.",
    spawnY: BENCH_Y,
  },
  {
    kind: "helping",
    label: "Troisième main",
    group: "Soudure",
    blurb: "Deux pinces et une loupe.",
    tip: "Au centre du tapis, là où la carte est réellement soudée.",
    spawnY: BENCH_Y,
  },
  {
    kind: "breadboard",
    label: "Plaque d’essai",
    group: "Soudure",
    blurb: "Breadboard pour prototyper sans souder.",
    tip: "Zone avant du tapis, dégagée des appareils lourds.",
    spawnY: BENCH_Y,
  },
  {
    kind: "scope",
    label: "Oscilloscope",
    group: "Mesure",
    blurb: "Écran, boutons, trace.",
    tip: "Sur l’étagère, à hauteur des yeux. Il ne doit pas manger le plan de travail.",
    spawnY: SHELF_Y,
  },
  {
    kind: "psu",
    label: "Alimentation de labo",
    group: "Mesure",
    blurb: "Deux afficheurs, bornes rouge et noire.",
    tip: "À côté du scope. Les cordons descendent derrière l’établi.",
    spawnY: SHELF_Y,
  },
  {
    kind: "meter",
    label: "Multimètre",
    group: "Mesure",
    blurb: "Le premier appareil utile, avant le scope.",
    tip: "À un bras, debout ou sur un petit support, pas couché au fond.",
    spawnY: BENCH_Y,
  },
  {
    kind: "drawers",
    label: "Tiroirs de composants",
    group: "Rangement",
    blurb: "Résistances, condos, CI, connecteurs.",
    tip: "Sur le côté de la main libre, entre 40 cm et 1,2 m. Jamais dans le dos.",
    spawnY: 0,
  },
  {
    kind: "bins",
    label: "Bacs à pièces",
    group: "Rangement",
    blurb: "Petits bacs ouverts pour la série en cours.",
    tip: "Sur le retour du L : visibles, pas un tiroir de plus à ouvrir.",
    spawnY: BENCH_Y,
  },
  {
    kind: "pegTools",
    label: "Panneau d’outils",
    group: "Rangement",
    blurb: "Pinces, pince coupante, tournevis.",
    tip: "Au mur, dans le demi-cercle du bras. Les outils quotidiens restent visibles.",
    spawnY: 0,
  },
  {
    kind: "shelf",
    label: "Étagère",
    group: "Rangement",
    blurb: "Quatre niveaux pour boîtes et dossiers.",
    tip: "Réserve, pas le poste. Ce qu’on touche toutes les cinq minutes n’y va pas.",
    spawnY: 0,
  },
  {
    kind: "monitor",
    label: "Écran",
    group: "Informatique",
    blurb: "Pour fiches techniques et schéma.",
    tip: "Sur le bureau gaming ou en bout d’établi, hors des fumées.",
    spawnY: BENCH_Y,
  },
  {
    kind: "keyboard",
    label: "Clavier",
    group: "Informatique",
    blurb: "Clavier bas, devant l’écran.",
    tip: "Ne le laissez pas sur le tapis ESD pendant la soudure.",
    spawnY: BENCH_Y,
  },
  {
    kind: "pc",
    label: "Tour PC",
    group: "Informatique",
    blurb: "Au sol, à côté du bureau.",
    tip: "Côté libre du bureau, prise d’air non collée au mur.",
    spawnY: 0,
  },
  {
    kind: "powerstrip",
    label: "Multiprise",
    group: "Sécurité",
    blurb: "Barre fixée à l’arrière du plan.",
    tip: "Derrière l’établi, pas en travers des genoux. Idéalement avec différentiel.",
    spawnY: BENCH_Y,
  },
  {
    kind: "extinguisher",
    label: "Extincteur",
    group: "Sécurité",
    blurb: "À portée depuis le siège, pas derrière une porte.",
    tip: "Le fer chauffé et l’étain sont le risque n°1 d’un petit atelier.",
    spawnY: 0,
  },
  {
    kind: "logic",
    label: "Analyseur logique",
    group: "Mesure",
    blurb: "Boîtier USB, nappe de sondes, capture numérique.",
    tip: "À côté du scope, sondes déjà branchées sur la carte en cours.",
    spawnY: BENCH_Y,
  },
  {
    kind: "flux",
    label: "Seringue de flux",
    group: "Soudure",
    blurb: "Flux no-clean, aiguille fine.",
    tip: "Devant la main libre, à côté de la tresse et de la pompe.",
    spawnY: BENCH_Y,
  },
  {
    kind: "pump",
    label: "Pompe à dessouder",
    group: "Soudure",
    blurb: "Pompe manuelle pour traversants.",
    tip: "Près du fer, jamais dans le tiroir pendant une reprise.",
    spawnY: BENCH_Y,
  },
  {
    kind: "wick",
    label: "Tresse à dessouder",
    group: "Soudure",
    blurb: "Bobine de tresse cuivre.",
    tip: "Avec le flux : la tresse seule étale l’étain au lieu de l’aspirer.",
    spawnY: BENCH_Y,
  },
  {
    kind: "ipa",
    label: "Flacon d’alcool",
    group: "Soudure",
    blurb: "Distributeur IPA pour nettoyer le flux.",
    tip: "Loin de la panne chaude, bouchon fermé entre deux cartes.",
    spawnY: BENCH_Y,
  },
  {
    kind: "pcb",
    label: "Carte en réparation",
    group: "Soudure",
    blurb: "PCB CMS et traversants, posé sur le tapis ESD.",
    tip: "Au centre du tapis, sous la troisième main et le microscope.",
    spawnY: BENCH_Y,
  },
];

export const GROUPS = [
  "Tables",
  "Optique",
  "Soudure",
  "Mesure",
  "Rangement",
  "Informatique",
  "Sécurité",
] as const;

const byKind = Object.fromEntries(CATALOG.map((c) => [c.kind, c])) as Record<Kind, CatalogEntry>;

export function entry(kind: Kind) {
  return byKind[kind];
}

function item(kind: Kind, position: [number, number, number], rotationY = 0): Item {
  return { id: `${kind}-base`, kind, position, rotationY };
}

export function presetIdeal(): Item[] {
  return [
    // Établi contre le mur nord
    item("deskL", [-0.55, 0, -2.74]),
    item("chair", [-0.85, 0, -1.72]),
    item("lamp", [-1.33, BENCH_Y, -2.66], 0.35),
    item("microscope", [-1.08, BENCH_Y, -2.58], 0.1),
    item("pcb", [-0.82, BENCH_Y, -2.48], 0.12),
    item("helping", [-0.68, BENCH_Y, -2.7]),
    item("meter", [-0.6, BENCH_Y, -2.52], -0.2),
    item("solder", [-0.31, BENCH_Y, -2.53], -0.3),
    item("fume", [-0.02, BENCH_Y, -2.72], -0.7),
    item("hotair", [0.19, BENCH_Y, -2.45], -0.5),
    item("wick", [-0.47, BENCH_Y, -2.72], 0.4),
    item("flux", [-0.42, BENCH_Y, -2.83]),
    item("powerstrip", [-0.95, BENCH_Y, -2.99]),
    item("scope", [-1.02, SHELF_Y, -2.99]),
    item("psu", [-0.55, SHELF_Y, -2.97]),
    item("bins", [0.06, SHELF_Y, -2.97]),
    // Retour : prototypage et consommables
    item("spool", [-0.17, BENCH_Y, -2.15], -0.9),
    item("pump", [0.02, BENCH_Y, -2.12], 0.5),
    item("ipa", [0.24, BENCH_Y, -2.12], 0.4),
    item("breadboard", [0.0, BENCH_Y, -1.72], -1.35),
    item("glasses", [-0.02, BENCH_Y, -1.46], -1.1),
    item("logic", [0.2, BENCH_Y, -1.6], -0.9),
    // Rangements
    item("pegTools", [-0.45, 0.5, -3.09]),
    item("drawers", [-1.86, 0, -2.88]),
    item("shelf", [2.62, 0, -2.9]),
    // Poste informatique contre le mur est
    item("deskGaming", [3.7, 0, -0.75], -Math.PI / 2),
    item("monitor", [3.85, BENCH_Y, -0.75], -Math.PI / 2),
    item("keyboard", [3.52, BENCH_Y, -0.72], -Math.PI / 2),
    item("pc", [3.78, 0, 0.35], -Math.PI / 2),
    item("chair", [2.85, 0, -0.75], -Math.PI / 2 - 0.25),
    item("extinguisher", [3.95, 0, 0.95], -Math.PI / 2),
  ].map((it, i) => ({ ...it, id: `${it.kind}-${i}` }));
}

export function presetBeginner(): Item[] {
  return [
    item("deskStraight", [-0.45, 0, -2.72]),
    item("chair", [-0.45, 0, -1.68]),
    item("solder", [-0.02, BENCH_Y, -2.55], -0.2),
    item("fume", [0.2, BENCH_Y, -2.8], -0.4),
    item("meter", [-0.78, BENCH_Y, -2.55], 0.2),
    item("lamp", [-1.1, BENCH_Y, -2.62], 0.5),
    item("breadboard", [-0.45, BENCH_Y, -2.5]),
    item("glasses", [-0.62, BENCH_Y, -2.75], 0.3),
    item("spool", [0.24, BENCH_Y, -2.45], -0.3),
    item("drawers", [-1.6, 0, -2.88]),
    item("pegTools", [-0.45, 0.5, -3.09]),
    item("powerstrip", [-0.55, BENCH_Y, -2.98]),
    item("extinguisher", [3.95, 0, 0.95], -Math.PI / 2),
  ].map((it, i) => ({ ...it, id: `${it.kind}-b${i}` }));
}

function fwd(yaw: number) {
  return { x: -Math.sin(yaw), z: -Math.cos(yaw) };
}

function rgt(yaw: number) {
  return { x: Math.cos(yaw), z: -Math.sin(yaw) };
}

function dist(a: [number, number, number], b: { x: number; z: number }) {
  return Math.hypot(a[0] - b.x, a[2] - b.z);
}

export type ScoreNote = { ok: boolean; text: string };

export function layoutScore(items: Item[], hand: Hand): { value: number; notes: ScoreNote[] } {
  const notes: ScoreNote[] = [];
  let value = 0;
  const chair = items.find((i) => i.kind === "chair");
  const find = (kind: Kind) => items.find((i) => i.kind === kind);

  if (!chair) {
    notes.push({
      ok: false,
      text: "Ajoutez une chaise : sans elle, la portée des bras n’a pas de centre.",
    });
    return { value: 8, notes };
  }

  value += 10;
  notes.push({ ok: true, text: "Une chaise fixe le centre de travail." });
  const f = fwd(chair.rotationY);
  const hands = { x: chair.position[0] + f.x * 0.4, z: chair.position[2] + f.z * 0.4 };
  const right = rgt(chair.rotationY);
  const sign = hand === "right" ? 1 : -1;

  const micro = find("microscope");
  if (!micro) {
    notes.push({
      ok: false,
      text: "Microscope trinoculaire absent — utile dès les composants CMS.",
    });
  } else {
    const d = dist(micro.position, hands);
    const ok = d < 0.62 && micro.position[1] > 0.6 && micro.position[1] < 1.05;
    if (ok) value += 15;
    notes.push({
      ok,
      text: ok
        ? "Le microscope est face aux mains, sur le plan de travail."
        : "Rapprochez le microscope du siège (anneau vert) et posez-le sur l’établi.",
    });
  }

  const solder = find("solder");
  if (!solder) {
    notes.push({
      ok: false,
      text: "Pas de station de soudure — c’est l’outil central d’un atelier débutant.",
    });
  } else {
    const dx = solder.position[0] - hands.x;
    const dz = solder.position[2] - hands.z;
    const side = (dx * right.x + dz * right.z) * sign;
    const d = dist(solder.position, hands);
    const ok = side > 0.02 && d < 0.7 && solder.position[1] > 0.6;
    if (ok) value += 15;
    notes.push({
      ok,
      text: ok
        ? "Le fer est du bon côté, à portée d’avant-bras."
        : `Placez le fer du côté ${hand === "right" ? "droit" : "gauche"}, dans l’anneau vert.`,
    });
  }

  const fume = find("fume");
  if (!fume || !solder) {
    notes.push({ ok: false, text: "Extracteur de fumées manquant, ou trop loin du fer." });
  } else {
    const d = Math.hypot(
      fume.position[0] - solder.position[0],
      fume.position[2] - solder.position[2],
    );
    const ok = d < 0.45;
    if (ok) value += 10;
    notes.push({
      ok,
      text: ok
        ? "L’extracteur est collé au poste de soudure."
        : "Collez la buse d’extraction à moins de 40 cm du fer.",
    });
  }

  const meter = find("meter");
  if (!meter) {
    notes.push({ ok: false, text: "Le multimètre est le premier appareil de mesure à avoir." });
  } else {
    const ok = dist(meter.position, hands) < 0.8;
    if (ok) value += 10;
    notes.push({
      ok,
      text: ok
        ? "Multimètre à portée de main."
        : "Ramenez le multimètre dans la zone du bras tendu.",
    });
  }

  const lamp = find("lamp");
  const work = micro?.position ?? solder?.position;
  if (!lamp || !work) {
    notes.push({ ok: false, text: "Ajoutez une lampe articulée au-dessus de la zone précise." });
  } else {
    const d = Math.hypot(lamp.position[0] - work[0], lamp.position[2] - work[2]);
    const ok = d < 0.7;
    if (ok) value += 10;
    notes.push({
      ok,
      text: ok
        ? "La lampe éclaire la zone fine."
        : "Déplacez la lampe au-dessus du microscope ou du fer.",
    });
  }

  const heavy = [find("scope"), find("psu")].filter(Boolean) as Item[];
  if (heavy.length === 0) {
    notes.push({
      ok: false,
      text: "Scope et alimentation de labo manquent — utiles, mais sur une étagère, pas au centre du tapis.",
    });
  } else {
    const ok = heavy.every((h) => h.position[1] >= 1.05 || dist(h.position, hands) > 0.55);
    if (ok) value += 10;
    notes.push({
      ok,
      text: ok
        ? "Les appareils lourds ne bloquent pas les mains."
        : "Montez le scope et l’alimentation sur l’étagère (au-dessus de 1 m).",
    });
  }

  const drawers = find("drawers");
  if (!drawers) {
    notes.push({ ok: false, text: "Sans tiroirs de composants, l’établi se couvre de sachets." });
  } else {
    const d = dist(drawers.position, hands);
    const ok = d > 0.35 && d < 1.35;
    if (ok) value += 10;
    notes.push({
      ok,
      text: ok
        ? "Les tiroirs sont sur le côté, accessibles."
        : "Placez les tiroirs sur le côté, entre 40 cm et 1,2 m.",
    });
  }

  const gaming = find("deskGaming");
  if (!gaming) {
    notes.push({
      ok: false,
      text: "Pas de zone informatique. Un bureau séparé protège l’écran des fumées.",
    });
  } else if (!solder) {
    value += 5;
    notes.push({
      ok: true,
      text: "Le bureau gaming est là. Ajoutez le fer pour juger l’écart des zones.",
    });
  } else {
    const d = Math.hypot(
      gaming.position[0] - solder.position[0],
      gaming.position[2] - solder.position[2],
    );
    const ok = d > 1.35;
    if (ok) value += 10;
    notes.push({
      ok,
      text: ok
        ? "Zone chaude (soudure) et zone PC sont séparées."
        : "Éloignez le bureau gaming du fer d’au moins 1,4 m.",
    });
  }

  return { value: Math.max(0, Math.min(100, value)), notes };
}
