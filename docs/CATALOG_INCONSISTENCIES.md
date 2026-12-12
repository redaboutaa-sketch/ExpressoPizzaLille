# Incohérences du catalogue (rapport séparé — AUCUNE correction appliquée)

Comparaison du menu rédigé en dur sur l'accueil (`client/src/pages/home.tsx`) et du catalogue en base
(page `/menu`, panier, commandes), relevé le 2026-12-12. Décision du propriétaire requise pour chaque point.

| # | Sujet | Accueil (texte) | Base / page /menu / panier | Impact |
|---|---|---|---|---|
| C1 | **Tiramisu** | 2,80 € | **5,50 €** | Prix différent selon la page ; le panier facture 5,50 € |
| C2 | Tailles de pizza | 26 cm 11 € / 31 cm 15 € / 40 cm 22 € | un seul prix 11,00 € (aucune taille) | Impossible de commander 31/40 cm via le panier |
| C3 | Suppléments | ingrédients +1 / 1,50 / 2 €, burgers +1/+2 €, roulé extra +1 € | non gérés | Non commandables |
| C4 | Menus burgers | Seul / Menu (8,50 €, 9,00 €) | prix « seul » uniquement ; « Menu » écrit dans la description | Menu non commandable |
| C5 | Pâtes (8 €), Sandwiches & Panini (4 €), Sandwich chaud (5,50 € / 8,50 €), Lasagne (9 €), Boissons (1 € à 3,50 €), Häagen-Dazs (3 €) | affichés | **absents de la base** | Non commandables, absents de /menu |
| C6 | Offre livraison | meta description / OG : « Livraison gratuite à partir de 15 € » | offre retirée de la page (commit 7bf0568) | Message SEO contradictoire |
| C7 | Offres « 1 achetée = 2e à -50 % (livraison) » / « 1 achetée = 1 offerte (sur place) » | texte | non appliquées dans le panier | À confirmer : le total du panier n'en tient pas compte |
| C8 | Images d'articles | — | `image_url` vide pour les 38 articles | Pas de photo sur /menu |
| C9 | Référence historique | « 38 articles / 6 catégories » | 38 articles / **5** catégories | Simple écart de documentation |
| C10 | Allergènes | aucune information | aucune information | Rien à préserver ; obligation légale d'information à vérifier |
