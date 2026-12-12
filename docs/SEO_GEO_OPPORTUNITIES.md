# Opportunités SEO / GEO (rapport séparé — rien n'a été modifié)

1. og:url, twitter:url et JSON-LD `url` pointent vers `expresso-pizza.fr`, domaine inexistant → remplacer par `https://expressopizzalille.com`.
2. Ajouter `<link rel="canonical">` (domaine nu) et une image `og:image`.
3. Créer `robots.txt` et `sitemap.xml` réels (aujourd'hui la page HTML est renvoyée).
4. Les pages inconnues renvoient 200 : renvoyer 404 côté serveur (soft-404 pour Google).
5. Le contenu (menu, JSON-LD) est rendu uniquement en JavaScript : pré-rendu statique de `/` et `/menu` pour les moteurs et les IA (GEO).
6. JSON-LD : horaires réels avec coupure (11h–14h / 18h–23h au lieu de 11:00–23:00), `geo`, `priceRange`, `hasMenu`, `telephone` au format +33.
7. Meta description mentionne la « livraison gratuite à partir de 15 € » alors que l'offre livraison a été retirée du site (commit 7bf0568) — à confirmer.
8. Versions FR/EN sans URL distincte : envisager `/en/` + hreflang si le trafic anglophone est visé.
9. Images lourdes (PNG 1,1 Mo pour les burgers) : conversion WebP/AVIF et `loading="lazy"`.
10. Google Business Profile / Search Console : vérifier et lier le domaine après bascule.
