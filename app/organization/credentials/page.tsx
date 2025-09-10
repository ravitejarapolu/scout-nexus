"use client"

import { useState, useEffect } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Key, Save, Loader2, Edit, CheckCircle, Eye, EyeOff } from "lucide-react"
import { toast } from "sonner"

interface ApiCredentials {
  credentialName: string
  apikey_ent: string
  apikey_acc: string
  userId: string
  userPass: string
  companyId: string
  pmcId: string
  providerId: string
}

interface FieldError {
  [key: string]: string
}

interface FieldErrorProps {
  error?: string
}

function FieldError({ error }: FieldErrorProps) {
  if (!error) return null
  return (
    <p className="text-sm text-destructive mt-1">{error}</p>
  )
}

export default function CredentialsPage() {
  const [apiCredentials, setApiCredentials] = useState<ApiCredentials>({
    credentialName: "",
    apikey_ent: "",
    apikey_acc: "",
    userId: "",
    userPass: "",
    companyId: "",
    pmcId: "",
    providerId: ""
  })
  const [fieldErrors, setFieldErrors] = useState<FieldError>({})
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [hasExistingCredentials, setHasExistingCredentials] = useState(false)
  const [existingCredentialId, setExistingCredentialId] = useState<string | null>(null)
  const [storedCredentials, setStoredCredentials] = useState<ApiCredentials | null>(null)
  
  // Visibility states for sensitive fields
  const [showPassword, setShowPassword] = useState(false)
  const [showApiKeyEnt, setShowApiKeyEnt] = useState(false)
  const [showApiKeyAcc, setShowApiKeyAcc] = useState(false)
  const [showPmcId, setShowPmcId] = useState(false)

  // Load existing credentials on page load
  useEffect(() => {
    const loadCredentials = async () => {
      try {
        const response = await fetch('/api/organization/credentials')
        const result = await response.json()

        console.log('Credentials API Response:', result)
        console.log('Response status:', response.status)
        console.log('Has credentials:', result.success && result.data?.credentials?.length > 0)

        if (response.ok && result.success && result.data.credentials.length > 0) {
          // Load the first active credential
          const credential = result.data.credentials[0]
          console.log('Loading credential:', credential)
          
          // Store the full credential data for editing
          const fullCredentialData = {
            credentialName: credential.credentialName || "",
            apikey_ent: credential.apikeyEnt || "",
            apikey_acc: credential.apikeyAcc || "",
            userId: credential.userId || "",
            userPass: credential.userPass || "", // Now include password
            companyId: credential.companyId || "",
            pmcId: credential.pmcid || "",
            providerId: credential.providerId || ""
          }
          
          setStoredCredentials(fullCredentialData)
          
          // Set form data (masked for display)
          setApiCredentials({
            credentialName: credential.credentialName || "",
            apikey_ent: "", // Don't show sensitive data initially
            apikey_acc: "", // Don't show sensitive data initially
            userId: "", // Don't show sensitive data initially
            userPass: "", // Don't show sensitive data initially
            companyId: "", // Don't show sensitive data initially
            pmcId: "", // Don't show sensitive data initially
            providerId: "" // Don't show sensitive data initially
          })
          setHasExistingCredentials(true)
          setExistingCredentialId(credential.id)
          toast.success("Existing credentials loaded", {
            description: "Click 'Edit Credentials' to modify your settings.",
          })
        } else {
          console.log('No existing credentials found or API error')
        }
      } catch (error) {
        console.error('Error loading credentials:', error)
        // Don't show error toast for initial load failure
      } finally {
        setIsLoading(false)
      }
    }

    loadCredentials()
  }, [])

  const handleInputChange = (field: keyof ApiCredentials, value: string) => {
    setApiCredentials(prev => ({
      ...prev,
      [field]: value
    }))
    // Clear field error when user starts typing
    if (fieldErrors[field]) {
      setFieldErrors(prev => ({
        ...prev,
        [field]: ""
      }))
    }
  }

  const handleSaveCredentials = async () => {
    setIsSaving(true)

    try {
      // Transform the data to match backend expectations
      const credentialsData = {
        credential_name: apiCredentials.credentialName,
        apikey_ent: apiCredentials.apikey_ent,
        apikey_acc: apiCredentials.apikey_acc,
        user_id: apiCredentials.userId,
        user_pass: apiCredentials.userPass,
        company_id: apiCredentials.companyId,
        pmcid: apiCredentials.pmcId,
        provider_id: apiCredentials.providerId
      }

      const method = hasExistingCredentials ? 'PATCH' : 'POST'
      const response = await fetch('/api/organization/credentials', {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentialsData)
      })

      const result = await response.json()

      if (response.ok && result.success) {
        const action = hasExistingCredentials ? 'updated' : 'saved'
        toast.success(`Credentials ${action} successfully!`, {
          description: `Your RealPage API credentials have been ${action} securely.`,
          action: {
            label: "View Details",
            onClick: () => console.log("View credential details"),
          },
        })
        
        if (!hasExistingCredentials) {
          // Clear the form after successful save (only for new credentials)
          setApiCredentials({
            credentialName: "",
            apikey_ent: "",
            apikey_acc: "",
            userId: "",
            userPass: "",
            companyId: "",
            pmcId: "",
            providerId: ""
          })
        } else {
          // Exit edit mode after successful update
          setIsEditing(false)
          setHasExistingCredentials(true)
        }
      } else {
        toast.error(`Failed to ${hasExistingCredentials ? 'update' : 'save'} credentials`, {
          description: result.error || "Please check your input and try again.",
          action: {
            label: "Retry",
            onClick: () => handleSaveCredentials(),
          },
        })
      }
    } catch (error) {
      console.error('Error saving credentials:', error)
      toast.error(`An error occurred while ${hasExistingCredentials ? 'updating' : 'saving'} credentials`, {
        description: "Please try again or contact support if the problem persists.",
        action: {
          label: "Retry",
          onClick: () => handleSaveCredentials(),
        },
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleEditCredentials = () => {
    if (storedCredentials) {
      // Prefill the form with stored credential data
      setApiCredentials({
        credentialName: storedCredentials.credentialName,
        apikey_ent: storedCredentials.apikey_ent,
        apikey_acc: storedCredentials.apikey_acc,
        userId: storedCredentials.userId,
        userPass: storedCredentials.userPass, // Include password
        companyId: storedCredentials.companyId,
        pmcId: storedCredentials.pmcId,
        providerId: storedCredentials.providerId
      })
    }
    // Reset visibility states to hidden when entering edit mode
    setShowPassword(false)
    setShowApiKeyEnt(false)
    setShowApiKeyAcc(false)
    setShowPmcId(false)
    setIsEditing(true)
    toast.info("Edit mode enabled", {
      description: "You can now modify your credentials. Click 'Save Credentials' when done.",
    })
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    // Reset visibility states
    setShowPassword(false)
    setShowApiKeyEnt(false)
    setShowApiKeyAcc(false)
    setShowPmcId(false)
    // Restore the original masked state
    if (storedCredentials) {
      setApiCredentials({
        credentialName: storedCredentials.credentialName,
        apikey_ent: "", // Mask sensitive data
        apikey_acc: "", // Mask sensitive data
        userId: "", // Mask sensitive data
        userPass: "", // Mask password
        companyId: "", // Mask sensitive data
        pmcId: "", // Mask sensitive data
        providerId: "" // Mask sensitive data
      })
    }
    toast.info("Edit cancelled", {
      description: "Your credentials remain unchanged.",
    })
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">Loading credentials...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Key className="h-6 w-6" />
            RealPage Credentials
          </h2>
          <p className="text-muted-foreground">
            Configure your RealPage API credentials for budget data synchronization.
          </p>
        </div>
      </div>
      <div className="border rounded-lg p-6 space-y-6">
        {hasExistingCredentials && !isEditing && (
          <div className="flex items-center gap-2 p-4 rounded-lg border bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <div>
              <p className="text-sm font-medium text-green-800 dark:text-green-200">
                Credentials Configured
              </p>
              <p className="text-sm text-green-700 dark:text-green-300">
                Your RealPage credentials are already set up. Click "Edit Credentials" to modify them.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="credentialName">Credential Name</Label>
              <Input
                id="credentialName"
                value={apiCredentials.credentialName}
                onChange={(e) => handleInputChange('credentialName', e.target.value)}
                placeholder="Enter a name for these credentials"
                className={fieldErrors.credentialName ? "border-destructive" : ""}
                disabled={hasExistingCredentials && !isEditing}
              />
              <FieldError error={fieldErrors.credentialName} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="apikey_ent">Enterprise API Key</Label>
              <div className="relative">
              <Input
                id="apikey_ent"
                  type={showApiKeyEnt ? "text" : "password"}
                value={apiCredentials.apikey_ent}
                onChange={(e) => handleInputChange('apikey_ent', e.target.value)}
                  placeholder={hasExistingCredentials && !isEditing ? "••••••••••••••••" : "Enter your Enterprise API key"}
                  className={fieldErrors.apikey_ent ? "border-destructive pr-10" : "pr-10"}
                  disabled={hasExistingCredentials && !isEditing}
                />
                {isEditing && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setShowApiKeyEnt(!showApiKeyEnt)}
                  >
                    {showApiKeyEnt ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                )}
              </div>
              <FieldError error={fieldErrors.apikey_ent} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="apikey_acc">Accounting API Key</Label>
              <div className="relative">
              <Input
                id="apikey_acc"
                  type={showApiKeyAcc ? "text" : "password"}
                value={apiCredentials.apikey_acc}
                onChange={(e) => handleInputChange('apikey_acc', e.target.value)}
                  placeholder={hasExistingCredentials && !isEditing ? "••••••••••••••••" : "Enter your Accounting API key"}
                  className={fieldErrors.apikey_acc ? "border-destructive pr-10" : "pr-10"}
                  disabled={hasExistingCredentials && !isEditing}
                />
                {isEditing && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setShowApiKeyAcc(!showApiKeyAcc)}
                  >
                    {showApiKeyAcc ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                )}
              </div>
              <FieldError error={fieldErrors.apikey_acc} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="userId">User ID</Label>
              <Input
                id="userId"
                value={apiCredentials.userId}
                onChange={(e) => handleInputChange('userId', e.target.value)}
                placeholder={hasExistingCredentials && !isEditing ? "••••••••••••••••" : "Enter your User ID"}
                className={fieldErrors.userId ? "border-destructive" : ""}
                disabled={hasExistingCredentials && !isEditing}
              />
              <FieldError error={fieldErrors.userId} />
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="userPass">User Password</Label>
              <div className="relative">
              <Input
                id="userPass"
                  type={showPassword ? "text" : "password"}
                value={apiCredentials.userPass}
                onChange={(e) => handleInputChange('userPass', e.target.value)}
                  placeholder={hasExistingCredentials && !isEditing ? "••••••••••••••••" : "Enter your password"}
                  className={fieldErrors.userPass ? "border-destructive pr-10" : "pr-10"}
                  disabled={hasExistingCredentials && !isEditing}
                />
                {isEditing && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                )}
              </div>
              <FieldError error={fieldErrors.userPass} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="companyId">Company ID</Label>
              <Input
                id="companyId"
                value={apiCredentials.companyId}
                onChange={(e) => handleInputChange('companyId', e.target.value)}
                placeholder={hasExistingCredentials && !isEditing ? "••••••••••••••••" : "Enter your Company ID"}
                className={fieldErrors.companyId ? "border-destructive" : ""}
                disabled={hasExistingCredentials && !isEditing}
              />
              <FieldError error={fieldErrors.companyId} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pmcId">PMC ID</Label>
              <div className="relative">
              <Input
                id="pmcId"
                  type={showPmcId ? "text" : "password"}
                value={apiCredentials.pmcId}
                onChange={(e) => handleInputChange('pmcId', e.target.value)}
                  placeholder={hasExistingCredentials && !isEditing ? "••••••••••••••••" : "Enter your PMC ID"}
                  className={fieldErrors.pmcId ? "border-destructive pr-10" : "pr-10"}
                  disabled={hasExistingCredentials && !isEditing}
                />
                {isEditing && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                    onClick={() => setShowPmcId(!showPmcId)}
                  >
                    {showPmcId ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                )}
              </div>
              <FieldError error={fieldErrors.pmcId} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="providerId">Provider ID</Label>
              <Input
                id="providerId"
                value={apiCredentials.providerId}
                onChange={(e) => handleInputChange('providerId', e.target.value)}
                placeholder={hasExistingCredentials && !isEditing ? "••••••••••••••••" : "Enter your Provider ID"}
                className={fieldErrors.providerId ? "border-destructive" : ""}
                disabled={hasExistingCredentials && !isEditing}
              />
              <FieldError error={fieldErrors.providerId} />
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          {hasExistingCredentials && !isEditing ? (
          <Button 
              onClick={handleEditCredentials}
            variant="outline"
            className="min-w-[140px]"
          >
              <Edit className="h-4 w-4 mr-2" />
              Edit Credentials
            </Button>
          ) : hasExistingCredentials && isEditing ? (
              <>
              <Button 
                onClick={handleSaveCredentials} 
                disabled={isSaving}
                className="min-w-[140px]"
              >
                {isSaving ? (
                  <>
                    <Save className="h-4 w-4 mr-2 animate-spin" />
                    Updating...
              </>
            ) : (
              <>
                    <Save className="h-4 w-4 mr-2" />
                    Update Credentials
              </>
            )}
          </Button>
              <Button 
                onClick={handleCancelEdit}
                variant="outline"
                className="min-w-[140px]"
              >
                Cancel
              </Button>
            </>
          ) : (
          <Button 
            onClick={handleSaveCredentials} 
            disabled={isSaving}
            className="min-w-[140px]"
          >
            {isSaving ? (
              <>
                <Save className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Credentials
              </>
            )}
          </Button>
          )}
        </div>
      </div>
    </div>
  )
} 