import { PrismaClient } from '@prisma/client'
import * as XLSX from 'xlsx'
import * as path from 'path'

const prisma = new PrismaClient()

async function checkMissingAddresses() {
  try {
    console.log('🔍 Checking address data for properties that need updates...')
    
    // Properties that need addresses
    const propertiesNeedingAddresses = ['130', '133', '139', '140', '157', '160', '161', '180']
    
    // Read Excel file
    const excelFilePath = path.join(__dirname, 'Property-List.xlsx')
    const workbook = XLSX.readFile(excelFilePath)
    const worksheet = workbook.Sheets['Address & Phone']
    const excelData = XLSX.utils.sheet_to_json(worksheet)
    
    console.log('\n📋 Address data in Excel for properties needing updates:')
    
    for (const propNum of propertiesNeedingAddresses) {
      const row = excelData.find((row: any) => String(row['CLK PROPERTY LIST ']).trim() === propNum)
      
      if (row) {
        console.log(`\n🏠 Property ${propNum}:`)
        console.log(`  Name: ${row['__EMPTY_1']}`)
        console.log(`  Address: "${row['__EMPTY_2'] || 'N/A'}"`)
        console.log(`  City: "${row['__EMPTY_3'] || 'N/A'}"`)
        console.log(`  State: "${row['__EMPTY_4'] || 'N/A'}"`)
        console.log(`  ZIP: "${row['__EMPTY_5'] || 'N/A'}"`)
        console.log(`  Phone: "${row['__EMPTY_6'] || 'N/A'}"`)
        
        const hasAddressData = row['__EMPTY_2'] || row['__EMPTY_3'] || row['__EMPTY_4'] || row['__EMPTY_5']
        console.log(`  Has address data: ${hasAddressData ? 'YES' : 'NO'}`)
      } else {
        console.log(`\n❌ Property ${propNum}: Not found in Excel`)
      }
    }
    
    // Check if there are any other sheets with address data
    console.log('\n📋 Available sheets in Excel file:')
    workbook.SheetNames.forEach(sheetName => {
      console.log(`  - ${sheetName}`)
    })
    
  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

checkMissingAddresses()
