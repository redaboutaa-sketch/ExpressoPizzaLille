# Base de données

PostgreSQL 16 (`epl-db`, volume `epl_pgdata`). Bases : `epl_preprod`, `epl_prod` (+ `epl_restoretest` temporaire pendant les tests).
Schéma : `shared/schema.ts` (Drizzle), appliqué par `drizzle-kit push` (pas de fichiers de migration — même méthode que sur Replit).

## Tables
| Table | Rôle | Relations / contraintes |
|---|---|---|
| `users` | comptes (admin) | `username` UNIQUE ; `password` = hachage bcrypt ; `is_admin` |
| `menu_categories` | catégories | `name` UNIQUE ; `name_fr`, `name_en`, `order` |
| `menu_items` | articles | FK `category_id` → menu_categories (ON DELETE CASCADE) ; nom/description FR/EN ; `price` numeric(10,2) ; `image_url` ; `available` ; `order` |
| `orders` | commandes envoyées depuis le panier | — |
| `order_items` | lignes de commande | FK `order_id` → orders (CASCADE) ; FK `menu_item_id` → menu_items (NO ACTION) |
| `reviews` | avis clients (modérés : `approved`) | — |
| `user_sessions` | sessions (connect-pg-simple) | ignorée par drizzle-kit (`tablesFilter`) |

Identifiants : UUID texte (`gen_random_uuid()`), aucune séquence à recaler.

⚠️ Suppression d'une catégorie = suppression en cascade de tous ses articles. Supprimer un article déjà commandé échoue (FK order_items).

## État constaté (2026-12-12)
Production Replit (API publique) : **5 catégories, 38 articles**, tous disponibles, aucune image d'article, 0 avis approuvé.
Le catalogue est strictement identique aux données du seed de juillet 2026 (aucune modification par l'administration depuis).
La référence historique « 6 catégories » ne correspond pas à l'état actuel.
Non visibles sans accès à la base : `users`, `orders`, `order_items`, avis non approuvés → export Replit requis.

## Bases Replit
- Développement : base PostgreSQL de l'espace de travail Replit (`DATABASE_URL` des Secrets du Repl).
- Production : base de déploiement (onglet « Database » → environnement *Production* / Publishing). **C'est la référence.**
