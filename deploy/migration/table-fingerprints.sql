-- Comptage + empreinte de contenu de chaque table du schéma public, puis valeur des séquences.
-- Lecture seule (aucun objet créé) ; rendu texte normalisé pour comparer deux serveurs.
SET TIME ZONE 'UTC';
SET DateStyle = 'ISO, YMD';
SET IntervalStyle = 'postgres';
SET extra_float_digits = 1;
BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY;
SELECT tablename || '|'
  || (xpath('/row/n/text()', query_to_xml(format('SELECT count(*) AS n FROM public.%I', tablename), false, true, '')))[1]::text
  || '|'
  || coalesce((xpath('/row/h/text()', query_to_xml(format(
       'SELECT md5(string_agg(md5(t::text), '''' ORDER BY md5(t::text))) AS h FROM public.%I t', tablename), false, true, '')))[1]::text, '-')
FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;
SELECT 'seq:' || sequencename || '|' || coalesce(last_value, 0) FROM pg_sequences WHERE schemaname = 'public' ORDER BY sequencename;
COMMIT;
