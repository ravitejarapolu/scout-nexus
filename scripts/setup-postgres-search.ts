#!/usr/bin/env tsx

/**
 * PostgreSQL Full-Text Search Setup Script
 * Sets up GIN indexes and search functions for optimal search performance
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function setupPostgresSearch() {
  try {
    console.log('🔍 Setting up PostgreSQL full-text search...')
    
    // Test database connection
    console.log('📡 Testing database connection...')
    await prisma.$connect()
    console.log('✅ Connected to PostgreSQL database')
    
    // Create GIN indexes for full-text search
    console.log('🔧 Creating GIN indexes for full-text search...')
    
    const indexQueries = [
      // Individual field indexes
      `CREATE INDEX IF NOT EXISTS product_name_search_idx ON "Product" USING gin(to_tsvector('english', name))`,
      `CREATE INDEX IF NOT EXISTS product_description_search_idx ON "Product" USING gin(to_tsvector('english', description))`,
      `CREATE INDEX IF NOT EXISTS product_category_search_idx ON "Product" USING gin(to_tsvector('english', category))`,
      `CREATE INDEX IF NOT EXISTS product_vendor_search_idx ON "Product" USING gin(to_tsvector('english', vendor))`,
      
      // Combined search index with weights
      `CREATE INDEX IF NOT EXISTS product_combined_search_idx ON "Product" USING gin(
        (setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
         setweight(to_tsvector('english', coalesce(description, '')), 'B') ||
         setweight(to_tsvector('english', coalesce(category, '')), 'C') ||
         setweight(to_tsvector('english', coalesce(vendor, '')), 'D'))
      )`
    ]
    
    for (const query of indexQueries) {
      await prisma.$executeRawUnsafe(query)
      console.log('✅ Created search index')
    }
    
    // Create search function for ranked results
    console.log('🔧 Creating search function...')
    
    const searchFunction = `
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
    `
    
    await prisma.$executeRawUnsafe(searchFunction)
    console.log('✅ Created search function')
    
    // Test the search functionality
    console.log('🧪 Testing search functionality...')
    
    // Test basic search
    const testResults = await prisma.$queryRaw`
      SELECT id, name, sku FROM "Product" 
      WHERE to_tsvector('english', name) @@ plainto_tsquery('english', 'hammer')
      LIMIT 3
    ` as any[]
    
    if (testResults.length > 0) {
      console.log('✅ Search test successful! Sample results:')
      testResults.forEach((product: any, index: number) => {
        console.log(`   ${index + 1}. ${product.name} (SKU: ${product.sku})`)
      })
    } else {
      console.log('⚠️  Search test returned no results - this is normal if you have no products yet')
    }
    
    // Verify indexes exist
    console.log('🔍 Verifying created indexes...')
    
    const indexes = await prisma.$queryRaw`
      SELECT indexname FROM pg_indexes 
      WHERE tablename = 'Product' 
      AND indexname LIKE '%search%'
    ` as any[]
    
    console.log(`✅ Found ${indexes.length} search indexes:`)
    indexes.forEach((idx: any) => {
      console.log(`   - ${idx.indexname}`)
    })
    
    console.log('\n🎉 PostgreSQL full-text search setup complete!')
    console.log('🚀 Your API now supports advanced search capabilities:')
    console.log('   - Multi-word searches: "hammer drill"')
    console.log('   - Ranked results by relevance')
    console.log('   - Case-insensitive matching')
    console.log('   - Weighted field priorities (name > description > category > vendor)')
    
  } catch (error: any) {
    console.error('❌ Search setup failed:', error)
    
    if (error.code === 'P1001') {
      console.log('💡 Make sure your DATABASE_URL is correct and points to PostgreSQL')
    } else if (error.code === '42P01') {
      console.log('💡 Make sure you have run: pnpm prisma migrate dev --name init_neon')
    }
    
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

// Run the setup
if (require.main === module) {
  setupPostgresSearch().catch(console.error)
}

export { setupPostgresSearch } 