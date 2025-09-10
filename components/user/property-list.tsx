"use client"

import { useUserProperties } from '@/hooks/use-user-properties'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Building2, MapPin, Calendar, CheckCircle, XCircle } from 'lucide-react'

export const PropertyList = () => {
  const { userProperties, loading, error } = useUserProperties()

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>My Properties</CardTitle>
          <CardDescription>Loading your properties...</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>My Properties</CardTitle>
          <CardDescription className="text-destructive">Error: {error}</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (userProperties.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>My Properties</CardTitle>
          <CardDescription>No properties assigned to you yet</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Building2 className="mx-auto h-12 w-12 mb-4 opacity-50" />
            <p>You don't have access to any properties</p>
            <p className="text-sm">Contact your organization administrator to get access</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">My Properties</h2>
        <p className="text-muted-foreground">
          Properties you have access to ({userProperties.length})
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {userProperties.map((property) => (
          <Card key={property.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">{property.propertyName}</CardTitle>
                </div>
                <Badge variant={property.isActive ? "default" : "secondary"}>
                  {property.isActive ? (
                    <CheckCircle className="h-3 w-3 mr-1" />
                  ) : (
                    <XCircle className="h-3 w-3 mr-1" />
                  )}
                  {property.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
              <CardDescription className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {property.address && `${property.address}, `}
                {property.city && `${property.city}, `}
                {property.state && `${property.state} `}
                {property.zip && property.zip}
                {!property.address && !property.city && !property.state && !property.zip && 
                  `Location ID: ${property.locationId}`}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center justify-between">
                  <span>Location ID:</span>
                  <Badge variant="outline" className="font-mono">
                    {property.locationId}
                  </Badge>
                </div>
                
                {property.rpId && (
                  <div className="flex items-center justify-between">
                    <span>RealPage ID:</span>
                    <Badge variant="outline" className="font-mono">
                      {property.rpId}
                    </Badge>
                  </div>
                )}
                
                {property.siteId && (
                  <div className="flex items-center justify-between">
                    <span>Site ID:</span>
                    <Badge variant="outline" className="font-mono">
                      {property.siteId}
                    </Badge>
                  </div>
                )}
                
                <div className="flex items-center justify-between">
                  <span>Assigned:</span>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(property.assignedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
