---
title: Blockchain Breathing, une œuvre générée par le pouls d'Ethereum
date: 2026-08-27
tags: dev, art, javascript, ethereum, art-generatif, canvas
excerpt: Comment j'ai construit une œuvre d'art qui respire au rythme de la blockchain Ethereum, étape par étape, des données brutes jusqu'au moteur de génération, puis la v2.0 qui lit tout directement dans la blockchain.
---

# Blockchain Breathing, une œuvre générée par le pouls d'Ethereum

L'idée est simple à raconter : une œuvre d'art qui se dessine toute seule, dont la forme, la couleur et l'énergie sont dictées en temps réel par l'activité de la blockchain Ethereum. Pas un NFT, pas un smart contract. Juste un canvas qui écoute le réseau et respire avec lui.

Voici comment je l'ai construit, étape par étape, et tout ce que ça m'a appris en chemin.

> **Mise à jour de décembre 2026 :** le site passe en v2.0. C'est une refonte complète : les epochs suivent enfin la vraie horloge d'Ethereum, tout le monde voit la même toile au même moment, et le prix est lu directement dans la blockchain. Les étapes ci-dessous racontent la construction de la v1. Tout ce qui a changé est expliqué dans la dernière partie, « La v2.0 : tout reconstruire sur la vraie horloge ».

## Le concept : la blockchain comme horloge

Ethereum fonctionne en Proof of Stake. Toutes les 12 secondes, un validateur est chargé de produire un bloc. C'est le battement de cœur du système. Parfois, il rate son tour et le slot reste vide.

J'ai calé toute l'œuvre sur cette horloge :

- **Le slot** (12 s) : chaque nouveau bloc ajoute une étape au dessin.
- **L'epoch** (32 slots, 6 min 24) : une œuvre complète. À la fin, la toile reste affichée quelques secondes, rejoint la galerie, puis une nouvelle commence.

Depuis la v2.0, quatre données pilotent l'esthétique :

- **Le prix de l'ETH** choisit la couleur de chaque trait : bleu froid quand il est au plus bas de l'epoch, ambre chaud quand il est au plus haut.
- **Le nombre de transactions** du bloc règle l'énergie du trait.
- **Le remplissage du bloc** fait respirer la forme : elle gonfle quand les blocs sont pleins et se resserre quand ils sont presque vides.
- **Un slot manqué** laisse un trait en pointillé à la place du bloc absent.

## Étape 1 : récupérer les données, sans clé API

Le site devait être 100 % statique, hébergé gratuitement sur GitHub Pages, sans backend et sans clé. Deux sources gratuites suffisent :

- Un **RPC Ethereum public** (`ethereum.publicnode.com`) pour le dernier bloc : timestamp et transactions.
- **CoinGecko** pour le prix de l'ETH.

Le calcul du tempo se fait à partir du timestamp du bloc :

```javascript
const slotIndex = Math.floor(ts / 12) % 32;
const epochId = Math.floor(ts / 384);
```

Une requête toutes les 8 secondes. Léger, fiable, gratuit.

Du moins, c'est ce que je croyais. Cette formule d'epoch était décalée de 215 secondes, et CoinGecko a fini par me bloquer. Je raconte tout ça dans la partie v2.0.

## Étape 2 : la leçon du payload (le premier bug)

Première version : je demandais le bloc avec le paramètre `true` dans `eth_getBlockByNumber`. Résultat : le navigateur téléchargeait plusieurs **mégabytes** par bloc, car chaque transaction était renvoyée en entier. Sur une connexion lente, la page restait figée, rien ne se dessinait.

Le correctif tient en un mot : `false`. On ne récupère plus que les hashes des transactions. Le comptage est identique, le payload passe de plusieurs Mo à quelques Ko. Leçon retenue : avant d'envoyer une requête, regarde ce que le serveur va te renvoyer.

## Étape 3 : le premier moteur, des courbes calligraphiques

Au début, chaque slot dessinait une courbe, façon pinceau japonais. Un trait par bloc, qui s'accumulait sur la toile. Ça marchait, c'était joli, mais je sentais que le moteur avait un plafond.

## Étape 4 : l'inspiration UJI, puis un moteur original

J'adore [UJI](https://github.com/doersino/uji), le générateur d'art de Noah Doersing. C'est une machine à dessiner incroyable : une forme de base dont chaque point se déforme au fil des itérations.

