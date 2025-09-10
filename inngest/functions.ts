import { inngest } from "./client";
import { PrismaClient, ApiCredential } from "@prisma/client"
import { authkit } from "@workos-inc/authkit-nextjs";
import { WorkOS } from "@workos-inc/node"
import { RealPageAPI } from "@/lib/realpage-api";
import { startOfYear, endOfMonth, subMonths, startOfMonth } from 'date-fns';

const prisma = new PrismaClient()

export const syncUnits = inngest.createFunction(
    { id: "sync-units" },
    { event: "sync.units" },
    async ({ event, step }) => {
        console.log("🚀 Starting sync units function with event data:", event.data)
        
        const { organizationId, propertyId } = event.data

        try {
            // Step 1: Get API credentials and property data
            const { credentials, property, siteId } = await step.run("get-credentials-and-property", async () => {
                console.log("📋 Step 1: Getting credentials and property data")
                console.log("Organization ID:", organizationId)
                console.log("Property ID:", propertyId)
                
                const apiCredential = await prisma.apiCredential.findFirst({
                    where: { 
                        organizationId: organizationId,
                        isActive: true 
                    }
                })

                console.log("API Credential found:", !!apiCredential)

                if (!apiCredential) {
                    throw new Error("No active API credentials found for organization")
        }

                const property = await prisma.property.findUnique({
                    where: { id: propertyId }
                })

                console.log("Property found:", !!property)
                console.log("Property siteId:", property?.siteId)

        if (!property) {
            throw new Error("Property not found")
        }

                if (!property.siteId) {
                    throw new Error("Property does not have a site ID configured")
                }

                const result = {
                    credentials: {
                        apikeyEnt: apiCredential.apikeyEnt,
                        apikeyAcc: apiCredential.apikeyAcc,
                        userId: apiCredential.userId,
                        userPass: apiCredential.userPass,
                        companyId: apiCredential.companyId,
                        pmcid: apiCredential.pmcid,
                        providerId: apiCredential.providerId
                    },
                    property: property,
                    siteId: property.siteId
                }

                console.log("✅ Step 1 completed successfully")
                console.log("Site ID:", result.siteId)
                console.log("PMC ID:", result.credentials.pmcid)
                
                return result
            })

            // Create RealPage API instance
            const api = new RealPageAPI(credentials as ApiCredential)

            // Step 2: Make API call to RealPage using SOAP
            const xmlResponse = await step.run("make-soap-api-call", async () => {
                console.log("🌐 Step 2: Making SOAP API call to RealPage")
                console.log("Site ID:", siteId)
                
                console.log("Auth credentials created:", {
                    pmcid: credentials.pmcid,
                    siteid: siteId,
                    username: credentials.userId,
                    system: "OneSite"
                })

                const response = await api.getUnitList(siteId)
                
                console.log("SOAP response received:", !!response)
                console.log("Response length:", response?.length || 0)
                
                if (!response) {
                    // Check if this is a RealPage integration issue
                    const errorMessage = `Failed to get unit list from RealPage API. This could be due to:
1. No active RealPage integration for PMC ID ${credentials.pmcid} and Site ID ${siteId}
2. Invalid Site ID or PMC ID
3. Integration not activated for this property
4. API credentials don't have proper permissions

Please contact RealPage support to activate the integration for this client/property.`
                    
                    throw new Error(errorMessage)
                }

                console.log("✅ Step 2 completed successfully - RealPage API call successful")
                return response
            })

            // Step 3: Parse SOAP XML response
            const parsedUnits = await step.run("parse-soap-response", async () => {
                console.log("📊 Step 3: Parsing SOAP XML response")
                
                const units = await api.parseUnitsFromResponse(xmlResponse, siteId, property.propertyName)
                
                console.log("Raw units parsed:", units.length)
                console.log("Sample unit:", units[0])
                
                // Transform RealPage units to our database schema
                const transformedUnits = units.map((unit: any) => {
                    // Debug: Log the first unit to see actual field names
                    if (units.indexOf(unit) === 0) {
                        console.log("🔍 Sample unit field names:", Object.keys(unit));
                        console.log("🔍 Sample unit data:", unit);
                        
                        // Debug square feet specifically
                        console.log("🔍 Square feet debugging:");
                        console.log("  GrossSqFt:", unit.GrossSqFt);
                        console.log("  grossSqft:", unit.grossSqft);
                        console.log("  GrossSqft:", unit.GrossSqft);
                        console.log("  Gross_Sq_Ft:", unit.Gross_Sq_Ft);
                        console.log("  GrossSquareFeet:", unit.GrossSquareFeet);
                        console.log("  RentableSqFt:", unit.RentableSqFt);
                        console.log("  rentableSqft:", unit.rentableSqft);
                        console.log("  RentableSqft:", unit.RentableSqft);
                        console.log("  Rentable_Sq_Ft:", unit.Rentable_Sq_Ft);
                        console.log("  RentableSquareFeet:", unit.RentableSquareFeet);
                    }
                    
                    // Helper function to safely get field value with multiple possible names
                    const getFieldValue = (fieldNames: string[], defaultValue: any = null) => {
                        for (const fieldName of fieldNames) {
                            if (unit[fieldName] !== undefined && unit[fieldName] !== null && unit[fieldName] !== '') {
                                return unit[fieldName];
                            }
                        }
                        return defaultValue;
                    };
                    
                    // Helper function to safely parse float
                    const safeParseFloat = (value: any) => {
                        if (!value || value === '') return null;
                        const num = parseFloat(value);
                        return isNaN(num) ? null : num;
                    };
                    
                    // Helper function to convert to Decimal string for Prisma
                    const toDecimalString = (value: any) => {
                        if (!value || value === '') return null;
                        const num = parseFloat(value);
                        return isNaN(num) ? null : num.toString();
                    };
                    
                    return {
                        propertyId: propertyId,
                        unitId: getFieldValue(['UnitID', 'unitId', 'UnitId']),
                        unitNumber: getFieldValue(['UnitNumber', 'unitNumber', 'Unit_Number']),
                        unitDescription: getFieldValue(['UnitDescription', 'unitDescription', 'Description']),
                        buildingId: getFieldValue(['BuildingID', 'buildingId', 'Building_Id']),
                        buildingNumber: getFieldValue(['BuildingNumber', 'buildingNumber', 'Building_Number']),
                        buildingName: getFieldValue(['BuildingName', 'buildingName', 'Building_Name']),
                        floorplanId: getFieldValue(['FloorplanID', 'floorplanId', 'Floorplan_Id']),
                        floorplanName: getFieldValue(['FloorplanName', 'floorplanName', 'Floorplan_Name']),
                        adr1: getFieldValue(['Address1', 'adr1', 'Address_1', 'Address']),
                        adr2: getFieldValue(['Address2', 'adr2', 'Address_2']),
                        city: getFieldValue(['City', 'city']),
                        state: getFieldValue(['State', 'state']),
                        zip: getFieldValue(['Zip', 'zip', 'ZipCode']),
                        county: getFieldValue(['County', 'county']),
                        country: getFieldValue(['Country', 'country']) || "US",
                        grossSqft: toDecimalString(getFieldValue(['GrossSqFt', 'grossSqft', 'GrossSqft', 'Gross_Sq_Ft', 'GrossSquareFeet'])),
                        rentableSqft: toDecimalString(getFieldValue(['RentableSqFt', 'rentableSqft', 'RentableSqft', 'Rentable_Sq_Ft', 'RentableSquareFeet'])),
                        marketRent: toDecimalString(getFieldValue(['MarketRent', 'marketRent', 'Market_Rent'])),
                        maximumOccs: getFieldValue(['MaximumOccs', 'maximumOccs', 'MaxOccs', 'Maximum_Occupants']) ? parseInt(getFieldValue(['MaximumOccs', 'maximumOccs', 'MaxOccs', 'Maximum_Occupants'])) : null,
                        available: getFieldValue(['Available', 'available']) === "true" || getFieldValue(['Available', 'available']) === "1",
                        availableDate: getFieldValue(['AvailableDate', 'availableDate']) ? new Date(getFieldValue(['AvailableDate', 'availableDate'])) : null,
                        syncDate: new Date()
                    };
                });

                console.log("Transformed units:", transformedUnits.length)
                console.log("✅ Step 3 completed successfully")
                
                // Debug the first transformed unit's square feet
                if (transformedUnits.length > 0) {
                    console.log("🔍 First transformed unit square feet:");
                    console.log("  grossSqft:", transformedUnits[0].grossSqft);
                    console.log("  rentableSqft:", transformedUnits[0].rentableSqft);
                    console.log("  marketRent:", transformedUnits[0].marketRent);
                }
                
                return transformedUnits
            })

            // Step 4: Upsert units into database
            const upsertedUnits = await step.run("upsert-into-database", async () => {
                console.log("💾 Step 4: Upserting units into database")
                console.log("Units to upsert:", parsedUnits.length)
                
                try {
                    let upsertedCount = 0
                    let createdCount = 0
                    let updatedCount = 0

                    // Use upsert for each unit to avoid deleting and recreating
                    for (const unitData of parsedUnits) {
                        try {
                            const result = await prisma.unit.upsert({
                                where: {
                                    // Use the unique constraint for upsert
                                    propertyId_unitNumber_unitId: {
                                        propertyId: unitData.propertyId,
                                        unitNumber: unitData.unitNumber,
                                        unitId: unitData.unitId
                                    }
                                },
                                update: {
                                    // Update all fields except the unique constraint fields
                                    unitDescription: unitData.unitDescription,
                                    buildingId: unitData.buildingId,
                                    buildingNumber: unitData.buildingNumber,
                                    buildingName: unitData.buildingName,
                                    floorplanId: unitData.floorplanId,
                                    floorplanName: unitData.floorplanName,
                                    adr1: unitData.adr1,
                                    adr2: unitData.adr2,
                                    city: unitData.city,
                                    state: unitData.state,
                                    zip: unitData.zip,
                                    county: unitData.county,
                                    country: unitData.country,
                                    grossSqft: unitData.grossSqft,
                                    rentableSqft: unitData.rentableSqft,
                                    mobility: unitData.mobility,
                                    hearing: unitData.hearing,
                                    vision: unitData.vision,
                                    vacant: unitData.vacant,
                                    available: unitData.available,
                                    availableDate: unitData.availableDate,
                                    unitDeleted: unitData.unitDeleted,
                                    deathOnPremise: unitData.deathOnPremise,
                                    dateOfDeath: unitData.dateOfDeath,
                                    deathNotes: unitData.deathNotes,
                                    parcelId: unitData.parcelId,
                                    unitDesignationId: unitData.unitDesignationId,
                                    unitDesignationName: unitData.unitDesignationName,
                                    unitDesignationGroupName: unitData.unitDesignationGroupName,
                                    notes: unitData.notes,
                                    picUnitNumber: unitData.picUnitNumber,
                                    buildingEntranceNumber: unitData.buildingEntranceNumber,
                                    marketRent: unitData.marketRent,
                                    reasonNotAvailable: unitData.reasonNotAvailable,
                                    unitMadeReadyDate: unitData.unitMadeReadyDate,
                                    unitExpectedMoveinDate: unitData.unitExpectedMoveinDate,
                                    onNoticeForDate: unitData.onNoticeForDate,
                                    maximumOccs: unitData.maximumOccs,
                                    unitReserved: unitData.unitReserved,
                                    propertyNumber: unitData.propertyNumber,
                                    fpReportUnitOccupancy: unitData.fpReportUnitOccupancy,
                                    unitHoldStatus: unitData.unitHoldStatus,
                                    unitHoldUntil: unitData.unitHoldUntil,
                                    syncDate: unitData.syncDate,
                                    rawData: unitData.rawData,
                                    updatedAt: new Date()
                                },
                                create: unitData
                            })
                            
                            upsertedCount++
                            
                            // Log every 100 units for progress tracking
                            if (upsertedCount % 100 === 0) {
                                console.log(`Progress: ${upsertedCount}/${parsedUnits.length} units processed`)
                            }
                        } catch (unitError) {
                            console.error(`Error upserting unit ${unitData.unitNumber} (${unitData.unitId}):`, unitError)
                            // Continue with other units even if one fails
                            continue
                        }
                    }

                    console.log("Upserted units:", upsertedCount)
                    console.log("✅ Step 4 completed successfully")
                    
                    return {
                        upsertedCount: upsertedCount,
                        propertyId: propertyId
                    }
                } catch (error) {
                    console.error("❌ Database error:", error)
                    throw error
                }
            })

            // Step 5: Update property sync status and return final response
            return await step.run("return-response", async () => {
                console.log("🎉 Step 5: Updating property sync status and returning final response")
                
                // Update property sync status to completed
                await prisma.property.update({
                    where: { id: propertyId },
                    data: { 
                        syncStatus: 'completed',
                        lastSyncAt: new Date()
                    }
                })
                
                // Send webhook to broadcast sync completion to frontend
                try {
                    await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/organization/properties/sync-status/webhook`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            propertyId: propertyId,
                            syncType: 'unit',
                            status: 'completed',
                            data: {
                                unitCount: upsertedUnits.upsertedCount,
                                lastSyncAt: new Date().toISOString()
                            }
                        })
                    })
                    console.log("✅ Sync completion webhook sent to frontend")
                } catch (webhookError) {
                    console.error("❌ Sync webhook error:", webhookError)
                }
                
                const result = {
                    success: true,
                    message: `Successfully synced ${upsertedUnits.upsertedCount} units for property ${property.propertyName}`,
                    data: {
                        upsertedCount: upsertedUnits.upsertedCount,
                        propertyId: propertyId,
                        propertyName: property.propertyName,
                        syncDate: new Date()
                    }
                }
                
                console.log("Final result:", result)
                console.log("✅ Function completed successfully")
                
                return result
            })
        } catch (error) {
            console.error("❌ Sync units function failed:", error)
            
            // Update property sync status to failed
            try {
                await prisma.property.update({
                    where: { id: propertyId },
                    data: { 
                        syncStatus: 'failed',
                        lastSyncAt: new Date()
                    }
                })

                // Send webhook to broadcast sync failure to frontend
                await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/organization/properties/sync-status/webhook`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        propertyId: propertyId,
                        syncType: 'unit',
                        status: 'failed',
                        data: {
                            error: error instanceof Error ? error.message : 'Unknown error',
                            lastSyncAt: new Date().toISOString()
                        }
                    })
                })
                console.log("✅ Sync failure webhook sent to frontend")
            } catch (updateError) {
                console.error("Failed to update property sync status to failed:", updateError)
            }
            
            throw error
        }
    }
)

