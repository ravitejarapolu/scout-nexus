import { PrismaClient } from '@prisma/client'
import * as XLSX from 'xlsx'
import * as path from 'path'

const prisma = new PrismaClient()

async function checkLocationIds() {
  try {
    console.log('🔍 Checking location_id values in database vs Excel file...')
    
    // Get all properties from database
    const dbProperties = await prisma.property.findMany({
      select: {
        id: true,
        locationId: true,
        propertyName: true,
        adr1: true,
        city: true,
        state: true,
        zip: true
      },
      orderBy: {
        locationId: 'asc'
      }
    })
    
    console.log(`\n📊 Database has ${dbProperties.length} properties`)
    console.log('Database location_id values:')
    dbProperties.forEach(prop => {
      const hasAddress = prop.adr1 || prop.city || prop.state || prop.zip
      console.log(`  ${prop.locationId} - ${prop.propertyName} ${hasAddress ? '(has address)' : '(no address)'}`)
    })
    
    // Read Excel file
    const excelFilePath = path.join(__dirname, 'Property-List.xlsx')
    const workbook = XLSX.readFile(excelFilePath)
    const worksheet = workbook.Sheets['Address & Phone']
    const excelData = XLSX.utils.sheet_to_json(worksheet)
    
    // Extract PROP # values from Excel
    const excelPropNumbers = excelData
      .map((row: any) => row['CLK PROPERTY LIST '])
      .filter(propNum => propNum && propNum !== 'PROP #' && typeof propNum !== 'undefined')
      .map(propNum => String(propNum).trim())
    
    console.log(`\n📋 Excel has ${excelPropNumbers.length} PROP # values`)
    console.log('Excel PROP # values:')
    excelPropNumbers.forEach(propNum => {
      console.log(`  ${propNum}`)
    })
    
    // Find matches and mismatches
    const dbLocationIds = dbProperties.map(p => p.locationId)
    const matches = excelPropNumbers.filter(propNum => dbLocationIds.includes(propNum))
    const excelOnly = excelPropNumbers.filter(propNum => !dbLocationIds.includes(propNum))
    const dbOnly = dbLocationIds.filter(locId => !excelPropNumbers.includes(locId))
    
    console.log(`\n🔗 Matching analysis:`)
    console.log(`✅ Matches (Excel PROP # = DB location_id): ${matches.length}`)
    matches.forEach(match => console.log(`  ${match}`))
    
    console.log(`\n⚠️  In Excel but not in DB: ${excelOnly.length}`)
    excelOnly.forEach(propNum => console.log(`  ${propNum}`))
    
    console.log(`\n⚠️  In DB but not in Excel: ${dbOnly.length}`)
    dbOnly.forEach(locId => console.log(`  ${locId}`))
    
    // Check properties without addresses that have matches
    const propertiesNeedingAddresses = dbProperties.filter(prop => {
      const hasAddress = prop.adr1 || prop.city || prop.state || prop.zip
      return !hasAddress && matches.includes(prop.locationId)
    })
    
    console.log(`\n🎯 Properties that need addresses and have Excel data: ${propertiesNeedingAddresses.length}`)
    propertiesNeedingAddresses.forEach(prop => {
      console.log(`  ${prop.locationId} - ${prop.propertyName}`)
    })
    
  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

checkLocationIds()
