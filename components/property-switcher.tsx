"use client"

import * as React from "react"
import { ChevronsUpDown, Plus, Search, Building2 } from "lucide-react"
import { ScoutLogo } from "@/components/logo"
import { useProperty } from "@/contexts/property-context"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { Input } from "@/components/ui/input"

export function PropertySwitcher() {
  const { isMobile } = useSidebar()
  const { selectedProperty: activeProperty, setSelectedProperty: setActiveProperty, properties, loading } = useProperty()
  const [searchQuery, setSearchQuery] = React.useState("")
  const [isSearchFocused, setIsSearchFocused] = React.useState(false)

  const filteredProperties = properties.filter(property =>
    property.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    property.address.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-center min-h-[48px] transition-all duration-300 ease-in-out">
          <ScoutLogo withText size="xl" /> 
        </div>
        <div className="px-3 py-2">
          <div className="animate-pulse">
            <div className="h-10 bg-muted rounded-md"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!activeProperty) {
    return null
  }

  return (
    <div className="space-y-2">
      {/* Scout Logo and Brand */}
      <div className="flex items-center justify-center min-h-[48px] transition-all duration-300 ease-in-out">
        <ScoutLogo withText size="xl" withBadge={true} badgeText="Nexus" /> 
      </div>

      {/* Property Switcher - Multiple properties */}
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              >
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <Building2 className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">
                    {activeProperty.name}
                  </span>
                  <span className="truncate text-xs">{activeProperty.units} units</span>
                </div>
                <ChevronsUpDown className="ml-auto" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-[--radix-dropdown-menu-trigger-width] min-w-80 rounded-lg"
              align="start"
              side={isMobile ? "bottom" : "right"}
              sideOffset={4}
            >
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                Properties
              </DropdownMenuLabel>

              <div className="p-2">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search properties..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      // Prevent dropdown from auto-selecting items
                      if (e.key.length === 1) {
                        e.stopPropagation()
                      }
                    }}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setIsSearchFocused(false)}
                    className="pl-8 h-9"
                    autoComplete="off"
                  />
                </div>
              </div>

              <DropdownMenuSeparator />

              <div className="max-h-60 overflow-y-auto">
                {filteredProperties.length > 0 ? (
                  filteredProperties.map((property, index) => (
                    <DropdownMenuItem
                      key={property.id}
                      onClick={() => setActiveProperty(property)}
                      className="gap-2 p-3 cursor-pointer"
                      onSelect={(e) => {
                        // Prevent auto-selection when search is focused
                        if (isSearchFocused) {
                          e.preventDefault()
                        }
                      }}
                    >
                      <div className="flex size-6 items-center justify-center rounded-sm border">
                        <Building2 className="size-4 shrink-0" />
                      </div>
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="font-medium truncate">{property.name}</span>
                        <span className="text-xs text-muted-foreground truncate">
                          {property.address} • {property.units} units
                        </span>
                      </div>
                      {activeProperty.id === property.id && (
                        <div className="w-2 h-2 rounded-full bg-primary" />
                      )}
                    </DropdownMenuItem>
                  ))
                ) : (
                  <div className="p-3 text-sm text-muted-foreground text-center">
                    No properties found
                  </div>
                )}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </div>
  )
}
