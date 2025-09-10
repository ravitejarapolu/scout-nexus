import { NextRequest, NextResponse } from 'next/server'
import { authkit } from '@workos-inc/authkit-nextjs'
import { getPrisma, cleanup } from '@/lib/workos-auth'

export async function GET(request: NextRequest) {
  try {
    // Get authenticated user from WorkOS
    const { session } = await authkit(request)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const user = session.user
    const userId = user.id

    const prisma = getPrisma()

    // Get all active user-property assignments for this user
    const userProperties = await prisma.userProperty.findMany({
      where: {
        userId,
        isActive: true
      },
      include: {
        property: {
          select: {
            id: true,
            propertyName: true,
            locationId: true,
            rpId: true,
            siteId: true,
            adr1: true,
            city: true,
            state: true,
            zip: true,
            isActive: true
          }
        }
      },
      orderBy: {
        assignedAt: 'desc'
      }
    })

    // Transform the data to include property details
    const properties = userProperties.map(up => ({
      id: up.property.id,
      propertyName: up.property.propertyName,
      locationId: up.property.locationId,
      rpId: up.property.rpId,
      siteId: up.property.siteId,
      address: up.property.adr1,
      city: up.property.city,
      state: up.property.state,
      zip: up.property.zip,
      isActive: up.property.isActive,
      assignedAt: up.assignedAt.toISOString()
    }))

    return NextResponse.json({
      success: true,
      properties
    })

  } catch (error) {
    console.error('Error fetching user properties:', error)
    
    return NextResponse.json(
      { error: 'Internal server error while fetching user properties' },
      { status: 500 }
    )
  } finally {
    await cleanup()
  }
}
