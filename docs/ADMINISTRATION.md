# Administration

Interface : `https://expressopizzalille.com/login` puis `/admin` (préprod : URL sslip.io, voir runtime/secrets/preprod-access.txt).

Onglets : Articles (ajout, modification, suppression, disponibilité, prix, descriptions FR/EN, URL d'image),
Catégories (ajout, renommage FR/EN, ordre, suppression — **supprime aussi ses articles**), Commandes (statut), Avis (approbation, suppression).

## Gestion du catalogue
- Prix : format `11.00` (point décimal). Les promotions sont du texte sur l'accueil (non gérées en base).
- Images d'articles : champ URL uniquement (pas de téléversement). Aucune image d'article n'est définie actuellement.
- Toujours faire `deploy/scripts/backup.sh prod` avant une modification massive.

## Réinitialisation sécurisée du mot de passe administrateur
```bash
cd /opt/expressopizzalille
deploy/scripts/admin-password.sh prod admin    # saisie masquée ×2, 12 caractères minimum
```
Le mot de passe n'apparaît ni dans les arguments, ni dans les journaux ; hachage bcrypt (coût 12) ; toutes les sessions ouvertes sont fermées ; le compte est (re)marqué administrateur.

## Sécurité de connexion
5 échecs par IP ou par identifiant → blocage 15 min (HTTP 429). Session 8 h glissantes, cookie `epl.sid` httpOnly, SameSite=Lax, Secure.
