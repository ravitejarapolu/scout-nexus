import { PrismaClient } from '@prisma/client'
import productsData from '../data/products.json'

const prisma = new PrismaClient()

async function main() {
  console.log('🔄 Starting products migration...')
  
  // Flatten the products array (it's nested in the JSON)
  const allProducts = productsData.products.flat()
  
  let created = 0
  let skipped = 0
  
  for (const product of allProducts) {
    try {
      // Check if product already exists
      const existingProduct = await prisma.product.findUnique({
        where: { sku: product.sku }
      })
      
      if (existingProduct) {
        console.log(`⚠️  Product with SKU ${product.sku} already exists, skipping...`)
        skipped++
        continue
      }
      
      // Create new product
      await prisma.product.create({
        data: {
          sku: product.sku,
          name: product.name,
          price: parseFloat(product.price.toString()),
          category: product.category || null,
          shippingInfo: product.shippingInfo || null,
          orderFrequency: product.orderFrequency || null,
          uom: product.uom || 'EA',
          vendor: product.vendor || null,
          stockStatus: product.stockStatus || null,
          stockLevel: product.stockLevel ? parseInt(product.stockLevel.toString()) : null,
          rating: product.rating ? parseFloat(product.rating.toString()) : null,
          isRecommended: product.isRecommended === 'TRUE' || product.isRecommended === true,
          image: product.image || null,
          description: null, // Will be populated later if needed
        }
      })
      
      created++
      console.log(`✅ Created product: ${product.name} (SKU: ${product.sku})`)
    } catch (error) {
      console.error(`❌ Error creating product ${product.sku}:`, error)
    }
  }
  
  console.log(`\n🎉 Migration completed!`)
  console.log(`📊 Summary:`)
  console.log(`   - Created: ${created} products`)
  console.log(`   - Skipped: ${skipped} products`)
  console.log(`   - Total: ${allProducts.length} products processed`)
}

main()
  .catch((e) => {
    console.error('❌ Migration failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  }) 