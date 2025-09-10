/**
 * Template for database scripts that ensures proper environment loading
 * Copy this template when creating new scripts to avoid environment issues
 */

import { PrismaClient } from '@prisma/client'

// Load environment variables (Next.js style priority)
import { config } from 'dotenv'
import { resolve } from 'path'

config({ path: resolve('.env.local') })
config({ path: resolve('.env') })

const prisma = new PrismaClient()

async function main() {
  try {
    console.log('🚀 Starting script...')
    
    // Verify database connection
    console.log('📡 Connecting to database...')
    await prisma.$connect()
    
    // Your script logic here
    console.log('✅ Script completed successfully!')
    
  } catch (error) {
    console.error('❌ Script failed:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

// Run the script
if (require.main === module) {
  main().catch((error) => {
    console.error(error)
    process.exit(1)
  })
}

export { main }
