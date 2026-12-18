# Fée Belette · Sable sonore

**Ouvrir `index.html`** dans un navigateur récent pour lancer le lecteur de la branche `sable-sonore-v2`. Ce fichier autonome contient les polices, les icônes, les animations, le moteur audio et les cinq micro-séances. Seule la consultation des études externes requiert une connexion.

Le lien `index.html#seances` ouvre directement la collection. Le son démarre sur une action de l’utilisateur. Dès la lecture, le médaillon s’agrandit et une vague de particules lumineuses parcourt les quatre bords de l’écran. Les commandes s’atténuent après quelques secondes. Un toucher les réaffiche. La croix ramène aux réglages en conservant le son. **Lueur** rouvre la vue immersive. Son animation tient compte de la préférence de réduction des mouvements. L’aide permet de revoir l’introduction et, sur les appareils compatibles, d’activer les vibrations facultatives. L’application web ne demande ni caméra ni microphone.

## Deux versions reproductibles

| Version | Commande depuis la racine | Résultat |
| --- | --- | --- |
| Version initiale nº 3 | `python3 sable-sonore/build.py` | `sable-sonore/dist/index.html` |
| [Lecteur immersif](https://fee-belette-sable-sonore.fairy-frog-8671.chatgpt.site/#seances) | `python3 sable-sonore/build_v2.py` | `index.html` et la version nº 3 dans `sable-sonore/dist/` |

Python 3.9 ou plus récent suffit à reconstruire les deux versions. Aucun paquet à installer. Le HTML de la racine est généré. Modifier les sources, puis le reconstruire avant de valider les changements. Le dossier `dist/` est ignoré par Git et fourni dans le ZIP d’export.

Les sources de la version publique nº 3 proviennent de la révision `011cd06724606689251ef2434a8906971a724c17` du 18 décembre 2026. Ses fichiers d’origine se trouvent dans `sable-sonore/src/`, avec le [constructeur original](sable-sonore/build.py), ses tests et sa [documentation](sable-sonore/README.md). L’empreinte SHA-256 du HTML nº 3 reconstruit est `30ef18643c45f12d14d0d00fdf71fff474a3996602ae26815715a7f1db81f8e8`.

## Carte des fichiers

Chemins relatifs à `sable-sonore/`.

| Fonction | Fichiers |
| --- | --- |
| Interface, dessins SVG et couleurs | `src/layout.html`, `src/moments.html`, `src/style.css` |
| Polices locales avec licences | `src/cormorant.woff`, `src/dm.woff`, `src/*-LICENSE.txt` |
| Mandalas, sable, ondes et transitions sur Canvas | `src/sand.js` |
| Dessins de référence de Sa, Djed et Râ | `references/108.png`, `references/190.png`, `references/198.png` |
| Lecture Web Audio, fréquences et respiration | `src/engine.js`, `src/synthesis.js` |
| Micro-séances, variantes et fiches des études | `src/sessions.js`, `src/library.js` |
| Lecteur, partitions, Lueur et export hors ligne | `src/app.js` |
| Mon harmonie et bilans locaux | `src/harmony.js`, `src/moments.js` |
| Pourtour lumineux, particules, traînées et halos | `edge.mjs` |
| Intégration de la branche | `build_v2.py`, `v2.mjs`, `v2.css` |

Les fréquences libres sont 108, 190 et 198 Hz, avec un duo stéréo 190/198 Hz. **Bol de brume**, **L’abeille**, **Onde rose** et **Piano des marées** durent cinq minutes par défaut. **Source de Rotas** en dure quatre. Les cinq séances offrent dix configurations au total. Les sons sont synthétisés localement. Les PNG illustrent les formes initiales. Le lecteur les redessine par calcul.

Les sept modules de la branche antérieure `8b20f0e` sont conservés. Le lecteur intègre `intro.mjs`, `waves.mjs`, `particles.mjs` et `haptics.mjs`. Une seule horloge audio commande le déroulement, y compris les pauses, les reprises et les variantes. Les modules autonomes `audio.mjs`, `resonance.mjs` et `session.mjs` restent utilisables séparément pour les expériences de développement.

## Vérifier

Avec Python 3 et Node.js 20 ou plus récent, lancer depuis la racine du projet web

```sh
python3 sable-sonore/build_v2.py --check
node sable-sonore/tests/integration.mjs
(cd sable-sonore && node tests/sounds.cjs && node tests/harmony.cjs)
```

Le test audio complémentaire pour navigateur est décrit dans [la documentation d’origine](sable-sonore/README.md). Lancer les commandes de cette documentation depuis `sable-sonore/`.

## Périmètre

Les repères d’harmonie et partitions restent dans le stockage local du navigateur pour chaque origine. Ils ne sont jamais intégrés à l’export. L’expérience est artistique et ne constitue pas un traitement.

Dans le dépôt complet, les anciens fichiers Expo à la racine sont conservés. Leur inventaire historique figure dans `RECOVERY.md`. La reconstruction de l’application native reste distincte de cette version web autonome.
