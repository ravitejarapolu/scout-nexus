import { PrismaClient } from '@prisma/client'
import * as XLSX from 'xlsx'
import * as path from 'path'

// Load environment variables (Next.js style priority)
import { config } from 'dotenv'
import { resolve } from 'path'

config({ path: resolve('.env.local') })
config({ path: resolve('.env') })

const prisma = new PrismaClient()

interface ExcelPropertyRow {
  'Prop #'?: string | number
  'Property Name'?: string
  'Address'?: string
  'City'?: string
  'State'?: string
  'Zip'?: string | number
  'County'?: string
  'Phone'?: string
  [key: string]: any // For any additional columns
}

function cleanString(value: any): string | null {
  if (value === null || value === undefined || value === '') return null
  return String(value).trim()
}

function cleanLocationId(value: any): string | null {
  if (value === null || value === undefined || value === '') return null
  // Convert to string and remove any non-alphanumeric characters except hyphens and underscores
  return String(value).trim()
}

async function updatePropertyAddresses() {
  try {
    console.log('🚀 Starting property address update process...')
    
    // Read the Excel file
    const excelFilePath = path.join(__dirname, 'Property-List.xlsx')
    console.log(`📖 Reading Excel file: ${excelFilePath}`)
    
    const workbook = XLSX.readFile(excelFilePath)
    console.log('📋 Available sheets:', workbook.SheetNames)
    
    // Look for the Address & Phone sheet
    const addressSheetName = 'Address & Phone'
    if (!workbook.SheetNames.includes(addressSheetName)) {
      throw new Error(`Sheet "${addressSheetName}" not found. Available sheets: ${workbook.SheetNames.join(', ')}`)
    }
    
    const worksheet = workbook.Sheets[addressSheetName]
    console.log(`📖 Reading from sheet: ${addressSheetName}`)
    
    // Convert to JSON
    const excelData: ExcelPropertyRow[] = XLSX.utils.sheet_to_json(worksheet)
    console.log(`📊 Found ${excelData.length} rows in Excel file`)
    
    let updatedCount = 0
    let skippedCount = 0
    let errorCount = 0
    
    for (const row of excelData) {
      try {
        // Based on the Excel structure we observed:
        // 'CLK PROPERTY LIST ' = PROP #
        // __EMPTY_2 = STREET ADDRESS  
        // __EMPTY_3 = CITY
        // __EMPTY_4 = ST (State)
        // __EMPTY_5 = ZIP
        
        const locationId = cleanLocationId(row['CLK PROPERTY LIST '])
        
        if (!locationId) {
          skippedCount++
          continue
        }
        
        // Extract address components from the correct columns
        const address = cleanString(row['__EMPTY_2'])  // STREET ADDRESS
        const city = cleanString(row['__EMPTY_3'])     // CITY
        const state = cleanString(row['__EMPTY_4'])    // ST
        const zip = cleanString(row['__EMPTY_5'])      // ZIP
        const county = null // County not available in this sheet
        
        // Skip if no address information is available
        if (!address && !city && !state && !zip && !county) {
          console.log(`⚠️  Skipping ${locationId} - no address information found`)
          skippedCount++
          continue
        }
        
        // Find the property by locationId
        const existingProperty = await prisma.property.findFirst({
          where: {
            locationId: locationId
          }
        })
        
        if (!existingProperty) {
          console.log(`⚠️  Property not found for locationId: ${locationId}`)
          skippedCount++
          continue
        }
        
        // Check if property already has complete address information
        const hasExistingAddress = existingProperty.adr1 || existingProperty.city || 
                                 existingProperty.state || existingProperty.zip
        
        if (hasExistingAddress) {
          console.log(`ℹ️  Property ${locationId} (${existingProperty.propertyName}) already has address information, skipping`)
          skippedCount++
          continue
        }
        
        // Update the property with address information
        const updateData: any = {}
        
        if (address) updateData.adr1 = address
        if (city) updateData.city = city
        if (state) updateData.state = state
        if (zip) updateData.zip = zip
        if (county) updateData.county = county
        
        await prisma.property.update({
          where: {
            id: existingProperty.id
          },
          data: updateData
        })
        
        console.log(`✅ Updated property ${locationId} (${existingProperty.propertyName}) with address:`, updateData)
        updatedCount++
        
      } catch (error) {
        console.error(`❌ Error processing row:`, row, error)
        errorCount++
      }
    }
    
    console.log('\n📈 Update Summary:')
    console.log(`✅ Properties updated: ${updatedCount}`)
    console.log(`⚠️  Properties skipped: ${skippedCount}`)
    console.log(`❌ Errors encountered: ${errorCount}`)
    console.log(`📊 Total rows processed: ${excelData.length}`)
    
  } catch (error) {
    console.error('❌ Fatal error during address update:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

async function main() {
  try {
    await updatePropertyAddresses()
    console.log('🎉 Property address update completed successfully!')
  } catch (error) {
    console.error('💥 Script failed:', error)
    process.exit(1)
  }
}

// Run the script
if (require.main === module) {
  main()
}

export { updatePropertyAddresses }
