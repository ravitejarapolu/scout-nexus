import { NextRequest, NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    console.log('📡 Webhook received:', JSON.stringify(body, null, 2))
    
    // Handle Inngest webhook events
    if (body.event && body.event.name === "sync.units") {
      const { organizationId, propertyId } = body.event.data
      const eventStatus = body.event.status || 'completed' // 'completed', 'failed', 'cancelled'
      
      console.log(`📡 Processing sync.units event for property ${propertyId} with status: ${eventStatus}`)
      
      // Update property sync status and unit count
      const property = await prisma.property.findUnique({
        where: { id: propertyId },
        include: {
          _count: {
            select: {
              units: true
            }
          }
        }
      })
      
      if (property) {
        let syncStatus = 'completed'
        
        // Handle different event statuses
        if (eventStatus === 'failed' || eventStatus === 'cancelled') {
          syncStatus = 'failed'
        } else if (eventStatus === 'completed') {
          syncStatus = 'completed'
        } else {
          // Default to idle if status is unknown
          syncStatus = 'idle'
        }
        
        await prisma.property.update({
          where: { id: propertyId },
          data: {
            syncStatus: syncStatus,
            lastSyncAt: syncStatus === 'completed' ? new Date() : property.lastSyncAt
          }
        })
        
        console.log(`✅ Webhook: Updated property ${propertyId} sync status to ${syncStatus}`)
      }
    }

    // Handle GL codes sync completion
    if (body.event && body.event.name === "sync.glcodes") {
      const { organizationId } = body.event.data
      
      // Update organization GL codes sync status and count
      const organization = await prisma.organization.findUnique({
        where: { id: organizationId },
        include: {
          _count: {
            select: {
              glAccounts: true
            }
          }
        }
      })
      
      if (organization) {
        await prisma.organization.update({
          where: { id: organizationId },
          data: {
            glCodesSyncStatus: 'completed',
            lastGlCodesSyncAt: new Date()
          }
        })
        
        console.log(`✅ Webhook: Updated organization ${organizationId} GL codes sync status to completed`)
      }
    }

    // Handle budget sync completion
    if (body.event && body.event.name === "sync.budget") {
      const { organizationId, propertyId } = body.event.data
      const eventStatus = body.event.status || 'completed' // 'completed', 'failed', 'cancelled'
      
      console.log(`📡 Processing sync.budget event for property ${propertyId} with status: ${eventStatus}`)
      
      // Update property budget sync status
      const property = await prisma.property.findUnique({
        where: { id: propertyId }
      })
      
      if (property) {
        let syncStatus = 'completed'
        
        // Handle different event statuses
        if (eventStatus === 'failed' || eventStatus === 'cancelled') {
          syncStatus = 'failed'
        } else if (eventStatus === 'completed') {
          syncStatus = 'completed'
        } else {
          // Default to idle if status is unknown
          syncStatus = 'idle'
        }
        
        await prisma.property.update({
          where: { id: propertyId },
          data: {
            budgetSyncStatus: syncStatus,
            lastBudgetSyncAt: syncStatus === 'completed' ? new Date() : property.lastBudgetSyncAt
          }
        })
        
        console.log(`✅ Webhook: Updated property ${propertyId} budget sync status to ${syncStatus}`)
      }
    }
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Webhook error:", error)
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
} 