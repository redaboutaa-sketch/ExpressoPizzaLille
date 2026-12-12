# Inventaire des ressources

Toutes les images servies par le site sont **dans Git** (`attached_assets/`, `client/public/`), intégrées au bundle par Vite.
Aucune dépendance à Replit App Storage, à Git LFS ni à une URL absolue Replit. Aucun téléversement d'image dans l'admin
(champ URL seulement, vide pour tous les articles) → pas de volume de fichiers à sauvegarder.

## Ressources servies en production (vérifiées : 200, SHA-256 identique entre Replit, Git et Hostinger)
| Fichier servi | Source Git | Usage | Taille |
|---|---|---|---|
| image_1762768142547-*.png | attached_assets/image_1762768142547.png | Logo (accueil, /menu, /login) | 90 Ko |
| delicious_pizza_8ee5688e-*.jpg | attached_assets/stock_images/… | Héro + galerie | 196 Ko |
| delicious_pizza_a3fa41f6-*.jpg | attached_assets/stock_images/… (contenu identique à delicious_margherita_0b342b75.jpg) | Galerie, carte Pizzas | 298 Ko |
| delicious_pizza_8a04627b-*.jpg | attached_assets/stock_images/… | Galerie | 254 Ko |
| fresh_pasta_penne_wi_f9afb6e3-*.jpg | attached_assets/stock_images/… | Pâtes | 232 Ko |
| image_1762847928645-*.png | attached_assets/image_1762847928645.png | Sandwiches | 314 Ko |
| image_1762932425205-*.png | attached_assets/image_1762932425205.png | Burgers | 1,1 Mo |
| homemade_lasagna_bol_e141d6a3-*.jpg | attached_assets/stock_images/… | Lasagne | 290 Ko |
| tiramisu_dessert_wit_52ca4fb3-*.jpg | attached_assets/stock_images/… | Desserts | 530 Ko |
| favicon.png | client/public/favicon.png | Favicon | 1 Ko |

## Ressources externes
Google Fonts (Inter), lien Google Maps, page Facebook. Aucune autre dépendance.

## Fichiers présents mais non utilisés par le site (conservés, exclus de l'image Docker s'ils sont textuels/PDF)
- Photos originales `*.JPG` / `*.jpeg` (9), `PHOTO-2026-07-01-…jpg`, captures `image_17829…png`, `image_1762929293053.png`, `image_1762929342304.png` (doublons du PNG burgers), `image_1762935073970.png`.
- `stock_images/LOGO samir.pdf` (logo source), autres images stock non référencées.
- Notes `Pasted-*.txt` (extraction de menu, ancien code).
Note : plusieurs visuels du site sont des images de banque (stock) et non des photos du restaurant ; rien n'a été remplacé.
