import { NextRequest, NextResponse } from 'next/server'
import { 
    authenticateWithRole, 
    getPrisma, 
    cleanup 
} from '@/lib/workos-auth'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Authenticate user with org-admin role
    const { user, organizationId, organization } = await authenticateWithRole(
      request, 
      ['org-admin']
    )

    const propertyId = params.id
    const prisma = getPrisma()

    // Fetch budgets with GL account details and actual spend data
    const budgets = await prisma.budgetData.findMany({
      where: {
        propertyId: propertyId,
      },
      include: {
        glAccount: {
          select: {
            id: true,
            glCode: true,
            glTitle: true,
          }
        }
      },
      orderBy: [
        { periodType: 'asc' },
        { glAccount: { glCode: 'asc' } }
      ]
    })

    // Fetch actual spend data for the same property and GL accounts
    const actualSpend = await prisma.actualSpend.findMany({
      where: {
        propertyId: propertyId,
      },
      select: {
        glAccountId: true,
        periodType: true,
        actualAmount: true,
      }
    })

    // Create a map of actual spend data by GL account and period type
    const actualSpendMap = new Map()
    actualSpend.forEach(spend => {
      const key = `${spend.glAccountId}-${spend.periodType}`
      actualSpendMap.set(key, spend.actualAmount)
    })

    // Transform the data to include calculated fields
    const transformedBudgets = budgets.map(budget => {
      const budgetAmount = budget.budgetAmount ? Number(budget.budgetAmount) : 0
      const key = `${budget.glAccountId}-${budget.periodType}`
      const actualAmount = actualSpendMap.get(key) ? Number(actualSpendMap.get(key)) : 0
      const variance = actualAmount - budgetAmount
      const variancePercentage = budgetAmount > 0 ? (variance / budgetAmount) * 100 : 0
      const isOverBudget = variance > 0

      return {
        id: budget.id,
        propertyId: budget.propertyId,
        glAccountId: budget.glAccountId,
        glAccount: {
          id: budget.glAccount.id,
          glCode: budget.glAccount.glCode,
          title: budget.glAccount.glTitle,
        },
        periodType: budget.periodType,
        periodStart: budget.periodStart,
        periodEnd: budget.periodEnd,
        budgetAmount: budgetAmount,
        actualAmount: actualAmount,
        variance,
        variancePercentage,
        isOverBudget,
        syncDate: budget.syncDate,
        createdAt: budget.createdAt,
        updatedAt: budget.syncDate, // Use syncDate as updatedAt since we don't have updatedAt
      }
    })

    return NextResponse.json(transformedBudgets)
  } catch (error) {
    console.error('Error fetching budgets:', error)
    
    // Handle authentication errors
    if (error instanceof Error && error.message.includes('Unauthorized')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    if (error instanceof Error && error.message.includes('Insufficient permissions')) {
      return NextResponse.json(
        { error: 'Insufficient permissions to view budgets' },
        { status: 403 }
      )
    }
    
    return NextResponse.json(
      { error: 'Failed to fetch budgets' },
      { status: 500 }
    )
  } finally {
    await cleanup()
  }
} 