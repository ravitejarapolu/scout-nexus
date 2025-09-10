import { useQuery } from '@tanstack/react-query'
import { Property } from '@/components/organization/property-table/property-schema'

// API functions
const fetchProperties = async (): Promise<Property[]> => {
  try {
    const response = await fetch('/api/organization/properties')
    if (!response.ok) {
      // If 403 or 401, don't throw - just return empty
      if (response.status === 403 || response.status === 401) {
        console.log('User does not have permission to access properties')
        return []
      }
      throw new Error('Failed to fetch properties')
    }
    const data = await response.json()
    return data.properties || []
  } catch (error) {
    console.error('Error fetching properties:', error)
    return [] // Return empty array on error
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

// Hook that fetches properties - needed for PropertySwitcher in sidebar
export const usePropertiesLazy = () => {
  return useQuery({
    queryKey: propertyKeys.lists(),
    queryFn: fetchProperties,
    enabled: true, // Always fetch since PropertySwitcher is visible on all pages
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: false, // Don't retry on error
    refetchOnWindowFocus: false, // Don't refetch on window focus
    refetchOnMount: false, // Don't refetch on mount if data exists
  })
}

// Export the same interface as use-properties.ts for compatibility
export const useProperties = usePropertiesLazy