Première idée : copier son moteur. Deuxième réflexion : autant écrire le mien. J'ai gardé le principe (une forme qui évolue) mais avec mes propres mécaniques :

- **Formes** : cercle, étoile, spirale, nœud de lemniscate, polygone.
- **Déformations** : respiration (pulsation radiale), torsion, ondes, fusion, dérive, champs de bruit.

Chaque déformation est appliquée par petites étapes, et l'activité du réseau module son amplitude. Plus le bloc est chargé, plus la forme bouge.

## Étape 5 : une seule forme par epoch

Premier essai : une nouvelle forme aléatoire à chaque slot. Le résultat partait dans tous les sens. Le déclic : et si on gardait **une seule forme** pendant toute l'epoch, qui évolue au fil des blocs ?

Chaque slot applique deux à quatre petites étapes de déformation à la même forme. La toile finale montre la trajectoire complète : la forme qui respire, se tord, ondule pendant 6 minutes. C'est exactement le rendu que je cherchais.

Un autre bug m'est tombé dessus : la forme pouvait sortir de l'écran et on ne voyait plus qu'un bout. J'ai ajouté une normalisation : après chaque slot, la forme est recentrée et réduite si elle déborde. Elle vit toujours dans le cadre, quelle que soit la taille de l'écran.

Ce recentrage cachait un bug que je n'ai découvert qu'en v2.0 : il annulait aussi le déplacement des moteurs censés bouger, comme l'orbite ou l'étoile filante. Aujourd'hui, la forme est seulement réduite autour du centre, jamais recentrée.

## Étape 6 : dix moteurs, seedés par l'epoch

Ensuite, j'ai voulu la même magie que les presets d'UJI : une dizaine d'archétypes, chacun avec sa personnalité.

Le seed, c'est l'identifiant de l'epoch. À chaque epoch, le réseau tire un nombre, et ce nombre choisit le moteur parmi dix : orbite, respiration, étoile filante, vortex, nœud, cristal, tapis, galaxie, fleur, tempête.

Chaque moteur a sa forme, ses déformations, son énergie et son style de trait. On ne sait jamais sur lequel on va tomber. Le nom du moteur est affiché en bas de l'écran.

## La galerie : un replay déterministe

Dernier détail qui change tout : l'art est **déterministe**. Les mêmes données produisent exactement la même image. Du coup, pas besoin de stocker des captures : je sauvegarde juste les données brutes de chaque epoch dans le localStorage : 32 lignes avec le numéro du bloc, son nombre de transactions, son remplissage, le prix et un morceau de son hash. La galerie **rejoue** les toiles à l'identique. Un clic sur une vignette l'ouvre en grand, avec les chiffres de l'epoch et un bouton pour revoir le dessin se tracer.

## Après le lancement : la chasse aux bugs

Un site "qui marche", c'est souvent un site dont on n'a pas encore trouvé les bugs. Les miens ne se sont pas fait attendre.

### Le canvas qui débordait de l'écran

Premier test sur téléphone : la forme n'était plus centrée, je ne voyais qu'un bout du cercle coincé en bas à droite. Le rendu semblait "zoomé".

Le coupable, c'était le canvas sur écran retina. J'avais bien réglé la résolution interne (`canvas.width = W * devicePixelRatio`), mais pas sa taille CSS. Un canvas est un élément dit "remplacé" : sans `width` en CSS, il garde sa taille intrinsèque en pixels physiques et déborde du viewport. Deux lignes ont tout réglé : `canvas.style.width` et `canvas.style.height`.

### La galerie qui rejouait toujours la même chose

Dans le live, chaque epoch avait son archétype. Dans la galerie, toutes les toiles se ressemblaient. En creusant : je seedais le moteur avec l'identifiant de l'epoch, mais je n'archivais jamais cet identifiant. La galerie rejouait donc tout avec le seed zéro.

C'est la leçon la plus importante du projet : dans un système déterministe, le seed fait partie des données. L'oublier, c'est briser la fidélité du replay.

### Le trait qui se dessine en direct

Jusque-là, chaque trait apparaissait d'un coup. Pour la v1.1, je voulais le voir se tracer, comme un stylo qui suit le contour.

Le principe est simple : chaque trait connaît son instant de naissance, et le rendu ne dessine que la fraction du chemin correspondant au temps écoulé. Calé sur 11 secondes, le trait se termine juste avant que le prochain bloc arrive. En v2.0, il dure 9,5 secondes, moins le temps que le bloc a mis à arriver, pour finir à coup sûr avant le suivant. Le réseau dessine littéralement sous tes yeux.

