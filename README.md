# Atelier Élec

Lien direct, comme le portfolio : [https://vals34.github.io/atelier-elec/](https://vals34.github.io/atelier-elec/)

Rien à installer. On ouvre le lien, on réagence, on marche. Le plan reste dans le navigateur (pas de compte). **Exporter** / **Importer** sert à passer un agencement à quelqu’un d’autre.

## Se déplacer

1. **Agencer** : tourner la vue à la souris, survoler un objet pour son nom, cliquer pour le déplacer ou le tourner. Le catalogue (plans, objets, main dominante) s’ouvre avec le bouton du même nom.
2. **Regarder** : la caméra tourne lentement autour du poste. Un clic ouvre la fiche.
3. **Visiter** : cliquer dans la vue pour incarner le personnage. **ZQSD** ou les flèches pour marcher. Sur mobile, le joystick en bas à droite. La souris tourne le regard. **Échap** rend le curseur. Un clic au centre de la visée ouvre la fiche de l’objet.

**Détail élevé / fluide** règle l’éclairage, les ombres et l’occlusion. Le choix est mémorisé à part du plan.

En **Visiter**, le personnage est un humanoïde riggé (idle / marche). Les collisions de la pièce et du mobilier passent par Rapier. En **Agencer**, poser un objet le recale au sol, sur l’établi ou sur l’étagère.

## Publier

GitHub Pages : `npm run build:pages`. La base reste `/atelier-elec/`, la sortie `dist-pages/`. `npm run build` construit l’application serveur (aperçu local), sans base de données.

## Plans

- **Idéal** : poste droitier déjà noté.
- **Débutant** : le minimum utile.
- **Vide** : pièce seule.
- **Miroir** : inverse pour un gaucher.
