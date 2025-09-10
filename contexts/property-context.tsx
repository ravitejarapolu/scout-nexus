"use client"

import React, { createContext, useContext, useState, useEffect } from 'react'
import { usePropertiesLazy } from '@/hooks/use-properties-lazy'

interface Property {
  id: string
  locationId: string
  name: string
  address: string
  units: number
  city?: string
  state?: string
  zip?: string
}

interface PropertyContextType {
  selectedProperty: Property | null
  setSelectedProperty: (property: Property) => void
  properties: Property[]
  loading: boolean
  error: any
}

const PropertyContext = createContext<PropertyContextType | undefined>(undefined)

export function PropertyProvider({ children }: { children: React.ReactNode }) {
  const { data: propertiesData = [], isLoading, error } = usePropertiesLazy()
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null)

  // Transform the property data to match the expected format
  const properties: Property[] = propertiesData.map((prop: any) => ({
    id: prop.id,
    locationId: prop.locationId,
    name: prop.propertyName || prop.name,
    address: [prop.adr1, prop.adr2, prop.city, prop.state, prop.zip]
      .filter(Boolean)
      .join(', ') || 'No address',
    units: prop.unitCount || 0,
    city: prop.city,
    state: prop.state,
    zip: prop.zip,
  }))

  // Set initial property or restore from localStorage
  useEffect(() => {
    if (properties.length > 0 && !selectedProperty) {
      const savedPropertyId = localStorage.getItem('selectedPropertyId')
      const savedProperty = properties.find(p => p.id === savedPropertyId)
      
      if (savedProperty) {
        setSelectedProperty(savedProperty)
      } else {
        setSelectedProperty(properties[0])
      }
    }
  }, [properties, selectedProperty])

  // Save selected property to localStorage
  const handleSetSelectedProperty = (property: Property) => {
    setSelectedProperty(property)
    localStorage.setItem('selectedPropertyId', property.id)
  }

  return (
    <PropertyContext.Provider 
      value={{ 
        selectedProperty, 
        setSelectedProperty: handleSetSelectedProperty, 
        properties,
        loading: isLoading,
        error
      }}
    >
      {children}
    </PropertyContext.Provider>
  )
}

export function useProperty() {
  const context = useContext(PropertyContext)
  if (!context) {
    throw new Error('useProperty must be used within a PropertyProvider')
  }
  return context
}
