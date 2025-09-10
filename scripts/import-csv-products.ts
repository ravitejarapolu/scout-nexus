import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

interface CSVProductRow {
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

// Function to parse CSV line with proper handling of quoted fields
function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    
    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }
  
  result.push(current.trim())
  return result
}

// Function to parse CSV file
function parseCSV(filePath: string): CSVProductRow[] {
  const content = fs.readFileSync(filePath, 'utf-8')
  const lines = content.split('\n').filter(line => line.trim() !== '')
  
  if (lines.length === 0) {
    throw new Error('CSV file is empty')
  }
  
  // Parse header
  const headers = parseCSVLine(lines[0])
  console.log('📋 CSV Headers found:', headers)
  
  // Parse data rows
  const data: CSVProductRow[] = []
  
  for (let i = 1; i < lines.length; i++) {
    try {
      const values = parseCSVLine(lines[i])
      const row: any = {}
      
      headers.forEach((header, index) => {
        const value = values[index] || ''
        row[header] = value
      })
      
      data.push(row as CSVProductRow)
    } catch (error) {
      console.warn(`⚠️  Skipping malformed line ${i + 1}:`, error)
    }
  }
  
  return data
}

// Function to clean and validate data - mapping Excel columns to schema fields
function cleanProductData(row: CSVProductRow) {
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
  
  // Mapping Excel columns to schema fields:
  // id → id (from Excel)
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
    image: row.image_url?.trim() || null, // Excel image_url → schema image
    stockStatus: row.stockStatus?.trim() || null,
    stockLevel,
    rating,
    isRecommended,
    shippingInfo: row.shippingInfo?.trim() || null,
    orderFrequency: row.orderFrequency?.trim() || null,
    description: null, // Not in Excel, set to null
  }
}

async function importProductsFromCSV(filePath: string) {
  try {
    console.log('📊 Reading CSV file:', filePath)
    
    // Parse CSV file
    const data = parseCSV(filePath)
    console.log(`📋 Found ${data.length} products in CSV file`)
    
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
          console.log(`⚠️  Skipping row ${i + 2}: Missing required fields (SKU: ${productData.sku}, Name: ${productData.name}, Price: ${productData.price})`)
          skipped++
          continue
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
        console.error(`❌ Error processing row ${i + 2} (SKU: ${row.sku}):`, error)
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
  const csvPath = 'data/ferguson_augmented_db.csv'
  
  if (!fs.existsSync(csvPath)) {
    console.error('❌ CSV file not found:', csvPath)
    console.error('📁 Looking for file at:', path.resolve(csvPath))
    process.exit(1)
  }
  
  console.log('🚀 Starting Ferguson products import...')
  console.log('📁 CSV file:', path.resolve(csvPath))
  
  await importProductsFromCSV(csvPath)
}

main()
  .catch((e) => {
    console.error('❌ Script failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

export { importProductsFromCSV } 