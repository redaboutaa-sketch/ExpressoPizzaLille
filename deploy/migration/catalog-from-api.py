#!/usr/bin/env python3
"""Génère un script SQL qui charge le catalogue PUBLIC (catégories + articles, identifiants
d'origine conservés) capturé via l'API de production (runtime/baseline/*.json).
Sert à alimenter la PRÉPRODUCTION à l'identique du catalogue publié quand l'export complet
de la base Replit n'est pas encore disponible. N'inclut ni utilisateurs, ni commandes, ni avis.
Usage : catalog-from-api.py categories.json menu-items.json > catalog.sql"""
import json, sys

def q(v):
    if v is None: return "NULL"
    if isinstance(v, bool): return "TRUE" if v else "FALSE"
    if isinstance(v, int): return str(v)
    return "'" + str(v).replace("'", "''") + "'"

cats = json.load(open(sys.argv[1])); items = json.load(open(sys.argv[2]))
print("BEGIN;")
print("DO $$ BEGIN IF (SELECT count(*) FROM menu_categories) + (SELECT count(*) FROM menu_items) > 0 "
      "THEN RAISE EXCEPTION 'base non vide : import refusé'; END IF; END $$;")
for c in cats:
    print("INSERT INTO menu_categories (id,name,name_fr,name_en,\"order\") VALUES (%s);" %
          ",".join(q(c[k]) for k in ["id","name","nameFr","nameEn","order"]))
for i in items:
    print("INSERT INTO menu_items (id,category_id,name,name_fr,name_en,description,description_fr,description_en,price,image_url,available,\"order\") VALUES (%s);" %
          ",".join(q(i[k]) for k in ["id","categoryId","name","nameFr","nameEn","description","descriptionFr","descriptionEn","price","imageUrl","available","order"]))
print("COMMIT;")
