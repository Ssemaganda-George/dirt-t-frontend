-- Count trees per planter (to confirm all trees exist per planter name)
SELECT
  planted_by AS planter_name,
  COUNT(*) AS tree_count,
  STRING_AGG(external_id, ', ' ORDER BY external_id) AS tree_ids
FROM trees
GROUP BY planted_by
ORDER BY tree_count DESC;

-- All trees for a specific planter (replace with an actual planter name)
-- SELECT * FROM trees WHERE planted_by ILIKE 'Muhammad Nsereko' ORDER BY planted_on DESC;

-- All trees for NAMATOVU CHRISTINE
-- SELECT * FROM trees WHERE planted_by ILIKE 'NAMATOVU CHRISTINE' ORDER BY planted_on DESC;
