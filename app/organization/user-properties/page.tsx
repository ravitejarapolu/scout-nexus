"use client"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { useUserProperties } from '@/hooks/use-user-properties'
import { useProperties } from '@/hooks/use-properties'
import { useRole } from '@/hooks/use-role'
import { useOrganizationUsers } from '@/hooks/use-organization-users'
import { Plus, Trash2, User, Building2, Calendar, CheckCircle, XCircle, RefreshCw, X, ChevronsUpDown, Check } from 'lucide-react'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

export default function UserPropertiesPage() {
  const { toast } = useToast()
  const { userProperties, allAssignments, loading, error, isOrgAdmin, assignPropertyToUser, updateAssignment, removeAssignment, refresh } = useUserProperties()
  const { data: properties = [] } = useProperties()
  const { canManageOrg } = useRole()
  const { users: organizationUsers, loading: usersLoading, error: usersError } = useOrganizationUsers()
  
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState('')
  const [selectedPropertyIds, setSelectedPropertyIds] = useState<string[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [propertySearchOpen, setPropertySearchOpen] = useState(false)

  // Clear property selection when user changes
  const handleUserChange = (userId: string) => {
    setSelectedUserId(userId)
    setSelectedPropertyIds([])
  }

  // Debug logging
  console.log('🔍 UserPropertiesPage state:', {
    isOrgAdmin,
    canManageOrg: canManageOrg(),
    propertiesCount: properties.length,
    usersCount: organizationUsers.length,
    selectedUserId,
    selectedPropertyIds
  })

  // Helper function to get user details by ID
  const getUserDetails = (userId: string) => {
    return organizationUsers.find(user => user.id === userId)
  }

  // Get available properties for a user (properties they don't have access to)
  const getAvailableProperties = (userId: string) => {
    if (!userId) return properties
    
    // Get all assignments for this user (including soft-deleted ones)
    const userAssignments = allAssignments.filter(assignment => assignment.userId === userId)
    
    // Filter out properties the user already has access to (active or inactive)
    return properties.filter(property => 
      !userAssignments.some(assignment => assignment.propertyId === property.id)
    )
  }

  // Get existing assignment for a user-property combination (including soft-deleted)
  const getExistingAssignment = (userId: string, propertyId: string) => {
    return allAssignments.find(assignment => 
      assignment.userId === userId && assignment.propertyId === propertyId
    )
  }

  // Check if user has org-admin role
  if (!canManageOrg()) {
    return (
      <div className="flex items-center justify-center h-64">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
              <p className="text-muted-foreground">
                You need organization admin permissions to manage user properties.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const handleAssignProperty = async () => {
    console.log('🔍 Assign property clicked:', { selectedUserId, selectedPropertyIds })
    
    if (!selectedUserId || selectedPropertyIds.length === 0) {
      console.log('❌ Missing selections:', { selectedUserId, selectedPropertyIds })
      toast({
        title: "Error",
        description: "Please select both a user and at least one property",
        variant: "destructive"
      })
      return
    }

    console.log('✅ Starting assignment...')
    setIsSubmitting(true)
    
    try {
      console.log('📤 Processing assignments for multiple properties...')
      
      // Process each selected property
      const results = await Promise.all(
        selectedPropertyIds.map(async (propertyId) => {
          const existingAssignment = getExistingAssignment(selectedUserId, propertyId)
          
          if (existingAssignment) {
            // Update existing soft-deleted assignment
            console.log('🔄 Updating existing assignment:', existingAssignment.id)
            return await updateAssignment(existingAssignment.id, { isActive: true })
          } else {
            // Create new assignment
            console.log('🆕 Creating new assignment for property:', propertyId)
            return await assignPropertyToUser(selectedUserId, propertyId)
          }
        })
      )
      
      console.log('✅ All assignments processed successfully:', results)
      
      toast({
        title: "Success",
        description: `Successfully processed ${selectedPropertyIds.length} propert${selectedPropertyIds.length === 1 ? 'y' : 'ies'} for user`
      })
      
      setIsAssignDialogOpen(false)
      setSelectedUserId('')
      setSelectedPropertyIds([])
    } catch (error) {
      console.error('❌ Assignment failed:', error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to process properties",
        variant: "destructive"
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDialogClose = () => {
    console.log('🔍 handleDialogClose called, current state:', { isAssignDialogOpen })
    setIsAssignDialogOpen(false)
    setSelectedUserId('')
    setSelectedPropertyIds([])
    setIsSubmitting(false)
  }

  const handleRemoveAssignment = async (assignmentId: string) => {
    try {
      await removeAssignment(assignmentId)
      toast({
        title: "Success",
        description: "Property assignment removed successfully"
      })
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to remove assignment",
        variant: "destructive"
      })
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <div className="h-6 bg-muted animate-pulse rounded w-1/3" />
            <div className="h-4 bg-muted animate-pulse rounded w-1/2" />
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-muted animate-pulse rounded" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">
            <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Error</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={refresh}>Try Again</Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">User Properties</h2>
          <p className="text-muted-foreground">
            Manage which users have access to which properties
          </p>
        </div>
        <Dialog open={isAssignDialogOpen} onOpenChange={handleDialogClose}>
          <Button onClick={() => {
            console.log('🔍 Button clicked, setting dialog to open')
            setIsAssignDialogOpen(true)
          }}>
            <Plus className="h-4 w-4 mr-2" />
            Assign Property
          </Button>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assign Properties to User</DialogTitle>
              <DialogDescription>
                Select a user and one or more properties to create assignments
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="userId">User</Label>
                <Select value={selectedUserId} onValueChange={handleUserChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a user" />
                  </SelectTrigger>
                  <SelectContent>
                    {usersLoading ? (
                      <SelectItem value="" disabled>Loading users...</SelectItem>
                    ) : usersError ? (
                      <SelectItem value="" disabled>Error loading users</SelectItem>
                    ) : organizationUsers.length === 0 ? (
                      <SelectItem value="" disabled>No users found</SelectItem>
                    ) : (
                      organizationUsers.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          <div className="flex items-center gap-2">
                            {user.profilePictureUrl ? (
                              <img 
                                src={user.profilePictureUrl} 
                                alt={user.firstName} 
                                className="h-4 w-4 rounded-full"
                              />
                            ) : (
                              <div className="h-4 w-4 rounded-full bg-muted flex items-center justify-center text-xs">
                                {user.firstName?.charAt(0) || user.email?.charAt(0) || 'U'}
                              </div>
                            )}
                            <span>{user.firstName} {user.lastName}</span>
                            <span className="text-muted-foreground text-xs">({user.email})</span>
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="propertyId">
                  Properties
                  {selectedUserId && (
                    <span className="text-xs text-muted-foreground ml-2">
                      ({getAvailableProperties(selectedUserId).length} available)
                    </span>
                  )}
                </Label>
                <Popover open={propertySearchOpen} onOpenChange={setPropertySearchOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={propertySearchOpen}
                      className="w-full justify-between"
                    >
                      {selectedPropertyIds.length === 0
                        ? "Select properties..."
                        : `${selectedPropertyIds.length} propert${selectedPropertyIds.length === 1 ? 'y' : 'ies'} selected`}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[400px] p-0" align="start">
                    <div 
                      className="max-h-[300px] overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100" 
                      style={{ 
                        maxHeight: '300px', 
                        overflowY: 'auto',
                        scrollbarWidth: 'thin',
                        scrollbarColor: '#d1d5db #f3f4f6'
                      }}
                    >
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-muted-foreground px-2 py-1 sticky top-0 bg-background border-b z-10">
                          Available Properties ({getAvailableProperties(selectedUserId).length})
                        </div>
                        {getAvailableProperties(selectedUserId).map((property) => {
                          const isSelected = selectedPropertyIds.includes(property.id)
                          return (
                            <div
                              key={property.id}
                              className={cn(
                                "flex items-center gap-2 p-2 rounded-md cursor-pointer hover:bg-accent transition-colors",
                                isSelected && "bg-accent"
                              )}
                              onClick={() => {
                                if (isSelected) {
                                  setSelectedPropertyIds(selectedPropertyIds.filter(id => id !== property.id))
                                } else {
                                  setSelectedPropertyIds([...selectedPropertyIds, property.id])
                                }
                              }}
                            >
                              <div className={cn(
                                "h-4 w-4 rounded border-2 flex items-center justify-center transition-colors",
                                isSelected 
                                  ? "bg-primary border-primary" 
                                  : "border-muted-foreground"
                              )}>
                                {isSelected && (
                                  <Check className="h-3 w-3 text-primary-foreground" />
                                )}
                              </div>
                              <span className="text-sm">{property.propertyName}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
                
                {selectedPropertyIds.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {selectedPropertyIds.map((propertyId) => {
                      const property = properties.find(p => p.id === propertyId)
                      return (
                        <div key={propertyId} className="flex items-center gap-2 text-sm">
                          <Badge variant="secondary" className="text-xs">
                            {property?.propertyName || 'Unknown Property'}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedPropertyIds(selectedPropertyIds.filter(id => id !== propertyId))}
                            className="h-4 w-4 p-0 text-muted-foreground hover:text-foreground"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={handleDialogClose}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAssignProperty}
                disabled={isSubmitting || !selectedUserId || selectedPropertyIds.length === 0}
              >
                {isSubmitting ? "Assigning..." : "Assign Properties"}
              </Button>

            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Overview</h2>
        {usersError && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => window.location.reload()}
            className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry Loading Users
          </Button>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Assignments</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allAssignments.length}</div>
            <p className="text-xs text-muted-foreground">
              Active user-property assignments
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Assignments</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {allAssignments.filter(a => a.isActive).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Currently active assignments
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Properties</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{properties.length}</div>
            <p className="text-xs text-muted-foreground">
              Available properties
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Organization Users</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {usersLoading ? '...' : organizationUsers.length}
            </div>
            <p className="text-xs text-muted-foreground">
              {usersLoading ? 'Loading users...' : 'Total users in organization'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Assignments Table */}
      <Card>
        <CardHeader>
          <CardTitle>User Property Assignments</CardTitle>
          <CardDescription>
            View and manage all user-property assignments in your organization
          </CardDescription>
        </CardHeader>
        <CardContent>
          {allAssignments.length === 0 ? (
            <div className="text-center py-8">
              <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Assignments</h3>
              <p className="text-muted-foreground mb-4">
                No user-property assignments have been created yet.
              </p>
              <Button onClick={() => setIsAssignDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Assignment
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>Assigned By</TableHead>
                  <TableHead>Assigned At</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allAssignments.map((assignment) => {
                  const userDetails = getUserDetails(assignment.userId)
                  return (
                    <TableRow key={assignment.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {userDetails?.profilePictureUrl ? (
                            <img 
                              src={userDetails.profilePictureUrl} 
                              alt={userDetails.firstName} 
                              className="h-6 w-6 rounded-full"
                            />
                          ) : (
                            <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-xs">
                              {userDetails?.firstName?.charAt(0) || userDetails?.email?.charAt(0) || 'U'}
                            </div>
                          )}
                          <div>
                            <div className="font-medium">
                              {userDetails ? `${userDetails.firstName} ${userDetails.lastName}` : 'Unknown User'}
                            </div>
                            <div className="text-xs text-muted-foreground font-mono">
                              {assignment.userId}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                          <span>{assignment.property.propertyName}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {assignment.assignedBy}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            {format(new Date(assignment.assignedAt), 'MMM d, yyyy')}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={assignment.isActive ? "default" : "secondary"}>
                          {assignment.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRemoveAssignment(assignment.id)}
                          disabled={!assignment.isActive}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Remove
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
