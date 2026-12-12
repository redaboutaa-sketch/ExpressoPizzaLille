# Exploitation courante

| Action | Commande (depuis /opt/expressopizzalille) |
|---|---|
| État | `deploy/scripts/compose.sh ps` (ajouter `--profile prod` pour la prod) |
| Démarrer préprod | `deploy/scripts/compose.sh up -d db app-preprod` |
| Démarrer prod | `deploy/scripts/compose.sh --profile prod up -d app-prod` |
| Arrêter un service | `deploy/scripts/compose.sh stop app-preprod` |
| Redémarrer | `docker restart epl-app-prod` |
| Logs | `deploy/scripts/compose.sh logs -f --tail=200 app-prod` |
| Santé | `curl -s http://127.0.0.1:18531/api/healthz` (prod), `:18530` (préprod) |
| Ressources | `docker stats --no-stream epl-db epl-app-preprod epl-app-prod` |
| Mise à jour | voir DEPLOYMENT.md |
| Sauvegarde | `deploy/scripts/backup.sh prod` |
| Restauration | voir BACKUP_RESTORE.md |
| Retour arrière | `deploy/scripts/rollback.sh prod` |
| Mot de passe admin | `deploy/scripts/admin-password.sh prod` |
| psql (lecture) | `docker exec -it epl-db psql -U postgres -d epl_prod` |

Règles : ne jamais lancer `docker system prune`, `docker compose down -v`, ni modifier `/opt/traefik`.
Lors d'un redémarrage, Traefik peut répondre 404 pendant 1 à 3 s, le temps de réenregistrer le conteneur.

## Session TMUX
`tmux attach -t expressopizzalille` puis `claude` dans `/opt/expressopizzalille`.
