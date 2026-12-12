# Sécurité

## Constats sur la version Replit (en production à ce jour)

Constats établis par lecture du code de `main` (le bundle client servi en production est identique à l’octet près au build de `main`).
**Non testés contre la production** (aucune action intrusive sur le site en ligne).
Le dépôt GitHub `redaboutaa-sketch/ExpressoPizzaLille` est **PUBLIC**. Il contient :
| # | Constat | Gravité | Fichier / commit |
|---|---|---|---|
| S1 | Porte dérobée `POST /api/setup/make-admin` protégée par un secret écrit en clair (`expresso-setup-2026`) : promeut n'importe quel compte administrateur | **Critique** | server/routes.ts |
| S2 | Inscription publique ouverte `POST /api/auth/register` : combinée à S1, n'importe qui peut devenir administrateur et modifier/supprimer le catalogue, lire les commandes (données clients) | **Critique** | server/routes.ts |
| S3 | Mot de passe administrateur en clair dans le code et l'historique (`Samiradmin2026`, `admin123`) | **Élevée** | server/ensure-seed.ts, scripts/*, commits 987bdc1, a9a6cf6, c7f1985 |
| S4 | `POST /api/setup/set-all-available` avec le même secret | Moyenne | server/routes.ts |
| S5 | Secret de session par défaut écrit dans le code si `SESSION_SECRET` absent | Moyenne | server/auth.ts |
| S6 | Messages de connexion distinguant identifiant inexistant / mot de passe faux ; aucune limitation des tentatives | Moyenne | server/auth.ts |
| S7 | Sessions en mémoire (perdues au redémarrage), `PUT` admin sans validation des champs | Faible | |

⇒ Le mot de passe administrateur et le secret de setup sont **à considérer comme compromis**. Vérifier dans la base
Replit qu'aucun autre compte n'existe dans `users` (voir MIGRATION_REPLIT_HOSTINGER.md, requête de contrôle).

## Corrections (branche migration/hostinger)
- S1/S4 : routes `/api/setup/*` supprimées (404). S2 : inscription désactivée (`ALLOW_REGISTRATION=false`).
- S3 : aucun mot de passe dans le code ; amorçage par variable d'environnement ; script de réinitialisation sécurisé ; scripts dangereux supprimés.
- S5 : `SESSION_SECRET` ≥ 32 caractères obligatoire en production (démarrage refusé sinon).
- S6 : message générique, comparaison bcrypt systématique (pas d'énumération), 5 tentatives / 15 min par IP et par identifiant.
- S7 : sessions PostgreSQL, régénération à la connexion, destruction à la déconnexion, cookie httpOnly/SameSite=Lax/Secure, validation Zod des mises à jour, liste blanche des statuts de commande.
- CSRF : JSON obligatoire pour POST/PUT/PATCH /api (+ SameSite=Lax). `ADMIN_USERNAMES` vide par défaut (seul `is_admin` fait foi).
- Journaux : plus de corps de réponse (données clients) en production. En-têtes nosniff, Referrer-Policy, X-Frame-Options ; `x-powered-by` retiré.
- Infra : base non exposée, réseau interne sans Internet, conteneurs non-root en lecture seule, secrets hors Git (600).

## Rotation (à faire)
1. **Immédiat, côté Replit (recommandé)** : changer le mot de passe admin de la production Replit, ou republier Replit depuis la branche corrigée. Voir actions propriétaire dans MIGRATION_REPLIT_HOSTINGER.md.
2. À la bascule : nouveau mot de passe admin via `deploy/scripts/admin-password.sh prod` (jamais l'ancien).
3. Historique Git : les secrets restent visibles dans l'historique public. Option : rendre le dépôt privé (recommandé) ; une réécriture d'historique n'est pas nécessaire une fois les secrets invalidés.
