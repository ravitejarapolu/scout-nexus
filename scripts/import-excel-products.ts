import { PrismaClient } from '@prisma/client'
import * as XLSX from 'xlsx'

const prisma = new PrismaClient()

interface ExcelProductRow {
  URL?: string
  Name: string
  Brand?: string
  SKU: string
  Price: number
  Unit?: string
  Category?: string
  'Image URLs'?: string
  Vendor?: string
  Rating?: number
  Stock_Status?: string
  Stock_Level?: number
  Order_Frequency?: string
  Shipping_Info?: string
  Is_Recommended?: boolean | string
  Description?: string
}

// Function to generate realistic ratings
function generateRating(): number {
  // Generate ratings between 3.5 and 5.0 with bias toward 4.0-4.5
  const ratings = [3.5, 3.6, 3.7, 3.8, 3.9, 4.0, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 5.0]
  const weights = [1, 1, 2, 3, 4, 6, 8, 10, 10, 8, 6, 4, 3, 2, 1, 1] // Bias toward 4.0-4.5
  
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0)
  let random = Math.random() * totalWeight
  
  for (let i = 0; i < ratings.length; i++) {
    random -= weights[i]
    if (random <= 0) {
      return ratings[i]
    }
  }
  return 4.2 // fallback
}

// Function to generate stock status
function generateStockStatus(): string {
  const statuses = ['A', 'I', 'L'] // Available, In Stock, Limited
  const weights = [0.6, 0.3, 0.1] // 60% Available, 30% In Stock, 10% Limited
  
  const random = Math.random()
  if (random < weights[0]) return 'A'
  if (random < weights[0] + weights[1]) return 'I'
  return 'L'
}

// Function to generate stock level based on status
function generateStockLevel(status: string): number {
  switch (status) {
    case 'A': return Math.floor(Math.random() * 50) + 10 // 10-60
    case 'I': return Math.floor(Math.random() * 20) + 5  // 5-25
    case 'L': return Math.floor(Math.random() * 5) + 1   // 1-5
    default: return 0
  }
}

// Function to generate order frequency
function generateOrderFrequency(): string {
  return Math.floor(Math.random() * 900 + 100).toString() // 100-999
}

async function importProductsFromExcel(filePath: string) {
  try {
    console.log('📊 Reading Excel file...')
    
    // Read Excel file
    const workbook = XLSX.readFile(filePath)
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]
    const data: ExcelProductRow[] = XLSX.utils.sheet_to_json(worksheet)
    
    console.log(`📋 Found ${data.length} products in Excel file`)
    
    let created = 0
    let updated = 0
    let skipped = 0
    let errors = 0
    
    for (const row of data) {
      try {
        // Validate required fields
        if (!row.Name || !row.SKU || !row.Price) {
          console.log(`⚠️  Skipping row: Missing required fields (Name, SKU, or Price)`)
          skipped++
          continue
        }
        
        // Check if product already exists
        const existingProduct = await prisma.product.findUnique({
          where: { sku: row.SKU }
        })
        
        // Prepare product data with augmentation
        const productData = {
          sku: row.SKU,
          name: row.Name,
          price: parseFloat(row.Price.toString()),
          category: row.Category || 'Uncategorized',
          uom: row.Unit || 'EA',
          vendor: row.Vendor || row.Brand || 'Unknown',
          image: row['Image URLs'] || null,
          description: row.Description || row.URL || null,
          
          // Augmented fields with smart defaults
          rating: row.Rating || generateRating(),
          stockStatus: row.Stock_Status || generateStockStatus(),
          stockLevel: row.Stock_Level ?? null, // Will be set below
          orderFrequency: row.Order_Frequency || generateOrderFrequency(),
          shippingInfo: row.Shipping_Info || Math.floor(Math.random() * 14 + 1).toString(), // 1-14 days
          isRecommended: typeof row.Is_Recommended === 'string' 
            ? row.Is_Recommended.toLowerCase() === 'true' 
            : (row.Is_Recommended || false),
        }
        
        // Set stock level based on status if not provided
        if (productData.stockLevel === null) {
          productData.stockLevel = generateStockLevel(productData.stockStatus)
        }
        
        if (existingProduct) {
          // Update existing product
          await prisma.product.update({
            where: { sku: row.SKU },
            data: productData
          })
          updated++
          console.log(`🔄 Updated: ${row.Name} (SKU: ${row.SKU})`)
        } else {
          // Create new product
          await prisma.product.create({
            data: productData
          })
          created++
          console.log(`✅ Created: ${row.Name} (SKU: ${row.SKU})`)
        }
        
      } catch (error) {
        console.error(`❌ Error processing ${row.SKU}:`, error)
        errors++
      }
    }
    
    console.log(`\n🎉 Import completed!`)
    console.log(`📊 Summary:`)
    console.log(`   - Created: ${created} products`)
    console.log(`   - Updated: ${updated} products`)
    console.log(`   - Skipped: ${skipped} products`)
    console.log(`   - Errors: ${errors} products`)
    console.log(`   - Total processed: ${data.length} products`)
    
  } catch (error) {
    console.error('❌ Import failed:', error)
    throw error
  }
}

// Usage example
async function main() {
  const filePath = process.argv[2]
  
  if (!filePath) {
    console.error('❌ Please provide Excel file path')
    console.log('Usage: npx tsx scripts/import-excel-products.ts path/to/your/file.xlsx')
    process.exit(1)
  }
  
  await importProductsFromExcel(filePath)
}

main()
  .catch((e) => {
    console.error('❌ Script failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

export { importProductsFromExcel } 