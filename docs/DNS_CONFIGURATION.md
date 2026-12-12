# Configuration DNS

Domaine : **expressopizzalille.com** — registrar Hostinger, DNS Hostinger (ns1/ns2.dns-parking.com), créé le 2025-11-30, expire le 2028-11-30.
Gestion : hPanel Hostinger → Domaines → expressopizzalille.com → **DNS / Serveurs de noms**.

## Actuel (relevé le 2026-12-12, résolveur 1.1.1.1)
| Type | Nom | Valeur | TTL |
|---|---|---|---|
| A | @ | 34.111.179.208 (Replit) | 14400 |
| TXT | @ | replit-verify=f2cdec6b-1825-44f1-af6c-e27e93044ff5 | |
| CNAME | www | expressopizzalille.replit.app | |
| MX / SPF / DKIM / DMARC | — | **aucun** (aucune messagerie sur ce domaine) | |
| AAAA | @ | aucun | |

Constat : `https://www.expressopizzalille.com` est en échec TLS sur Replit (www non associé au déploiement), alors que le domaine
envoie HSTS `includeSubDomains` : le www est actuellement inaccessible.
Le second domaine mentionné dans le projet n'a pas été identifié publiquement (expresso-pizza.fr, cité dans les balises og:url / JSON-LD, n'existe pas) :
capture de Replit → Publishing → Domains demandée.

## Cible
| Type | Nom | Valeur | TTL | Quand |
|---|---|---|---|---|
| A | @ | **76.13.44.177** | 300 pendant la bascule, puis 3600 | bascule |
| CNAME | www | **expressopizzalille.com** (ou A www 76.13.44.177) | 300 puis 3600 | bascule |
| TXT | @ | replit-verify=… | conserver jusqu'à l'arrêt de Replit, puis supprimer | après stabilisation |
| AAAA | @/www | aucun (le VPS n'est pas servi en IPv6 par cette configuration) | | |

Canonique : `https://expressopizzalille.com` (sans www) ; `www` → 301 vers le domaine nu (Traefik). HTTP → HTTPS : redirection globale Traefik.
Certificats : Let's Encrypt (TLS-ALPN) émis automatiquement par Traefik dès que le DNS pointe vers le VPS ; renouvellement automatique.

## Procédure de bascule (après accord explicite)
J-1 : abaisser le TTL de `A @` à 300 (hPanel) ; obtenir l'export final Replit.
1. Annonce : gel des modifications dans l'admin Replit (ne rien modifier pendant ~30 min).
2. `deploy/migration/replit-export.sh final` (export lecture seule) → `deploy/migration/import-and-verify.sh <dump> epl_prod --replace` (empreintes identiques exigées).
3. `deploy/scripts/admin-password.sh prod admin` (nouveau mot de passe).
4. `EPL_PROD_TRAEFIK=true` dans runtime/env/compose.env ; `deploy/scripts/deploy.sh <tag> prod` ; test local `curl -H 'Host: expressopizzalille.com' http://127.0.0.1:18531/`.
5. hPanel : `A @ 76.13.44.177` (TTL 300), `CNAME www expressopizzalille.com`.
6. Vérifications : `dig +short expressopizzalille.com @1.1.1.1`, certificat émis (`openssl s_client`), pages, API, admin, www → 301.
7. Réouverture de l'admin (sur Hostinger) ; activer le cron de sauvegarde (BACKUP_RESTORE.md) ; surveillance 48 h (`compose.sh logs`).
8. Après 7 jours stables : remonter le TTL, supprimer le TXT replit-verify, retirer le domaine dans Replit puis arrêter le déploiement Replit.
Retour arrière : ROLLBACK.md.
