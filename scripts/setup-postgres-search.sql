-- PostgreSQL Full-Text Search Setup for Neon Database
-- Run this after migrating to PostgreSQL/Neon

-- Create GIN indexes for full-text search on text fields
CREATE INDEX IF NOT EXISTS product_name_search_idx ON "Product" USING gin(to_tsvector('english', name));
CREATE INDEX IF NOT EXISTS product_description_search_idx ON "Product" USING gin(to_tsvector('english', description));
CREATE INDEX IF NOT EXISTS product_category_search_idx ON "Product" USING gin(to_tsvector('english', category));
CREATE INDEX IF NOT EXISTS product_vendor_search_idx ON "Product" USING gin(to_tsvector('english', vendor));

-- Create a combined search index for multi-field searches
CREATE INDEX IF NOT EXISTS product_combined_search_idx ON "Product" USING gin(
  (setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
   setweight(to_tsvector('english', coalesce(description, '')), 'B') ||
   setweight(to_tsvector('english', coalesce(category, '')), 'C') ||
   setweight(to_tsvector('english', coalesce(vendor, '')), 'D'))
);

-- Create a function for ranked search results
CREATE OR REPLACE FUNCTION search_products(search_query TEXT)
RETURNS TABLE(
  id TEXT,
  name TEXT,
  sku TEXT,
  price FLOAT,
  category TEXT,
  vendor TEXT,
  rank REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.name,
    p.sku,
    p.price,
    p.category,
    p.vendor,
    ts_rank(
      setweight(to_tsvector('english', coalesce(p.name, '')), 'A') ||
      setweight(to_tsvector('english', coalesce(p.description, '')), 'B') ||
      setweight(to_tsvector('english', coalesce(p.category, '')), 'C') ||
      setweight(to_tsvector('english', coalesce(p.vendor, '')), 'D'),
      plainto_tsquery('english', search_query)
    ) as rank
  FROM "Product" p
  WHERE 
    p.is_deleted = false
    AND (
      setweight(to_tsvector('english', coalesce(p.name, '')), 'A') ||
      setweight(to_tsvector('english', coalesce(p.description, '')), 'B') ||
      setweight(to_tsvector('english', coalesce(p.category, '')), 'C') ||
      setweight(to_tsvector('english', coalesce(p.vendor, '')), 'D')
    ) @@ plainto_tsquery('english', search_query)
  ORDER BY rank DESC;
END;
$$ LANGUAGE plpgsql; 