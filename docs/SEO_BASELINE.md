# Baseline SEO (relevé 2026-12-12) et comparaison

Fichiers bruts : `runtime/baseline/` (index.html, bundle, en-têtes, JSON API) et `runtime/screenshots/` (hors Git).

| Élément | Replit (expressopizzalille.com) | Hostinger (préprod) |
|---|---|---|
| HTML initial (`index.html`) | 1830 octets | **identique** |
| Bundle JS / CSS | index-CtggjBU5.js / index-D5s9GkzC.css | **identiques à l'octet** |
| `<title>` | Expresso Pizza Lille - Pizzas Artisanales, Livraison & Sur Place | identique |
| meta description | « … Livraison gratuite à partir de 15€. Offre spéciale… » | identique |
| Open Graph / Twitter | og:url et twitter:url = `https://expresso-pizza.fr` | identique |
| canonical / hreflang | absents | identique |
| H1 accueil / menu | « Expresso Pizza Lille » / « Notre Menu » | identique |
| H2 / H3 accueil | 4 / 10 | identique |
| JSON-LD | Restaurant (injecté côté client sur `/`), url `https://expresso-pizza.fr` | identique |
| robots.txt / sitemap.xml | absents (renvoient la page HTML, 200) | identique |
| URLs | `/`, `/menu`, `/cart`, `/login`, `/admin` ; inconnues → 200 (SPA) | identique |
| Google Analytics / Search Console | aucun traceur dans le code | identique |
| Multilingue | bascule FR/EN côté client (même URL) | identique |
| HSTS | max-age=63072000; includeSubDomains | identique en prod (préprod : non) |
| Préprod uniquement | — | basic auth + `X-Robots-Tag: noindex, nofollow` |

Captures (Chromium, pleine page) : desktop 1440, tablette 820, mobile 390, pages `/` et `/menu`. 5 sur 6 sont identiques au pixel près.
La sixième (tablette, accueil) a les mêmes dimensions (820×7654) mais diffère ; cause non analysée, a priori le moment d'une animation.
Aucune image cassée, aucune erreur JS, 0 erreur 404 sur les ressources (seuls des 401 attendus : /api/auth/me non connecté et, en préprod, favicon demandé sans basic auth).

Opportunités d'amélioration : SEO_GEO_OPPORTUNITIES.md (non appliquées).
