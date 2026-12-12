# Architecture

## Existant (Replit)
- Déploiement Replit « autoscale » : `npm run build` puis `npm run start` (Node 20), port 5000.
- Base PostgreSQL Replit (Neon) via `@neondatabase/serverless` (WebSocket).
- Domaine `expressopizzalille.com` (A → 34.111.179.208, Replit) ; `www` CNAME → `expressopizzalille.replit.app` (TLS en échec sur www).

## Cible (VPS Hostinger)
```
Internet ──443──> traefik (partagé, Let's Encrypt TLS-ALPN)
                    │  réseau traefik-public
                    ├── epl-app-preprod (Host expressopizzalille-preprod.76-13-44-177.sslip.io, basic auth + noindex)
                    └── epl-app-prod    (Host expressopizzalille.com, www → 301 apex) [profil prod, non routé avant bascule]
                           │  réseau epl-internal (10.248.102.0/24, internal: true — aucun accès Internet)
                           └── epl-db (postgres:16-alpine, volume epl_pgdata ; bases epl_preprod / epl_prod)
```
| Élément | Valeur |
|---|---|
| Image applicative | `expressopizzalille-app:<sha12>` (Node 22, dépendances de prod seules, utilisateur `node`, FS en lecture seule) |
| Image outils | `expressopizzalille-tools:<sha12>` (drizzle-kit, tsc) — usage ponctuel |
| Conteneurs | `epl-db`, `epl-app-preprod`, `epl-app-prod` |
| Ports hôte | 127.0.0.1:18530 (préprod), 127.0.0.1:18531 (prod) — boucle locale uniquement |
| Base | jamais publiée ; rôles `epl_preprod`, `epl_prod` (non superutilisateurs, propriétaires de leur seule base) |
| Limites | db 384 Mo / 0,5 CPU ; app 256 Mo / 0,5 CPU (préprod), 1 CPU (prod) |
| Journaux | json-file 10 Mo × 5 |
| Durcissement | `no-new-privileges`, `cap_drop: ALL`, `read_only` + tmpfs /tmp |
| Secrets | `/opt/expressopizzalille/runtime/{env,secrets}` (600, hors Git) |

## Application
- `server/index.ts` : Express ; en-têtes de sécurité ; JSON obligatoire pour POST/PUT/PATCH sur /api (CSRF) ; 404 JSON pour /api inconnu ; sert `dist/public`.
- `server/auth.ts` : Passport local + bcrypt, sessions en base (`user_sessions`), limitation des tentatives.
- `server/routes.ts` : API publique (catégories, articles, avis, commandes) et admin (`requireAdmin`).
- `server/ensure-seed.ts` : amorçage admin et seed, désactivés par défaut (docs/SEED_POLICY.md).
- `client/` : SPA React. L'accueil (`home.tsx`) contient un menu rédigé en dur ; la page `/menu` et le panier lisent la base.
