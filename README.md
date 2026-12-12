# Expresso Pizza Lille

Site du restaurant Expresso Pizza Lille (226 Rue d'Arras, 59000 Lille — 03 20 54 12 61) :
présentation, menu dynamique (catégories, articles, prix FR/EN), panier et envoi de commande,
avis clients, et interface d'administration du catalogue.

Production : https://expressopizzalille.com — hébergement : VPS Hostinger (Docker + Traefik).

## Pile technique
- Frontend : React 18, TypeScript, Vite 5, Tailwind CSS, shadcn/ui, wouter, TanStack Query
- Backend : Express 4, Passport (local), sessions PostgreSQL (connect-pg-simple)
- Base : PostgreSQL 16 via Drizzle ORM (`shared/schema.ts`)
- Node.js 22, npm

## Développement
```bash
npm ci
export DATABASE_URL=postgres://user:pass@localhost:5432/expresso   # base locale
npm run db:push      # crée le schéma
SEED_ON_EMPTY=true ADMIN_BOOTSTRAP_PASSWORD='<12+ caractères>' npm run dev
```
Variables : voir `.env.example`.

## Exploitation
Voir `CLAUDE.md` et `docs/` : ARCHITECTURE, DEPLOYMENT, OPERATIONS, DATABASE, SEED_POLICY,
ADMINISTRATION, SECURITY, BACKUP_RESTORE, ROLLBACK, DNS_CONFIGURATION, SEO_BASELINE,
ASSETS_INVENTORY, MIGRATION_REPLIT_HOSTINGER, VALIDATION_REPORT.

© Expresso Pizza Lille — tous droits réservés.
