# portfolio

Mon blog / portfolio de développeur, site 100 % statique, généré par un script Python **sans aucune dépendance** (stdlib uniquement), hébergé gratuitement sur GitHub Pages.

## Structure

```
content/
  site.json        → nom, bio, liens (à personnaliser)
  projects.json    → liste des projets
  films.json       → collection de films (page /films/)
  blog/*.md        → articles en Markdown
templates/         → gabarits HTML (base, home, blog, post, films, film-card)
assets/style.css   → styles
assets/films.css   → cartes de films et leurs pochettes
build.py           → génère le site dans public/
```

## Utilisation

```bash
python3 build.py              # génère le site dans public/
python3 -m http.server -d public   # prévisualiser sur http://localhost:8000
```

## Ajouter un article

1. Créer `content/blog/mon-article.md` avec un en-tête :

```markdown
---
title: Mon article
date: 2026-08-27
tags: python, web
excerpt: Courte description affichée sur la page du blog.
---

Contenu en Markdown.
```

2. Relancer `python3 build.py`.

Le script génère automatiquement : la page d'accueil (bio + projets + 3 derniers articles), la page blog, et chaque article.

## Ajouter un film

La page `/films/` présente les films comme des cartes à collectionner dans leurs pochettes : une carte par film, du dernier film vu au plus ancien. On peut filtrer et trier par date de visionnage, année de sortie, réalisateur et pays. Un clic sur une carte la sort et la retourne : synopsis, date et note au dos.

1. Déposer l'affiche dans `assets/films/` (format 2:3, 780 × 1170 px ; c'est la taille `w780` de [TMDB](https://www.themoviedb.org/)).
2. Ajouter une fiche dans `content/films.json` :

```json
{
  "title": "Her",
  "year": 2013,
  "director": "Spike Jonze",
  "countries": ["US"],
  "watched": "2026-12-20",
  "rating": 8.5,
  "synopsis": "Quelques phrases, sans révéler la fin.",
  "poster": "her.jpg",
  "color": "#cf143f"
}
```

- `countries` : codes pays à deux lettres, plusieurs pour une coproduction (`["FR", "IT"]` s'affiche `FR / IT`).
- `watched` (obligatoire) : date de visionnage, aussi précise que possible : `"2026-12-20"`, `"2026-12"` ou `"2026"`. `null` si elle est oubliée.
- `rating` (obligatoire) : note sur 10, décimales permises. `null` tant que le film n'est pas noté.
- `director` : plusieurs noms se séparent par une virgule, chacun apparaît alors dans le filtre.
- `synopsis` (facultatif) : deux à quatre phrases.
- `color` (facultatif) : couleur du cadre, à prélever sur l'affiche. Le texte passe tout seul en blanc ou en noir. Sans elle, le cadre est gris foncé.

3. Relancer `python3 build.py`. Le script s'arrête et dit quoi compléter s'il manque un champ obligatoire.

## Déploiement GitHub Pages

1. Pousser le dépôt sur GitHub (`git push origin main`).
2. Sur GitHub : **Settings → Pages → Source : GitHub Actions**.
3. Le workflow `.github/workflows/pages.yml` build et déploie automatiquement à chaque push sur `main`.

Le site sera publié sur `https://drongier.github.io/portfolio/`.

## Fond ASCII

La page d'accueil, les articles (en plus discret) et la page Films (toujours en sombre) affichent en arrière-plan le fond animé *Topographic* d'[asciify-engine](https://asciify.org/backgrounds) (MIT).
Le moteur est embarqué dans `assets/vendor/asciify/` pour que le site reste sans dépendance ; l'intégration est dans `assets/js/ascii-background.js`.
L'intensité se règle dans `assets/style.css` (`.ascii-bg` et `.ascii-bg--soft`) et `assets/films.css` (`.ascii-bg--dark`) : `--ascii-margin` dans les marges, `--ascii-column` sous le texte.
Pour mettre le moteur à jour (Node requis, une seule fois) : `./scripts/vendor-asciify.sh` ou `./scripts/vendor-asciify.sh <version>`.
