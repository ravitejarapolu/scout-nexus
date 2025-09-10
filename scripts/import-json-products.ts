import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

interface JSONProductRow {
    id: string,
    url: string,
    name: string,
    brand: string,
    sku: string,
    price: string | number,
    uom: string,
    category: string,
    image_url: string,
    created_at: string,
    updated_at: string,
    stockStatus: string,
    stockLevel: string | number,
    rating: string | number,
    isRecommended: string | boolean,
    shippingInfo: string,
    orderFrequency: string
}

// Function to clean and validate data - mapping JSON columns to schema fields
function cleanProductData(row: JSONProductRow) {
  // Clean price
  let price = 0
  if (row.price) {
    const priceStr = row.price.toString().replace(/[$,]/g, '')
    price = parseFloat(priceStr) || 0
  }
  
  // Clean stock level
  let stockLevel: number | null = null
  if (row.stockLevel) {
    const stockStr = row.stockLevel.toString().replace(/[,]/g, '')
    const parsed = parseInt(stockStr)
    if (!isNaN(parsed)) {
      stockLevel = parsed
    }
  }
  
  // Clean rating
  let rating: number | null = null
  if (row.rating) {
    const ratingNum = parseFloat(row.rating.toString())
    if (!isNaN(ratingNum) && ratingNum >= 0 && ratingNum <= 5) {
      rating = ratingNum
    }
  }
  
  // Clean isRecommended
  let isRecommended = false
  if (row.isRecommended) {
    const recStr = row.isRecommended.toString().toLowerCase()
    isRecommended = recStr === 'true' || recStr === '1' || recStr === 'yes'
  }
  
  // Mapping JSON columns to schema fields:
  // id → id (from JSON)
  // sku → sku 
  // name → name
  // price → price
  // category → category
  // brand → brand
  // uom → uom
  // url → url
  // image_url → image
  // stockStatus → stockStatus
  // stockLevel → stockLevel
  // rating → rating
  // isRecommended → isRecommended (default false)
  // shippingInfo → shippingInfo
  // orderFrequency → orderFrequency
  
  return {
    sku: row.sku?.trim() || '',
    name: row.name?.trim() || '',
    price,
    category: row.category?.trim() || 'Uncategorized',
    brand: row.brand?.trim() || null,
    uom: row.uom?.trim() || 'EA',
    vendor: 'Ferguson', // Default vendor for Ferguson products
    url: row.url?.trim() || null,
    image: row.image_url?.trim() || null, // JSON image_url → schema image
    stockStatus: row.stockStatus?.trim() || null,
    stockLevel,
    rating,
    isRecommended,
    shippingInfo: row.shippingInfo?.trim() || null,
    orderFrequency: row.orderFrequency?.trim() || null,
    description: null, // Not in JSON, set to null
  }
}

async function importProductsFromJSON(filePath: string) {
  try {
    console.log('📊 Reading JSON file:', filePath)
    
    // Read and parse JSON file
    const content = fs.readFileSync(filePath, 'utf-8')
    const data: JSONProductRow[] = JSON.parse(content)
    
    console.log(`📋 Found ${data.length} products in JSON file`)
    
    let created = 0
    let updated = 0
    let skipped = 0
    let errors = 0
    
    for (let i = 0; i < data.length; i++) {
      const row = data[i]
      
      try {
        // Clean and validate data
        const productData = cleanProductData(row)
        
        // Skip if missing required fields (SKU, name, price > 0)
        if (!productData.sku || !productData.name || productData.price <= 0) {
          console.log(`⚠️  Skipping row ${i + 1}: Missing required fields (SKU: ${productData.sku}, Name: ${productData.name}, Price: ${productData.price})`)
          skipped++
          continue
        }
        
        // Optional: Log products with missing images for debugging
        if (!productData.image) {
          console.log(`🔍 Product without image: SKU: ${productData.sku}, Name: ${productData.name}`)
        }
        
        // Check if product already exists
        const existingProduct = await prisma.product.findUnique({
          where: { sku: productData.sku }
        })
        
        if (existingProduct) {
          // Update existing product
          await prisma.product.update({
            where: { sku: productData.sku },
            data: productData
          })
          updated++
          if (updated % 100 === 0) {
            console.log(`🔄 Updated ${updated} products so far...`)
          }
        } else {
          // Create new product
          await prisma.product.create({
            data: productData
          })
          created++
          if (created % 100 === 0) {
            console.log(`✅ Created ${created} products so far...`)
          }
        }
        
      } catch (error) {
        console.error(`❌ Error processing row ${i + 1} (SKU: ${row.sku}):`, error)
        errors++
      }
    }
    
    console.log(`\n🎉 Import completed!`)
    console.log(`📊 Summary:`)
    console.log(`   - Created: ${created} products`)
    console.log(`   - Updated: ${updated} products`)
    console.log(`   - Skipped: ${skipped} products (missing required fields)`)
    console.log(`   - Errors: ${errors} products`)
    console.log(`   - Total processed: ${data.length} products`)
    
  } catch (error) {
    console.error('❌ Import failed:', error)
    throw error
  }
}

// Main function
async function main() {
  const jsonPath = 'data/ferguson_products_augmented_db.json'
  
  if (!fs.existsSync(jsonPath)) {
    console.error('❌ JSON file not found:', jsonPath)
    console.error('📁 Looking for file at:', path.resolve(jsonPath))
    process.exit(1)
  }
  
  console.log('🚀 Starting Ferguson products import from JSON...')
  console.log('📁 JSON file:', path.resolve(jsonPath))
  
  await importProductsFromJSON(jsonPath)
}

main()
  .catch((e) => {
    console.error('❌ Script failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

export { importProductsFromJSON } 