### Une galerie toute verte

Après le tracé, un nouveau décalage : le live était coloré, la galerie toute verte. Le vert, c'est le milieu de ma palette. La galerie ajoutait une marge de 100 dollars autour du prix pour calculer les couleurs, ce qui écrasait la variation réelle (quelques dollars sur 6 minutes) et envoyait tout au milieu.

Le correctif : supprimer la marge et adopter le même mapping progressif que le live. Les deux sont désormais cohérents.

La v2.0 garde ce mapping progressif, avec un seul garde-fou : tant que le prix a bougé de moins de 0,05 % depuis le début de l'epoch, les couleurs restent proches du milieu de la palette. Sans ça, quelques centimes suffisaient à passer du bleu à l'ambre sur les premiers blocs.

### Des tags pour figer les versions

Dernier point, plus méthodologique : j'ai posé des tags Git (`v1.0.0`, `v1.1.0`) pour garder un instantané de chaque étape. C'est la bonne pratique pour revenir en arrière sans encombrer l'historique.

## La v2.0 : tout reconstruire sur la vraie horloge

Quatre mois après le lancement, j'ai repris le projet presque de zéro. Le concept n'a pas bougé : une toile par epoch, un trait par bloc, le prix pour la couleur, les transactions pour l'énergie, une galerie locale. Le code, lui, a presque entièrement changé.

### Mes epochs n'étaient pas des epochs

Premier choc en relisant l'étape 1 : `Math.floor(ts / 384)` suppose que la blockchain a démarré à l'instant zéro du temps Unix, le 1er janvier 1970. Or la Beacon Chain, l'horloge de l'Ethereum actuel, a démarré le 1er décembre 2020, à un timestamp qui n'est pas un multiple de 384. Mes epochs étaient donc décalées de 215 secondes par rapport aux vraies, et chaque toile chevauchait deux epochs réelles. Même le numéro était faux : j'affichais #4681785 quand Ethereum en était à l'epoch #497348.

La bonne formule part de l'instant où la chaîne a démarré :

```javascript
const GENESIS_TIME = 1606824023; // 1er décembre 2020, 12:00:23 UTC
const slot = Math.floor((ts - GENESIS_TIME) / 12);
const epoch = Math.floor(slot / 32);
const index = slot % 32;
```

### Une toile identique pour tout le monde

En v1, la page ne demandait que le dernier bloc. Si tu arrivais au slot 20, ta toile commençait au slot 20. La forme dépendait même de la taille de ton écran, puisque tout était calculé en pixels. Deux personnes ne voyaient jamais la même œuvre.

En v2.0, chaque trait ne dépend que des blocs de l'epoch reçus jusque-là, et tout est calculé dans un cadre abstrait qui va de -1 à 1, converti en pixels seulement au moment de dessiner. À l'ouverture, la page récupère tous les blocs depuis le début de l'epoch et redessine la toile en accéléré avant de passer au direct. Résultat : tout le monde voit la même œuvre au même moment, sur n'importe quel écran, et la galerie la rejoue à l'identique.

### Le prix lu directement dans la blockchain

CoinGecko me donnait le prix du moment, interrogé toutes les 8 secondes, ce qui finissait par me faire bloquer. Et quand l'appel échouait, j'enregistrais un prix de 0.

Maintenant, le prix vient de la blockchain elle-même, au bloc près. Je lis l'état du pool Uniswap v3 USDC/ETH (sa fonction `slot0`) à chaque bloc, avec l'oracle Chainlink en secours. Le pool stocke la racine carrée du prix multipliée par 2 puissance 96, alors un peu d'arithmétique en `BigInt` suffit pour retrouver des dollars :

```javascript
const micros = ((1n << 192n) * 10n ** 18n) / (sqrtPrice * sqrtPrice);
const usd = Number(micros) / 1e6;
```

Les requêtes sont groupées : un seul appel JSON-RPC demande 32 blocs et leurs 32 prix d'un coup. Si un serveur public tombe, le site bascule sur un autre parmi trois. Mon ancien serveur de secours, lui, ne répondait plus du tout, et je ne m'en étais jamais aperçu. Enfin, le site n'interroge plus le réseau toutes les 8 secondes au hasard : il se cale sur l'horloge des slots et demande chaque bloc juste après sa production.

