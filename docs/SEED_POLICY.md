# Politique de seed et d'amorçage

## Catalogue (`ensureSeedData`)
- Désactivé par défaut. Actif seulement si `SEED_ON_EMPTY=true`.
- N'insère que si `menu_categories` ET `menu_items` sont vides ; sinon journalise « Seed ignoré ».
- Transaction + verrou consultatif PostgreSQL : pas de doublon si plusieurs instances démarrent ensemble.
- Ne modifie, ne supprime, ne restaure jamais rien (un article supprimé volontairement ne revient pas).
- Production : `SEED_ON_EMPTY=false` (les données viennent de l'export Replit).

Avant (Replit) : seed automatique dès que la table des catégories était vide — si l'administrateur supprimait toutes
les catégories, le catalogue initial réapparaissait au redémarrage suivant.

## Compte administrateur (`ensureAdminUser`)
- Uniquement si `ADMIN_BOOTSTRAP_PASSWORD` (≥ 12 caractères) est défini ET que le compte n'existe pas.
- Ne réinitialise jamais un mot de passe existant. Retirer la variable après la première création.
- Avant : mot de passe en clair dans le code (dépôt public) — supprimé.

## Tests réalisés (2026-12-12)
Base de test isolée, 3 démarrages successifs avec `SEED_ON_EMPTY=true` : 1er = 5 catégories / 38 articles insérés ;
2e et 3e = « Seed ignoré ». Contenu inséré identique (nom, descriptions FR/EN, prix, ordre, disponibilité) au catalogue de production.