export const syncGLcodes = inngest.createFunction(
    { id: "sync-glcodes" },
    { event: "sync.glcodes" },
    async ({ event, step }) => {
        console.log("🚀 Starting sync GL codes function with event data:", event.data)
        
        const { organizationId } = event.data

        try {
            // Step 1: Get API credentials
            const credentials = await step.run("get-credentials", async () => {
                console.log("📋 Step 1: Getting credentials")
                console.log("Organization ID:", organizationId)
                
                const apiCredential = await prisma.apiCredential.findFirst({
                    where: { 
                        organizationId: organizationId,
                        isActive: true 
                    }
                })

                console.log("API Credential found:", !!apiCredential)

                if (!apiCredential) {
                    throw new Error("No active API credentials found for organization")
                }

                const result = {
                    credentials: apiCredential
                }

                console.log("✅ Step 1 completed - credentials retrieved")
                return result
            })

            // Create RealPage API instance for GL codes
            const glApi = new RealPageAPI(credentials.credentials as unknown as ApiCredential)

            // Step 2: Make API call to RealPage using XML
            const soapResponse = await step.run("call-realpage-api", async () => {
                console.log("📞 Step 2: Making API call to RealPage")
                
                const response = await glApi.getGLCodesList()
                
                if (!response) {
                    throw new Error("Failed to get GL codes from RealPage API")
                }

                console.log("✅ Step 2 completed - API call successful")
                return { response }
            })

            // Step 3: Parse XML response and handle pagination
            const allGLCodes = await step.run("parse-xml-response-with-pagination", async () => {
                console.log("🔍 Step 3: Parsing XML response with pagination")
                
                let allGlCodes: any[] = []
                let offset = 0
                const pageSize = 100
                let hasMorePages = true
                
                while (hasMorePages) {
                    console.log(`📄 Fetching page with offset ${offset}`)
                    
                    // Get page of GL codes
                    const pageResponse = await glApi.getGLCodesList(offset, pageSize)
                    
                    if (!pageResponse) {
                        throw new Error(`Failed to get GL codes page at offset ${offset}`)
                    }
                    
                    // Parse the page response
                    const parsedPage = await glApi.parseGLCodesFromResponse(pageResponse)
                    
                    console.log(`📊 Page ${offset/pageSize + 1}: ${parsedPage.glCodes.length} GL codes (${parsedPage.numRemaining} remaining)`)
                    
                    // Add GL codes from this page
                    allGlCodes = allGlCodes.concat(parsedPage.glCodes)
                    
                    // Check if there are more pages
                    hasMorePages = parsedPage.numRemaining > 0
                    offset += pageSize
                    
                    // Safety check to prevent infinite loops
                    if (offset > 10000) {
                        console.warn("⚠️ Reached maximum offset limit, stopping pagination")
                        break
                    }
                }
                
                console.log(`✅ Step 3 completed - parsed ${allGlCodes.length} total GL codes across all pages`)
                return { glCodes: allGlCodes }
            })

            // Step 4: Insert/Update into database (UPSERT - don't delete existing)
            const dbResults = await step.run("upsert-to-database", async () => {
                console.log("💾 Step 4: Upserting GL codes to database")
                
                let createdCount = 0
                let updatedCount = 0
                let errorCount = 0

                for (const glCode of allGLCodes.glCodes) {
                    try {
                        // Map fields from RealPage API response to our database schema
                        // The XML parsing returns ACCOUNTNO and TITLE
                        const glCodeNumber = glCode.ACCOUNTNO;
                        const glName = glCode.TITLE;
                        const glTitle = glCode.TITLE; // Using TITLE for both name and title

                        if (!glCodeNumber) {
                            console.warn("Skipping GL code without account number:", glCode);
                            continue;
                        }

                        // Upsert GL code (update if exists, create if not)
                        const result = await prisma.glAccount.upsert({
                            where: {
                                organizationId_glCode: {
                                    organizationId: organizationId,
                                    glCode: glCodeNumber
                                }
                            },
                            update: {
                                glName: glName,
                                glTitle: glTitle
                            },
                            create: {
                                organizationId: organizationId,
                                glCode: glCodeNumber,
                                glName: glName,
                                glTitle: glTitle
                            }
                        })

                        // Check if this was a create or update by checking if we get back the same data
                        // Since upsert doesn't easily tell us, we'll count all as updates for existing records
                        // The actual distinction isn't critical for our purposes
                        updatedCount++

                    } catch (error) {
                        console.error(`Error upserting GL code:`, error, glCode)
                        errorCount++
                    }
                }

                console.log(`✅ Step 4 completed - created: ${createdCount}, updated: ${updatedCount}, errors: ${errorCount}`)
                return { createdCount, updatedCount, errorCount }
            })

            // Step 5: Update sync status and create sync log
            const finalResults = await step.run("update-sync-status", async () => {
                console.log("📊 Step 5: Updating sync status and creating sync log")

                // Update organization sync status
                await prisma.organization.update({
                    where: { id: organizationId },
                    data: {
                        glCodesSyncStatus: 'completed',
                        lastGlCodesSyncAt: new Date()
                    }
                })

                // Create sync log
                await prisma.syncLog.create({
                    data: {
                        organizationId: organizationId,
                        syncType: 'glcodes',
                        status: 'success',
                        message: `Successfully synced ${dbResults.createdCount + dbResults.updatedCount} GL codes`,
                        recordsProcessed: dbResults.createdCount + dbResults.updatedCount,
                        errorDetails: dbResults.errorCount > 0 ? { errorCount: dbResults.errorCount } : undefined
                    }
                })

                console.log("✅ Step 5 completed - sync status updated and logged")
                return {
                    success: true,
                    createdCount: dbResults.createdCount,
                    updatedCount: dbResults.updatedCount,
                    errorCount: dbResults.errorCount
                }
            })

            console.log("🎉 GL codes sync completed successfully:", finalResults)
            return finalResults

        } catch (error) {
            console.error("❌ Error in GL codes sync:", error)

            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
            const errorStack = error instanceof Error ? error.stack : undefined

            // Update sync status to failed
            try {
                await prisma.organization.update({
                    where: { id: organizationId },
                    data: {
                        glCodesSyncStatus: 'failed',
                        lastGlCodesSyncAt: new Date()
                    }
                })

                // Create error sync log
                await prisma.syncLog.create({
                    data: {
                        organizationId: organizationId,
                        syncType: 'glcodes',
                        status: 'error',
                        message: `GL codes sync failed: ${errorMessage}`,
                        errorDetails: { error: errorMessage, stack: errorStack }
                    }
                })
            } catch (logError) {
                console.error("Failed to log sync error:", logError)
            }
            
            throw error
        }
    }
)

