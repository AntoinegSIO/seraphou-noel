# Seraphou en mission Noël

Jeu 3D mobile (Three.js r128) : un monde ouvert dans Amsterdam enneigé, quatre épreuves et quatre cadeaux à gagner.

- `index.html` : le jeu complet, un seul fichier autonome. Il suffit de l'ouvrir dans un navigateur, sur téléphone de préférence.
- `src/` : le code, dans l'ordre des fichiers (`01_core.js` à `08_story.js`).
- `template.html` : la page, le style et l'interface.
- `build.py` : assemble `template.html`, Three.js et `src/*.js` en `index.html` (`python3 build.py`).
- `tests/` : scripts Playwright (parcours complet, collisions, jeu 3).

Dépôt privé : les cadeaux ne doivent apparaître nulle part dans le jeu avant la remise en main propre.