### De nouveaux signaux, mieux calibrés

En mesurant de vrais blocs, j'ai découvert que mes seuils étaient faux. Un bloc typique contient environ 256 transactions, alors que mon maximum était fixé à 250 : l'énergie était au plafond un bloc sur deux, et les particules partaient sur 95 % des blocs. Les courbes sont maintenant calées sur ces mesures.

Deux signaux ont aussi rejoint l'œuvre : le remplissage des blocs, qui fait respirer la forme, et les slots manqués, qui laissent un pointillé fantôme à la place du trait.

### Les bugs qui se cachaient

Relire tout le code à froid a fait remonter des bugs que je n'avais jamais vus :

- Le message de fin d'epoch ne s'affichait jamais : il était masqué par un `display: none` que rien ne retirait, et la toile était effacée juste avant, de toute façon.
- Le recentrage de l'étape 5 annulait le déplacement des moteurs mobiles : l'orbite et l'étoile filante restaient sur place.
- L'étoile ignorait son nombre de branches.
- Les formes fermées restaient ouvertes à la jointure, et la torsion élargissait la fente.

### Un nouveau rendu, une vraie interface

La palette va du bleu au violet, puis au rose et à l'ambre. Elle est calculée dans l'espace de couleur OKLCH, pour que toutes les teintes gardent une luminosité homogène. Les traits se superposent en mode « screen » : là où ils se croisent, ils s'éclairent au lieu de se recouvrir. Et le tracé à la plume est lissé.

Côté interface : une frise des 32 slots de l'epoch, un compte à rebours avant le prochain bloc, un indicateur de connexion, un panneau qui explique le rôle de chaque signal, l'export de la toile en PNG haute définition, le plein écran et des raccourcis clavier. Si tu ne touches à rien, l'interface s'efface pour laisser l'œuvre seule.

### Des tests, enfin

La v1 n'avait aucun test. La v2.0 en a 27, sans aucune dépendance grâce au lanceur de tests intégré à Node, et plusieurs tournent sur une vraie epoch du mainnet enregistrée dans un fichier. Ils vérifient surtout le déterminisme : la même epoch doit produire exactement la même toile, qu'on la construise d'un coup ou bloc par bloc. À chaque push, GitHub Actions lance les tests avant de déployer, et ne publie que les fichiers du site.

## Ce que j'ai appris

Ce projet m'a appris beaucoup de choses, dans l'ordre où les bugs me les ont enseignées :

1. **Le déterminisme est un superpouvoir** : quand un rendu ne dépend que de ses données, tu peux le rejouer, le partager, l'archiver sans le stocker.
2. **Regarde toujours la taille de la réponse** : un paramètre mal choisi dans une API peut te coûter des mégaoctets.
3. **Itérer sur le concept, pas sur les paramètres** : le vrai saut qualitatif n'est pas venu d'un réglage, mais d'un changement de modèle (une forme par epoch au lieu de trente).
4. **Le seed est une donnée** : un système déterministe ne vaut que si tu archives tout ce qui détermine le rendu, y compris le point de départ.
5. **Un écran, ce n'est pas qu'une résolution** : le devicePixelRatio et la taille CSS du canvas comptent, le moindre oubli décale tout sur les écrans retina.
6. **Le live et le replay doivent partager le même code** : dès que deux chemins calculent la même chose différemment, un écart apparaît.
7. **Vérifie tes constantes contre la source** : une formule qui a l'air juste peut être décalée de 215 secondes. Une horloge se calcule depuis son vrai point zéro.
8. **Va chercher la donnée là où elle naît** : lire le prix dans la blockchain, au bloc près, a supprimé une API, une limite de requêtes et toute une famille de bugs.
9. **Les tests protègent ce qui ne se voit pas** : le déterminisme ne se juge pas à l'œil. Un test qui compare deux constructions de la même epoch, si.

Le résultat, c'est [Blockchain Breathing](https://drongier.github.io/blockchain-breathing/) : une œuvre qui se construit sous tes yeux, trait après trait, dont chaque toile est une photographie organique de l'état du réseau à cet instant. Ouvre la page à n'importe quel moment : elle reconstitue l'epoch en cours, la même que pour tous les autres visiteurs. Laisse-la vivre jusqu'au bout, et regarde ce que la blockchain a dessiné.
