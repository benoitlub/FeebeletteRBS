# Fée Belette · Sable sonore

Cette version web autonome fonctionne sans dépendance distante. Les trois dessins s’inspirent des photographies de John Stuart Reid. Le duo propose une composition libre. Les particules suivent des courbes et le guide respiratoire. Elles ne mesurent aucun signal corporel.

## Construction

Depuis la racine, lancer `python3 build.py`. Le fichier `dist/index.html` contient le lecteur, les styles, les icônes et les deux polices locales avec leurs licences. Il peut aussi être ouvert seul dans un navigateur moderne.

## Vérification

Pour tester le rendu audio, lancer `python3 tests/check.py` après la construction et ouvrir la page temporaire `qa.html` sur le serveur de développement. Les canaux sont rendus par OfflineAudioContext puis les fréquences sont contrôlées indépendamment. Retirer cette page de test après la vérification.

Les partitions sont enregistrées dans le stockage local du navigateur. Les données restent propres à chaque origine. La copie hors ligne contient le lecteur vierge.

## Mon harmonie

Les deux notes d’énergie et de tension sont subjectives. Le suivi commence seulement après une préparation dans « Mon harmonie ». Une écoute libre, une interruption ou un bilan ignoré ne créent aucun relevé. La carte place les états déclarés harmonieux sur une grille 5 × 5. Chaque état possède ses voisins à une case horizontale ou verticale de distance. Cette représentation peut conserver plusieurs zones disjointes.

Les 60 derniers relevés sont conservés dans le navigateur sous la clé feebelette.harmonie.v1. Les partitions ont une clé indépendante. Les calculs utilisent seulement les 90 derniers jours. Pour une séance au son, au rythme et à la durée reproductibles, un retour identique en contexte pèse deux fois plus qu’un retour voisin. Le poids décroît de moitié en 30 jours. Les réponses valent 1 pour « En harmonie », 0,65 pour « Plus proche », 0 pour « Comme avant » et −1,35 pour « Plus loin ». Le classement divise la somme pondérée par le poids cumulé augmenté de 0,8 pour tempérer les résultats isolés. Ce sont des choix de conception. Les réglages sans retour positif, à somme non positive ou dont le dernier retour est négatif ne sont pas recommandés. Le volume actuel est toujours conservé. Un essai exploratoire est distingué d'une suggestion apprise.

Pour vérifier les cas de référence, lancer `node tests/harmony.cjs`. Aucun bilan de démonstration n’est chargé chez le visiteur.
