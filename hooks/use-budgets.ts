import { useQuery } from '@tanstack/react-query'
import { Budget } from '@/components/organization/budgets/budget-schema'

interface UseBudgetsOptions {
  propertyId: string
}

export function useBudgets(propertyId: string) {
  return useQuery({
    queryKey: ['budgets', propertyId],
    queryFn: async (): Promise<Budget[]> => {
      const response = await fetch(`/api/organization/properties/${propertyId}/budgets`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch budgets')
      }
      
      const data = await response.json()
      
      // Transform the data to match our schema
      return data.map((budget: any) => ({
        id: budget.id,
        propertyId: budget.propertyId,
        glAccountId: budget.glAccountId,
        glCode: budget.glAccount?.glCode || 'N/A',
        glAccountTitle: budget.glAccount?.title || 'N/A',
        periodType: budget.periodType,
        periodStart: new Date(budget.periodStart),
        periodEnd: new Date(budget.periodEnd),
        budgetAmount: budget.budgetAmount,
        actualAmount: budget.actualAmount,
        variance: budget.variance,
        variancePercentage: budget.variancePercentage,
        isOverBudget: budget.isOverBudget,
        syncDate: new Date(budget.syncDate),
        createdAt: new Date(budget.createdAt),
        updatedAt: new Date(budget.updatedAt),
      }))
    },
    enabled: !!propertyId,
  })
} 