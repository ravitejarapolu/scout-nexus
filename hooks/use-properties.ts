import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Property } from '@/components/organization/property-table/property-schema'

// API functions
const fetchProperties = async (): Promise<Property[]> => {
  const response = await fetch('/api/organization/properties')
  if (!response.ok) {
    throw new Error('Failed to fetch properties')
  }
  const data = await response.json()
  return data.properties || []
}

const updateProperty = async ({ id, data }: { id: string; data: Partial<Property> }): Promise<void> => {
  const response = await fetch(`/api/organization/properties/${id}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
  
  if (!response.ok) {
    throw new Error('Failed to update property')
  }
}

const deleteProperty = async (id: string): Promise<void> => {
  const response = await fetch(`/api/organization/properties/${id}`, {
    method: 'DELETE',
  })
  
  if (!response.ok) {
    throw new Error('Failed to delete property')
  }
}

const syncProperty = async (id: string): Promise<void> => {
  const response = await fetch(`/api/organization/properties/${id}/sync`, {
    method: 'POST',
  })
  
  if (!response.ok) {
    throw new Error('Failed to sync property')
  }
}

const syncUnits = async ({ propertyId }: { propertyId: string }): Promise<void> => {
  const response = await fetch(`/api/organization/properties/${propertyId}/sync-units`, {
    method: 'POST',
  })
  
  if (!response.ok) {
    throw new Error('Failed to sync units')
  }
}

// Query keys
export const propertyKeys = {
  all: ['properties'] as const,
  lists: () => [...propertyKeys.all, 'list'] as const,
  list: (filters: string) => [...propertyKeys.lists(), { filters }] as const,
  details: () => [...propertyKeys.all, 'detail'] as const,
  detail: (id: string) => [...propertyKeys.details(), id] as const,
}

// Custom hooks
export const useProperties = () => {
  return useQuery({
    queryKey: propertyKeys.lists(),
    queryFn: fetchProperties,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
    retry: 1, // Only retry once to avoid spamming
    retryDelay: 1000, // Wait 1 second before retry
    refetchOnWindowFocus: false, // Don't refetch on window focus
    refetchOnMount: false, // Don't refetch on mount if data exists
  })
}

export const useUpdateProperty = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: updateProperty,
    onSuccess: () => {
      // Invalidate and refetch properties
      queryClient.invalidateQueries({ queryKey: propertyKeys.lists() })
    },
    onError: (error) => {
      console.error('Failed to update property:', error)
    },
  })
}

export const useDeleteProperty = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: deleteProperty,
    onSuccess: () => {
      // Invalidate and refetch properties
      queryClient.invalidateQueries({ queryKey: propertyKeys.lists() })
    },
    onError: (error) => {
      console.error('Failed to delete property:', error)
    },
  })
}

export const useSyncProperty = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: syncProperty,
    onSuccess: () => {
      // Invalidate and refetch properties
      queryClient.invalidateQueries({ queryKey: propertyKeys.lists() })
    },
    onError: (error) => {
      console.error('Failed to sync property:', error)
    },
  })
} 

export const useSyncUnits = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: syncUnits,
    onSuccess: () => {
      // Invalidate and refetch properties to update unit counts
      queryClient.invalidateQueries({ queryKey: propertyKeys.lists() })
    },
    onError: (error) => {
      console.error('Failed to sync units:', error)
    },
  })
} 