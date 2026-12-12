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