export const syncBudget = inngest.createFunction(
    { id: "sync-budget" },
    { event: "sync.budget" },
    async ({ event, step }) => {
        console.log("🚀 Starting sync budget function with event data:", event.data)
        console.log("📅 Event timestamp:", event.ts)
        console.log("🆔 Event ID:", event.id)
        
        const { organizationId, propertyId, locationId } = event.data

        try {
            // Step 1: Get API credentials and validate property
            const { credentials, property } = await step.run("get-credentials-and-property", async () => {
                console.log("📋 Step 1: Getting credentials and property data")
                console.log("Organization ID:", organizationId)
                console.log("Property ID:", propertyId)
                console.log("Location ID:", locationId)
                
                const apiCredential = await prisma.apiCredential.findFirst({
                    where: { 
                        organizationId: organizationId,
                        isActive: true 
                    }
                })

                console.log("API Credential found:", !!apiCredential)

                if (!apiCredential) {
                    throw new Error("No active API credentials found for organization")
                }

                const property = await prisma.property.findUnique({
                    where: { id: propertyId }
                })

                console.log("Property found:", !!property)

                if (!property) {
                    throw new Error("Property not found")
                }

                if (!property.locationId) {
                    throw new Error("Property does not have a location ID configured")
                }

                console.log("✅ Step 1 completed - credentials and property validated")
                return { credentials: apiCredential, property }
            })

            // Step 2: Get GL codes from database
            const glCodes = await step.run("get-gl-codes", async () => {
                console.log("📊 Step 2: Getting GL codes from database")

                const glAccounts = await prisma.glAccount.findMany({
                    where: { organizationId: organizationId }
                })

                if (glAccounts.length === 0) {
                    throw new Error("No GL codes found. Please sync GL codes first.")
                }

                const glCodeNumbers = glAccounts.map(account => account.glCode)
                console.log(`📊 Found ${glCodeNumbers.length} GL codes in database`)
                console.log("GL codes:", glCodeNumbers.slice(0, 10), glCodeNumbers.length > 10 ? `...and ${glCodeNumbers.length - 10} more` : '')

                console.log("✅ Step 2 completed - GL codes retrieved")
                return glCodeNumbers
            })

            // Step 3: Fetch budget data (YTD)
            const budgetDataYTD = await step.run("fetch-budget-data-ytd", async () => {
                console.log("📊 Step 3a: Fetching YTD budget data from RealPage API")

                const glApi = new RealPageAPI({
                    ...credentials,
                    createdAt: new Date(credentials.createdAt),
                    updatedAt: new Date(credentials.updatedAt),
                    lastUsedAt: credentials.lastUsedAt ? new Date(credentials.lastUsedAt) : null,
                    expiresAt: credentials.expiresAt ? new Date(credentials.expiresAt) : null
                })
                
                console.log(`🔍 Fetching YTD budget data for location ${locationId} with ${glCodes.length} GL codes`)
                const budgetResponse = await glApi.getBudgetData(glCodes, locationId, 'YTD')

                if (!budgetResponse) {
                    throw new Error("Failed to fetch YTD budget data from RealPage API")
                }

                const parsedBudget = await glApi.parseBudgetFromResponse(budgetResponse)
                console.log(`📊 Parsed ${parsedBudget.budgetData.length} YTD budget items`)

                console.log("✅ Step 3a completed - YTD budget data fetched and parsed")
                return parsedBudget.budgetData
            })

            // Step 4: Fetch budget data (Previous Month)
            const budgetDataMonthly = await step.run("fetch-budget-data-monthly", async () => {
                console.log("📊 Step 3b: Fetching previous month budget data from RealPage API")

                const glApi = new RealPageAPI({
                    ...credentials,
                    createdAt: new Date(credentials.createdAt),
                    updatedAt: new Date(credentials.updatedAt),
                    lastUsedAt: credentials.lastUsedAt ? new Date(credentials.lastUsedAt) : null,
                    expiresAt: credentials.expiresAt ? new Date(credentials.expiresAt) : null
                })
                
                console.log(`🔍 Fetching previous month budget data for location ${locationId} with ${glCodes.length} GL codes`)
                const budgetResponse = await glApi.getBudgetData(glCodes, locationId, 'MONTHLY')

                if (!budgetResponse) {
                    console.log("⚠️ Failed to fetch previous month budget data, continuing with YTD only")
                    return []
                }

                const parsedBudget = await glApi.parseBudgetFromResponse(budgetResponse)
                console.log(`📊 Parsed ${parsedBudget.budgetData.length} previous month budget items`)

                console.log("✅ Step 3b completed - previous month budget data fetched and parsed")
                return parsedBudget.budgetData
            })

            // Step 5: Fetch actual spend data (YTD)
            const actualSpendDataYTD = await step.run("fetch-actual-spend-data-ytd", async () => {
                console.log("📊 Step 4a: Fetching YTD actual spend data from RealPage API")

                const glApi = new RealPageAPI({
                    ...credentials,
                    createdAt: new Date(credentials.createdAt),
                    updatedAt: new Date(credentials.updatedAt),
                    lastUsedAt: credentials.lastUsedAt ? new Date(credentials.lastUsedAt) : null,
                    expiresAt: credentials.expiresAt ? new Date(credentials.expiresAt) : null
                })
                
                console.log(`🔍 Fetching YTD actual spend data for location ${locationId} with ${glCodes.length} GL codes`)
                const actualSpendResponse = await glApi.getActualSpendData(glCodes, locationId, 'YTD')

                if (!actualSpendResponse) {
                    throw new Error("Failed to fetch YTD actual spend data from RealPage API")
                }

                const parsedActualSpend = await glApi.parseActualSpendFromResponse(actualSpendResponse)
                console.log(`📊 Parsed ${parsedActualSpend.actualSpendData.length} YTD actual spend items`)

                console.log("✅ Step 4a completed - YTD actual spend data fetched and parsed")
                return parsedActualSpend.actualSpendData
            })

            // Step 6: Fetch actual spend data (Previous Month)
            const actualSpendDataMonthly = await step.run("fetch-actual-spend-data-monthly", async () => {
                console.log("📊 Step 4b: Fetching previous month actual spend data from RealPage API")

                const glApi = new RealPageAPI({
                    ...credentials,
                    createdAt: new Date(credentials.createdAt),
                    updatedAt: new Date(credentials.updatedAt),
                    lastUsedAt: credentials.lastUsedAt ? new Date(credentials.lastUsedAt) : null,
                    expiresAt: credentials.expiresAt ? new Date(credentials.expiresAt) : null
                })
                
                console.log(`🔍 Fetching previous month actual spend data for location ${locationId} with ${glCodes.length} GL codes`)
                const actualSpendResponse = await glApi.getActualSpendData(glCodes, locationId, 'MONTHLY')

                if (!actualSpendResponse) {
                    console.log("⚠️ Failed to fetch previous month actual spend data, continuing with YTD only")
                    return []
                }

                const parsedActualSpend = await glApi.parseActualSpendFromResponse(actualSpendResponse)
                console.log(`📊 Parsed ${parsedActualSpend.actualSpendData.length} previous month actual spend items`)

                console.log("✅ Step 4b completed - previous month actual spend data fetched and parsed")
                return parsedActualSpend.actualSpendData
            })

            // Step 5: Process and save budget data to database
            const dbResults = await step.run("save-budget-data", async () => {
                console.log("💾 Step 5: Saving budget data to database")

                let budgetCreatedCount = 0
                let budgetUpdatedCount = 0
                let actualCreatedCount = 0
                let actualUpdatedCount = 0
                let errorCount = 0

                const currentDate = new Date()
                const syncDate = new Date()

                // Process YTD budget data
                const ytdPeriodStart = startOfYear(currentDate)
                const ytdPeriodEnd = endOfMonth(subMonths(currentDate, 1)) // End of previous month
                
                for (const budget of budgetDataYTD) {
                    try {
                        const glCode = budget.ACCT_NO || budget.ACCOUNTNO
                        const amount = budget['SUM.AMOUNT'] || budget.AMOUNT || budget.SUM_AMOUNT || 0

                        if (!glCode) {
                            console.warn("Skipping budget item without GL code:", budget)
                            continue
                        }

                        // Find the GL account
                        const glAccount = await prisma.glAccount.findFirst({
                            where: {
                                organizationId: organizationId,
                                glCode: glCode
                            }
                        })

                        if (!glAccount) {
                            console.warn(`GL account not found for code ${glCode}, skipping budget item`)
                            continue
                        }

                        // Find existing YTD budget data
                        const existingBudget = await prisma.budgetData.findFirst({
                            where: {
                                propertyId: propertyId,
                                glAccountId: glAccount.id,
                                periodType: 'ytd'
                            }
                        });

                        if (existingBudget) {
                            // Update existing budget data
                            await prisma.budgetData.update({
                                where: { id: existingBudget.id },
                                data: {
                                    budgetAmount: parseFloat(amount.toString()) || 0,
                                    periodStart: ytdPeriodStart,
                                    periodEnd: ytdPeriodEnd,
                                    syncDate: syncDate
                                }
                            });
                        } else {
                            // Create new budget data
                            await prisma.budgetData.create({
                                data: {
                                    propertyId: propertyId,
                                    glAccountId: glAccount.id,
                                    periodType: 'ytd',
                                    periodStart: ytdPeriodStart,
                                    periodEnd: ytdPeriodEnd,
                                    budgetAmount: parseFloat(amount.toString()) || 0,
                                    syncDate: syncDate
                                }
                            });
                        }

                        budgetUpdatedCount++

                    } catch (error) {
                        console.error(`Error saving YTD budget item:`, error, budget)
                        errorCount++
                    }
                }

                // Process Monthly budget data
                const monthlyPeriodStart = startOfMonth(currentDate)
                const monthlyPeriodEnd = currentDate // Use current date, not end of month
                
                for (const budget of budgetDataMonthly) {
                    try {
                        const glCode = budget.ACCT_NO || budget.ACCOUNTNO
                        const amount = budget['SUM.AMOUNT'] || budget.AMOUNT || budget.SUM_AMOUNT || 0

                        if (!glCode) {
                            console.warn("Skipping monthly budget item without GL code:", budget)
                            continue
                        }

                        // Find the GL account
                        const glAccount = await prisma.glAccount.findFirst({
                            where: {
                                organizationId: organizationId,
                                glCode: glCode
                            }
                        })

                        if (!glAccount) {
                            console.warn(`GL account not found for code ${glCode}, skipping monthly budget item`)
                            continue
                        }

                        // Find existing monthly budget data
                        const existingMonthlyBudget = await prisma.budgetData.findFirst({
                            where: {
                                propertyId: propertyId,
                                glAccountId: glAccount.id,
                                periodType: 'monthly'
                            }
                        });

                        if (existingMonthlyBudget) {
                            // Update existing budget data
                            await prisma.budgetData.update({
                                where: { id: existingMonthlyBudget.id },
                                data: {
                                    budgetAmount: parseFloat(amount.toString()) || 0,
                                    periodStart: monthlyPeriodStart,
                                    periodEnd: monthlyPeriodEnd,
                                    syncDate: syncDate
                                }
                            });
                        } else {
                            // Create new budget data
                            await prisma.budgetData.create({
                                data: {
                                    propertyId: propertyId,
                                    glAccountId: glAccount.id,
                                    periodType: 'monthly',
                                    periodStart: monthlyPeriodStart,
                                    periodEnd: monthlyPeriodEnd,
                                    budgetAmount: parseFloat(amount.toString()) || 0,
                                    syncDate: syncDate
                                }
                            });
                        }

                        budgetUpdatedCount++

                    } catch (error) {
                        console.error(`Error saving monthly budget item:`, error, budget)
                        errorCount++
                    }
                }

                // Process YTD actual spend data
                for (const actualSpend of actualSpendDataYTD) {
                    try {
                        const glCode = actualSpend.ACCOUNTNO || actualSpend.ACCT_NO
                        const amount = actualSpend['SUM.AMOUNT'] || actualSpend.AMOUNT || actualSpend['SUM.TR_AMOUNT'] || actualSpend.TR_AMOUNT || 0

                        if (!glCode) {
                            console.warn("Skipping actual spend item without GL code:", actualSpend)
                            continue
                        }

                        // Find the GL account
                        const glAccount = await prisma.glAccount.findFirst({
                            where: {
                                organizationId: organizationId,
                                glCode: glCode
                            }
                        })

                        if (!glAccount) {
                            console.warn(`GL account not found for code ${glCode}, skipping actual spend item`)
                            continue
                        }

                        // Find existing YTD actual spend data
                        const existingActualSpend = await prisma.actualSpend.findFirst({
                            where: {
                                propertyId: propertyId,
                                glAccountId: glAccount.id,
                                periodType: 'ytd'
                            }
                        });

                        if (existingActualSpend) {
                            // Update existing actual spend data
                            await prisma.actualSpend.update({
                                where: { id: existingActualSpend.id },
                                data: {
                                    actualAmount: parseFloat(amount.toString()) || 0,
                                    periodStart: ytdPeriodStart,
                                    periodEnd: ytdPeriodEnd,
                                    syncDate: syncDate
                                }
                            });
                        } else {
                            // Create new actual spend data
                            await prisma.actualSpend.create({
                                data: {
                                    propertyId: propertyId,
                                    glAccountId: glAccount.id,
                                    periodType: 'ytd',
                                    periodStart: ytdPeriodStart,
                                    periodEnd: ytdPeriodEnd,
                                    actualAmount: parseFloat(amount.toString()) || 0,
                                    syncDate: syncDate
                                }
                            });
                        }

                        actualUpdatedCount++

                    } catch (error) {
                        console.error(`Error saving YTD actual spend item:`, error, actualSpend)
                        errorCount++
                    }
                }

                // Process Monthly actual spend data
                for (const actualSpend of actualSpendDataMonthly) {
                    try {
                        const glCode = actualSpend.ACCOUNTNO || actualSpend.ACCT_NO
                        const amount = actualSpend['SUM.AMOUNT'] || actualSpend.AMOUNT || actualSpend['SUM.TR_AMOUNT'] || actualSpend.TR_AMOUNT || 0

                        if (!glCode) {
                            console.warn("Skipping monthly actual spend item without GL code:", actualSpend)
                            continue
                        }

                        // Find the GL account
                        const glAccount = await prisma.glAccount.findFirst({
                            where: {
                                organizationId: organizationId,
                                glCode: glCode
                            }
                        })

                        if (!glAccount) {
                            console.warn(`GL account not found for code ${glCode}, skipping monthly actual spend item`)
                            continue
                        }

                        // Find existing monthly actual spend data
                        const existingMonthlyActualSpend = await prisma.actualSpend.findFirst({
                            where: {
                                propertyId: propertyId,
                                glAccountId: glAccount.id,
                                periodType: 'monthly'
                            }
                        });

                        if (existingMonthlyActualSpend) {
                            // Update existing actual spend data
                            await prisma.actualSpend.update({
                                where: { id: existingMonthlyActualSpend.id },
                                data: {
                                    actualAmount: parseFloat(amount.toString()) || 0,
                                    periodStart: monthlyPeriodStart,
                                    periodEnd: monthlyPeriodEnd,
                                    syncDate: syncDate
                                }
                            });
                        } else {
                            // Create new actual spend data
                            await prisma.actualSpend.create({
                                data: {
                                    propertyId: propertyId,
                                    glAccountId: glAccount.id,
                                    periodType: 'monthly',
                                    periodStart: monthlyPeriodStart,
                                    periodEnd: monthlyPeriodEnd,
                                    actualAmount: parseFloat(amount.toString()) || 0,
                                    syncDate: syncDate
                                }
                            });
                        }

                        actualUpdatedCount++

                    } catch (error) {
                        console.error(`Error saving monthly actual spend item:`, error, actualSpend)
                        errorCount++
                    }
                }

                console.log(`✅ Step 5 completed - budget: ${budgetUpdatedCount}, actual: ${actualUpdatedCount}, errors: ${errorCount}`)
                return { budgetCreatedCount, budgetUpdatedCount, actualCreatedCount, actualUpdatedCount, errorCount }
            })

            // Step 6: Update sync status and create sync log
            const finalResults = await step.run("update-sync-status", async () => {
                console.log("📊 Step 6: Updating sync status and creating sync log")

                // Update property budget sync status
                await prisma.property.update({
                    where: { id: propertyId },
                    data: {
                        budgetSyncStatus: 'completed',
                        lastBudgetSyncAt: new Date()
                    }
                })

                // Send webhook to broadcast budget sync completion to frontend
                try {
                    await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/organization/properties/sync-status/webhook`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            propertyId: propertyId,
                            syncType: 'budget',
                            status: 'completed',
                            data: {
                                budgetItemsProcessed: dbResults.budgetUpdatedCount,
                                actualSpendItemsProcessed: dbResults.actualUpdatedCount,
                                lastBudgetSyncAt: new Date().toISOString()
                            }
                        })
                    })
                    console.log("✅ Budget sync completion webhook sent to frontend")
                } catch (webhookError) {
                    console.error("❌ Budget sync webhook error:", webhookError)
                }

                // Create sync log
                await prisma.syncLog.create({
                    data: {
                        organizationId: organizationId,
                        propertyId: propertyId,
                        syncType: 'budget',
                        status: 'success',
                        message: `Successfully synced ${dbResults.budgetUpdatedCount} budget items and ${dbResults.actualUpdatedCount} actual spend items`,
                        recordsProcessed: dbResults.budgetUpdatedCount + dbResults.actualUpdatedCount,
                        errorDetails: dbResults.errorCount > 0 ? { errorCount: dbResults.errorCount } : undefined
                    }
                })

                console.log("✅ Step 6 completed - sync status updated and logged")
                return {
                    success: true,
                    budgetItemsProcessed: dbResults.budgetUpdatedCount,
                    actualSpendItemsProcessed: dbResults.actualUpdatedCount,
                    errorCount: dbResults.errorCount
                }
            })

            console.log("🎉 Budget sync completed successfully:", finalResults)
            return finalResults

        } catch (error) {
            console.error("❌ Error in budget sync:", error)

            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
            const errorStack = error instanceof Error ? error.stack : undefined

            // Update property sync status to failed
            try {
                await prisma.property.update({
                    where: { id: propertyId },
                    data: {
                        budgetSyncStatus: 'failed',
                        lastBudgetSyncAt: new Date()
                    }
                })

                // Send webhook to broadcast budget sync failure to frontend
                try {
                    await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/organization/properties/sync-status/webhook`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            propertyId: propertyId,
                            syncType: 'budget',
                            status: 'failed',
                            data: {
                                error: error instanceof Error ? error.message : 'Unknown error',
                                lastBudgetSyncAt: new Date().toISOString()
                            }
                        })
                    })
                    console.log("✅ Budget sync failure webhook sent to frontend")
                } catch (webhookError) {
                    console.error("❌ Budget sync failure webhook error:", webhookError)
                }

                // Create error sync log
                await prisma.syncLog.create({
                    data: {
                        organizationId: organizationId,
                        propertyId: propertyId,
                        syncType: 'budget',
                        status: 'error',
                        message: `Budget sync failed: ${errorMessage}`,
                        errorDetails: { error: errorMessage, stack: errorStack }
                    }
                })
            } catch (logError) {
                console.error("Failed to log budget sync error:", logError)
            }
            
            throw error
        }
    }
)
