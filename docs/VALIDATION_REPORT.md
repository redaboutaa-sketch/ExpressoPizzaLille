# Rapport de recette — préproduction Hostinger (2026-12-12)

URL : https://expressopizzalille-preprod.76-13-44-177.sslip.io (basic auth + noindex). Image `expressopizzalille-app:cb85a2bebd87`.
Données : catalogue de production (API publique) ; pas de commandes ni d'avis réels.

## Site public
| Test | Résultat | Preuve |
|---|---|---|
| Pages `/`, `/menu`, `/cart`, `/login`, `/admin` | PASS | HTTP 200 |
| HTML, JS, CSS identiques à la production | PASS | `cmp` à l'octet près |
| Images (9 + favicon), 0 erreur 404 | PASS | 200, SHA-256 identiques |
| Catégories / articles / prix / descriptions FR-EN / ordre / disponibilité | PASS | JSON API identique à la prod (5 / 38) |
| Rendu desktop / tablette / mobile | PASS | 5 captures sur 6 identiques au pixel près ; la 6e (tablette, accueil) a les mêmes dimensions mais diffère (cause non analysée) |
| H1/H2/H3, JSON-LD, title | PASS | identiques (SEO_BASELINE.md) |
| Erreurs JavaScript | PASS | 0 |
| Traductions FR/EN (bascule manuelle) | BLOCKED (non cliquée) | Bundle identique ⇒ même comportement ; à vérifier visuellement |
| Liens tel:, Facebook, Google Maps | PASS (présence) | identiques dans le bundle ; non suivis |

## Administration (HTTPS via Traefik)
| Test | Résultat |
|---|---|
| Connexion admin / `me` / déconnexion (401 ensuite) | PASS |
| Cookie `epl.sid` HttpOnly + Secure | PASS |
| Création, modification prix + description, suppression d'un article de test | PASS |
| Création, renommage, suppression d'une catégorie de test | PASS |
| Validation : prix de type invalide refusé | PASS (400) |
| Commandes / avis (lecture admin) | PASS (200, listes vides) |
| Changement de statut de commande, approbation d'avis | BLOCKED : aucune donnée de test (non créée pour ne pas polluer) |
| Interface admin dans le navigateur (clics) | BLOCKED : testée par l'API seulement |

## Sécurité
| Test | Résultat |
|---|---|
| Sans basic auth → 401 ; `X-Robots-Tag: noindex, nofollow` | PASS |
| Certificat Let's Encrypt valide (préprod) | PASS (exp. 2027-03-12) |
| `/api/setup/make-admin` (porte dérobée) | PASS : 404 |
| Inscription publique | PASS : 404 |
| Routes admin sans session | PASS : 403 |
| Ancien mot de passe administrateur (publié dans Git) | PASS : refusé (401) |
| POST formulaire (CSRF) | PASS : 415 |
| 6e tentative de connexion échouée | PASS : 429 |
| En-têtes nosniff / X-Frame-Options / Referrer-Policy, sans x-powered-by | PASS |
| Secrets absents de Git | PASS (`runtime/` ignoré ; aucune valeur dans le dépôt) |

## Persistance
| Test | Résultat |
|---|---|
| Redémarrage application | PASS (données conservées, session conservée) |
| Redémarrage base | PASS |
| Recréation du conteneur | PASS (session conservée, pas de seed, pas d'admin recréé) |
| Article supprimé non recréé après redémarrage | PASS |
| Doublons après redémarrages | PASS (0) |
| Seed : 3 démarrages sur base vide isolée | PASS (insertion unique, contenu = prod) |
| Sauvegarde + restauration isolée | PASS (empreintes identiques) |

## Infrastructure
| Test | Résultat |
|---|---|
| Healthchecks app et base | PASS (healthy) |
| Consommation | PASS : app ≈ 35 Mo, base ≈ 40 Mo, CPU ≈ 0 % au repos ; volume 73 Mo ; images 655 Mo (app) / 828 Mo (outils) |
| Autres applications | PASS : aucun conteneur tiers modifié ; `platform_beat` (redémarrages) et `zenfixo-worker-1` (unhealthy) étaient déjà dans cet état avant l'intervention |

## Non testé (nécessite la production ou des accès)
Import de l'export Replit réel, comparaison des tables `users` / `orders` / `reviews`, HTTPS sur expressopizzalille.com, redirection www.

## Bascule de production — 2026-12-12 (18:07 UTC)

Contexte : la zone DNS (hPanel) a été modifiée en dehors de cette session (A @ → 76.13.44.177, CNAME www → apex, TTL 300,
série 2026121203). Le VPS ne servait pas encore le domaine (certificat par défaut + 404). Sur décision du propriétaire,
la production a été activée immédiatement sur le VPS.

| Étape | Résultat |
|---|---|
| Connexion à la base Replit (Neon, PostgreSQL 16.16), transaction en lecture seule | PASS |
| Export initial 17:58 UTC puis export final 18:05 UTC (pg_dump -Fc, SHA-256, empreintes) | PASS |
| Import dans epl_prod (ancienne base renommée, non supprimée) : 6 tables, comptages + empreintes = source | PASS |
| Catalogue epl_prod = préprod = API de production (5 catégories, 38 articles, prix inchangés) | PASS |
| Schéma epl_prod = schéma Drizzle (préprod) | PASS |
| Comptes : 1 utilisateur, administrateur, mot de passe bcrypt ; nouveau mot de passe défini (runtime/secrets/prod-access.txt) | PASS |
| Démarrage prod : aucun seed, aucune création d'admin, données métier inchangées (empreintes) | PASS |
| Certificats Let's Encrypt apex + www (échéance 2027-03-12) | PASS |
| Pages /, /menu, /cart, /admin, /login : 200 ; index.html identique à la référence et à expresso-pizza-lille.replit.app | PASS |
| API categories / menu-items identiques à expresso-pizza-lille.replit.app | PASS |
| http → https (301), www → apex en conservant chemin et paramètres (301), HSTS 63072000 | PASS |
| /api/setup/make-admin 404, register 404, /api/admin/* sans session 403 | PASS |
| Connexion admin / me / commandes (5) / déconnexion en production | PASS |
| Contrôle Replit après bascule (18:08 UTC) : aucune nouvelle commande ni avis | PASS |
| Sauvegarde post-bascule (runtime/backups/prod/20261212T180826Z-post-cutover.dump) | PASS |
| Interface admin cliquée dans un navigateur, bouton FR/EN | BLOCKED (à faire par le propriétaire) |

Retour arrière : hPanel → A @ → 34.111.179.208 (Replit toujours actif, non modifié), puis
`EPL_PROD_TRAEFIK=false` dans runtime/env/compose.env et `deploy/scripts/compose.sh --profile prod up -d --no-deps app-prod`.
Les commandes passées sur le VPS entre-temps sont à reporter (voir docs/ROLLBACK.md).
