import { NextRequest, NextResponse } from "next/server"
import { 
    authenticateWithRole, 
    ensureOrganization, 
    getPrisma, 
    cleanup 
} from "@/lib/workos-auth"

export async function GET(request: NextRequest) {
  try {
    // Authenticate user with org-admin role
    const { user, organizationId, organization } = await authenticateWithRole(
      request, 
      ['org-admin']
    )

    // Ensure organization exists
    const org = organization || await ensureOrganization(organizationId!)
    const prisma = getPrisma()

    // Fetch GL codes from database
    const glAccounts = await prisma.glAccount.findMany({
      where: { organizationId: org.id },
      orderBy: { glCode: 'asc' }
    })

    const glCodes = glAccounts.map(account => ({
      id: account.id,
      name: account.glName || account.glCode,
      accountNumber: account.glCode
    }))

    return NextResponse.json({
      success: true,
      glCodes: glCodes,
      syncStatus: org.glCodesSyncStatus,
      lastSyncAt: org.lastGlCodesSyncAt
    })
  } catch (error) {
    console.error('Error fetching GL codes:', error)
    
    // Handle authentication errors
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: "Insufficient permissions to view GL codes" },
        { status: 403 }
      )
    }
    
    return NextResponse.json(
      { error: "Failed to fetch GL codes" },
      { status: 500 }
    )
  } finally {
    await cleanup()
  }
}

export async function POST(request: NextRequest) {
  try {
    // Authenticate user with org-admin role
    const { user, organizationId, organization } = await authenticateWithRole(
      request, 
      ['org-admin']
    )

    const body = await request.json()
    const { name, accountNumber } = body

    if (!name || !accountNumber) {
      return NextResponse.json(
        { error: "Name and account number are required" },
        { status: 400 }
      )
    }

    // Ensure organization exists
    const org = organization || await ensureOrganization(organizationId!)
    const prisma = getPrisma()

    // Create GL code in database
    const glAccount = await prisma.glAccount.create({
      data: {
        organizationId: org.id,
        glCode: accountNumber,
        glName: name
      }
    })

    const newGlCode = {
      id: glAccount.id,
      name: glAccount.glName || glAccount.glCode,
      accountNumber: glAccount.glCode
    }

    return NextResponse.json({
      success: true,
      glCode: newGlCode
    })
  } catch (error) {
    console.error('Error creating GL code:', error)
    
    // Handle authentication errors
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: "Insufficient permissions to create GL codes" },
        { status: 403 }
      )
    }
    
    return NextResponse.json(
      { error: "Failed to create GL code" },
      { status: 500 }
    )
  } finally {
    await cleanup()
  }
} 