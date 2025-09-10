import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Unit } from "@/components/organization/units/units-schema"

// API functions
const fetchUnits = async (propertyId: string): Promise<Unit[]> => {
  const response = await fetch(`/api/organization/properties/${propertyId}/units`)
  if (!response.ok) {
    throw new Error("Failed to fetch units")
  }
  const data = await response.json()
  return data.units || []
}

const updateUnit = async ({ id, data }: { id: string; data: Partial<Unit> }): Promise<Unit> => {
  const response = await fetch(`/api/organization/units/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    throw new Error("Failed to update unit")
  }
  return response.json()
}

const deleteUnit = async (id: string): Promise<void> => {
  const response = await fetch(`/api/organization/units/${id}`, {
    method: "DELETE",
  })
  if (!response.ok) {
    throw new Error("Failed to delete unit")
  }
}

const syncUnit = async (id: string): Promise<Unit> => {
  const response = await fetch(`/api/organization/units/${id}/sync`, {
    method: "POST",
  })
  if (!response.ok) {
    throw new Error("Failed to sync unit")
  }
  return response.json()
}

// Query keys
const unitKeys = {
  all: ["units"] as const,
  lists: () => [...unitKeys.all, "list"] as const,
  list: (propertyId: string) => [...unitKeys.lists(), propertyId] as const,
  details: () => [...unitKeys.all, "detail"] as const,
  detail: (id: string) => [...unitKeys.details(), id] as const,
}

// Hooks
export const useUnits = (propertyId: string) => {
  return useQuery({
    queryKey: unitKeys.list(propertyId),
    queryFn: () => fetchUnits(propertyId),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  })
}

export const useUpdateUnit = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: updateUnit,
    onSuccess: (updatedUnit) => {
      // Invalidate and refetch units lists
      queryClient.invalidateQueries({ queryKey: unitKeys.lists() })
      
      // Update the specific unit in cache
      queryClient.setQueryData(
        unitKeys.detail(updatedUnit.id),
        updatedUnit
      )
    },
  })
}

export const useDeleteUnit = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: deleteUnit,
    onSuccess: (_, deletedUnitId) => {
      // Invalidate and refetch units lists
      queryClient.invalidateQueries({ queryKey: unitKeys.lists() })
      
      // Remove the specific unit from cache
      queryClient.removeQueries({ queryKey: unitKeys.detail(deletedUnitId) })
    },
  })
}

export const useSyncUnit = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: syncUnit,
    onSuccess: (syncedUnit) => {
      // Invalidate and refetch units lists
      queryClient.invalidateQueries({ queryKey: unitKeys.lists() })
      
      // Update the specific unit in cache
      queryClient.setQueryData(
        unitKeys.detail(syncedUnit.id),
        syncedUnit
      )
    },
  })
} 