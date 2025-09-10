"use client"

import { useSettings } from "@/contexts/settings-context"
import { useAuth } from "@/hooks/use-auth"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Building2, Users, Shield, Settings2, ExternalLink, Crown, Zap, CheckCircle, XCircle, Calendar, User, Database, Palette, Sun, Moon } from "lucide-react"
import { useState, useEffect } from "react"
import { toast } from "sonner"
import { useTheme } from "next-themes"

export default function WorkOSPreferencesPage() {
  const { settings, updateSettings } = useSettings()
  const { user, workosUser, isManagerViewActive, setIsManagerViewActive, isPublicViewActive, setIsPublicViewActive } = useAuth()
  const { theme, setTheme } = useTheme()
  const [selectedAvatar, setSelectedAvatar] = useState(settings.avatar)

  const handleSaveAccount = () => {
    updateSettings({
      avatar: selectedAvatar,
      fullName: `${workosUser?.firstName || ''} ${workosUser?.lastName || ''}`.trim(),
      email: workosUser?.email || settings.email,
      timezone: settings.timezone,
    })
    toast.success("Account settings saved successfully")
  }

  const handleManagerViewChange = (checked: boolean) => {
    setIsManagerViewActive(checked)
    setIsPublicViewActive(false)
    updateSettings({ userType: "standard" })
  }

  const handlePublicViewChange = (checked: boolean) => {
    setIsPublicViewActive(checked)
    setIsManagerViewActive(false)
    updateSettings({ userType: "standard" })
  }

  const handleEnterpriseChange = (checked: boolean) => {
    if (checked) {
      setIsManagerViewActive(false)
      setIsPublicViewActive(false)
      updateSettings({ userType: "enterprise" })
    } else {
      updateSettings({ userType: "standard" })
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never'
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short'
    })
  }

  return (
    <div className="container mx-auto py-4 sm:py-6 lg:py-10 px-4 sm:px-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold">Work OS Preferences</h1>
        </div>
       
      </div>

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="profile" className="flex items-center gap-1 sm:gap-2">
            <User className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Profile</span>
            <span className="sm:hidden text-xs">Profile</span>
          </TabsTrigger>
          <TabsTrigger value="organization" className="flex items-center gap-1 sm:gap-2">
            <Building2 className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Organization</span>
            <span className="sm:hidden text-xs">Org</span>
          </TabsTrigger>
          <TabsTrigger value="workspace" className="flex items-center gap-1 sm:gap-2">
            <Settings2 className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Workspace</span>
            <span className="sm:hidden text-xs">Work</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-1 sm:gap-2">
            <Shield className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Security</span>
            <span className="sm:hidden text-xs">Sec</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <div className="space-y-6">
            {/* Basic Profile Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Work OS Profile
                </CardTitle>
                <CardDescription>Your Work OS user profile and basic information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
                  <Avatar className="h-16 w-16 sm:h-20 sm:w-20 lg:h-24 lg:w-24 self-center sm:self-auto">
                    <AvatarImage src={workosUser?.profilePictureUrl || selectedAvatar} alt={workosUser?.firstName || 'User'} />
                    <AvatarFallback className="text-sm sm:text-base lg:text-lg">
                      {workosUser?.firstName && workosUser?.lastName 
                        ? `${workosUser.firstName[0]}${workosUser.lastName[0]}`
                        : workosUser?.email?.[0]?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="space-y-2 text-center sm:text-left">
                    <h3 className="text-lg font-semibold">
                      {workosUser?.firstName && workosUser?.lastName 
                        ? `${workosUser.firstName} ${workosUser.lastName}`
                        : workosUser?.email || 'User'}
                    </h3>
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-muted-foreground">{workosUser?.email}</p>
                      {workosUser?.emailVerified ? (
                        <Badge variant="default" className="flex items-center gap-1">
                          <CheckCircle className="h-3 w-3" />
                          Verified
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="flex items-center gap-1">
                          <XCircle className="h-3 w-3" />
                          Unverified
                        </Badge>
                      )}
                    </div>
                    {workosUser?.id && (
                      <Badge variant="outline">Work OS ID: {workosUser.id.substring(0, 8)}...</Badge>
                    )}
                    {workosUser?.object && (
                      <Badge variant="secondary">Type: {workosUser.object}</Badge>
                    )}
                  </div>
                </div>

                <Separator />

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="first-name">First Name</Label>
                    <Input
                      id="first-name"
                      value={workosUser?.firstName || "Not provided"}
                      disabled
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      Managed by Work OS
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last-name">Last Name</Label>
                    <Input
                      id="last-name"
                      value={workosUser?.lastName || "Not provided"}
                      disabled
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      Managed by Work OS
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="work-email">Work Email</Label>
                  <Input
                    id="work-email"
                    type="email"
                    value={workosUser?.email || ""}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">
                    Email is managed by your Work OS organization and cannot be changed here.
                  </p>
                </div>

                {workosUser?.externalId && (
                  <div className="space-y-2">
                    <Label htmlFor="external-id">External ID</Label>
                    <Input
                      id="external-id"
                      value={workosUser.externalId}
                      disabled
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      External identifier linked to your account
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select value={settings.timezone} onValueChange={(value) => updateSettings({ timezone: value })}>
                    <SelectTrigger id="timezone">
                      <SelectValue placeholder="Select Timezone" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="utc-8">Pacific Time (UTC-8)</SelectItem>
                      <SelectItem value="utc-7">Mountain Time (UTC-7)</SelectItem>
                      <SelectItem value="utc-6">Central Time (UTC-6)</SelectItem>
                      <SelectItem value="utc-5">Eastern Time (UTC-5)</SelectItem>
                      <SelectItem value="utc+0">Greenwich Mean Time (UTC+0)</SelectItem>
                      <SelectItem value="utc+1">Central European Time (UTC+1)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleSaveAccount}>Save Profile Settings</Button>
              </CardFooter>
            </Card>

            {/* Account Activity & Timestamps */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Account Activity
                </CardTitle>
                <CardDescription>Timeline and activity information for your Work OS account</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="created-at" className="flex items-center gap-2">
                      Account Created
                    </Label>
                    <Input
                      id="created-at"
                      value={formatDate(workosUser?.createdAt || null)}
                      disabled
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      When your Work OS account was first created
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="updated-at">Last Updated</Label>
                    <Input
                      id="updated-at"
                      value={formatDate(workosUser?.updatedAt || null)}
                      disabled
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      When your account information was last modified
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="last-signin" className="flex items-center gap-2">
                    Last Sign In
                  </Label>
                  <Input
                    id="last-signin"
                    value={formatDate(workosUser?.lastSignInAt || null)}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">
                    When you last successfully signed into your account
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Metadata Information */}
            {workosUser?.metadata && Object.keys(workosUser.metadata).length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5" />
                    Account Metadata
                  </CardTitle>
                  <CardDescription>Additional information and custom attributes associated with your account</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                                     {Object.entries(workosUser.metadata).map(([key, value]) => (
                     <div key={key} className="space-y-2">
                       <Label htmlFor={`metadata-${key}`} className="capitalize">
                         {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                       </Label>
                       <Input
                         id={`metadata-${key}`}
                         value={String(value)}
                         disabled
                         className="bg-muted"
                       />
                     </div>
                   ))}
                  <p className="text-xs text-muted-foreground">
                    Metadata is managed by your organization and cannot be modified here.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="organization">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Organization Settings
              </CardTitle>
              <CardDescription>View and manage your Work OS organization preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border rounded-lg">
                  <div>
                    <h3 className="font-semibold">Work OS User</h3>
                    <p className="text-sm text-muted-foreground">
                      Organization: {(workosUser as any)?.organizationId || 'Personal Account'}
                    </p>
                  </div>
                  <Badge variant="default" className="self-start sm:self-auto">Active</Badge>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <Label>Organization Roles & Permissions</Label>
                
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-0.5">
                    <Label htmlFor="admin-privileges" className="text-base flex items-center gap-2">
                      <Crown className="h-4 w-4" />
                      Administrator Privileges
                    </Label>
                    <div className="text-[0.8rem] text-muted-foreground">
                      Enable advanced organization management features
                    </div>
                  </div>
                  <Switch
                    id="admin-privileges"
                    checked={settings.userType === "enterprise"}
                    onCheckedChange={handleEnterpriseChange}
                    className="self-start sm:self-auto"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-0.5">
                    <Label htmlFor="manager-view" className="text-base">Manager View</Label>
                    <div className="text-[0.8rem] text-muted-foreground">
                      Enable manager view to hide draft items and show approval actions
                    </div>
                  </div>
                  <Switch
                    id="manager-view"
                    checked={isManagerViewActive}
                    onCheckedChange={handleManagerViewChange}
                    disabled={settings.userType === "enterprise"}
                    className="self-start sm:self-auto"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-0.5">
                    <Label htmlFor="public-view" className="text-base">Public View</Label>
                    <div className="text-[0.8rem] text-muted-foreground">
                      Enable public view to show all items across the organization
                    </div>
                  </div>
                  <Switch
                    id="public-view"
                    checked={isPublicViewActive}
                    onCheckedChange={handlePublicViewChange}
                    disabled={settings.userType === "enterprise"}
                    className="self-start sm:self-auto"
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" className="flex items-center gap-2">
                <ExternalLink className="h-4 w-4" />
                Manage in Work OS
              </Button>
              <Button onClick={() => toast.success("Organization settings saved")}>
                Save Settings
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="workspace">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings2 className="h-5 w-5" />
                Workspace Preferences
              </CardTitle>
              <CardDescription>Customize your Scout workspace experience</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="language">Language</Label>
                  <Select defaultValue="en">
                    <SelectTrigger id="language">
                      <SelectValue placeholder="Select Language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Español</SelectItem>
                      <SelectItem value="fr">Français</SelectItem>
                      <SelectItem value="de">Deutsch</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Select defaultValue="usd">
                    <SelectTrigger id="currency">
                      <SelectValue placeholder="Select Currency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="usd">USD ($)</SelectItem>
                      <SelectItem value="eur">EUR (€)</SelectItem>
                      <SelectItem value="gbp">GBP (£)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              {/* Theme Settings */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-base font-medium flex items-center gap-2">
                    <Palette className="h-4 w-4" />
                    Theme Preferences
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Customize your visual experience and choose your preferred color scheme.
                  </p>
                </div>
                
                <div className="space-y-4">
                  {/* Dark Mode Toggle */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-lg border bg-card">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-md bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400">
                        <Moon className="h-4 w-4" />
                      </div>
                      <div>
                        <Label htmlFor="dark-mode" className="font-medium cursor-pointer">
                          Dark Mode
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Use dark theme for better viewing in low light
                        </p>
                      </div>
                    </div>
                    <Switch
                      id="dark-mode"
                      checked={theme === 'dark'}
                      onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                      className="self-start sm:self-auto"
                    />
                  </div>
                  
                  {/* System Theme Toggle */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-lg border bg-card">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                        <Settings2 className="h-4 w-4" />
                      </div>
                      <div>
                        <Label htmlFor="system-theme" className="font-medium cursor-pointer">
                          Use System Theme
                        </Label>
                        <p className="text-sm text-muted-foreground">
                          Automatically match your device's theme settings
                        </p>
                      </div>
                    </div>
                    <Switch
                      id="system-theme"
                      checked={theme === 'system'}
                      onCheckedChange={(checked) => setTheme(checked ? 'system' : 'light')}
                      className="self-start sm:self-auto"
                    />
                  </div>
                  
                  {/* Current Theme Status */}
                  <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-md">
                    <div className="flex items-center gap-2">
                      {theme === 'dark' && <Moon className="h-4 w-4" />}
                      {theme === 'light' && <Sun className="h-4 w-4" />}
                      {theme === 'system' && <Settings2 className="h-4 w-4" />}
                      <span className="text-sm font-medium">
                        Current: {theme === 'system' ? 'System Default' : theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <Label htmlFor="invoice-match-threshold">Invoice Auto-Match Threshold</Label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-4">
                    <Slider 
                      id="invoice-match-threshold"
                      defaultValue={[settings.invoiceMatchThreshold || 85]} 
                      max={100} 
                      min={50} 
                      step={1}
                      className="flex-1"
                      onValueChange={(value) => updateSettings({ invoiceMatchThreshold: value[0] })}
                    />
                    <div className="min-w-0 flex-shrink-0">
                      <Input
                        type="number"
                        min="50"
                        max="100"
                        value={settings.invoiceMatchThreshold || 85}
                        onChange={(e) => updateSettings({ invoiceMatchThreshold: parseInt(e.target.value) || 85 })}
                        className="w-20 text-center"
                      />
                    </div>
                    <span className="text-sm text-muted-foreground min-w-0 flex-shrink-0">%</span>
                  </div>
                  <div className="text-[0.8rem] text-muted-foreground">
                    Set the minimum confidence level required for automatic invoice matching
                  </div>
                </div>
              </div>

              {settings.userType === "enterprise" && (
                <div className="space-y-3 pt-4 border-t">
                  <Label htmlFor="pms-days-threshold" className="flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    PMS Display Days Threshold
                  </Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-4">
                      <Slider 
                        id="pms-days-threshold"
                        defaultValue={[settings.pmsDaysThreshold || 30]} 
                        max={365} 
                        min={1} 
                        step={1}
                        className="flex-1"
                        onValueChange={(value) => updateSettings({ pmsDaysThreshold: value[0] })}
                      />
                      <div className="min-w-0 flex-shrink-0">
                        <Input
                          type="number"
                          min="1"
                          max="365"
                          value={settings.pmsDaysThreshold || 30}
                          onChange={(e) => updateSettings({ pmsDaysThreshold: parseInt(e.target.value) || 30 })}
                          className="w-20 text-center"
                        />
                      </div>
                      <span className="text-sm text-muted-foreground min-w-0 flex-shrink-0">days</span>
                    </div>
                    <div className="text-[0.8rem] text-muted-foreground">
                      Set the number of days of purchase order history to display in the PMS dashboard
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button onClick={() => toast.success("Workspace preferences saved successfully")}>
                Save Workspace Settings
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security & Authentication
              </CardTitle>
              <CardDescription>Manage your Work OS security settings and authentication preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border rounded-lg">
                  <div>
                    <h3 className="font-semibold">Work OS Authentication</h3>
                    <p className="text-sm text-muted-foreground">Managed by your Work OS organization</p>
                  </div>
                  <Badge variant="default" className="self-start sm:self-auto">Active</Badge>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border rounded-lg">
                  <div>
                    <h3 className="font-semibold">Session Management</h3>
                    <p className="text-sm text-muted-foreground">Automatic session handling and security</p>
                  </div>
                  <Badge variant="default" className="self-start sm:self-auto">Enabled</Badge>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <Label>Privacy Settings</Label>
                
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-0.5">
                    <Label htmlFor="analytics" className="text-base">Analytics & Usage Data</Label>
                    <div className="text-[0.8rem] text-muted-foreground">
                      Allow Scout to collect anonymous usage data to improve the platform
                    </div>
                  </div>
                  <Switch id="analytics" defaultChecked className="self-start sm:self-auto" />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-0.5">
                    <Label htmlFor="notifications" className="text-base">Email Notifications</Label>
                    <div className="text-[0.8rem] text-muted-foreground">
                      Receive email notifications for important updates and activities
                    </div>
                  </div>
                  <Switch id="notifications" defaultChecked className="self-start sm:self-auto" />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row gap-3 sm:justify-between">
              <Button variant="outline" className="flex items-center gap-2 w-full sm:w-auto">
                <ExternalLink className="h-4 w-4" />
                <span className="hidden sm:inline">Manage in Work OS Dashboard</span>
                <span className="sm:hidden">Work OS Dashboard</span>
              </Button>
              <Button onClick={() => toast.success("Security settings saved")} className="w-full sm:w-auto">
                <span className="hidden sm:inline">Save Security Settings</span>
                <span className="sm:hidden">Save Settings</span>
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
