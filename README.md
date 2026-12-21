# Seraphou en mission Noël

Jeu 3D mobile (Three.js r128) : un monde ouvert dans Amsterdam enneigé, quatre mini-jeux et quatre cadeaux à gagner :

  1. **Le mémoire de Noël** : jeu de paires de cartes, chrono et compteur d'essais ;
  2. **Puissance 4 contre Moon** : vrai Puissance 4 contre Moon (IA facile à intermédiaire, un seul niveau, elle se laisse battre dès la 2e ou 3e manche) ;
  3. **La maison mystérieuse** : retrouver un minuscule bout de papier cadeau, sans aucun indice visuel ;
  4. **Le défi des gourmands** : attraper les accessoires de supporters vert et blanc, éviter les pièges.

- `index.html` : le jeu complet, un seul fichier autonome. Il suffit de l'ouvrir dans un navigateur, sur téléphone de préférence.
- `src/` : le code, dans l'ordre des fichiers (`01_core.js` à `08_story.js`).
- `template.html` : la page, le style et l'interface.
- `build.py` : assemble `template.html`, Three.js et `src/*.js` en `index.html` (`python3 build.py`).
- `tests/` : scripts Playwright (parcours complet, collisions, chaque mini-jeu, défaite et réessai).

Dépôt privé : les cadeaux ne doivent apparaître nulle part dans le jeu avant la remise en main propre.
