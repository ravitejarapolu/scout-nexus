"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import glcodes from "@/data/glcodes.json"

// Sample GL codes
const sampleGLCodes = glcodes.sampleGLCodes

interface GLCodeSelectorProps {
  onSelect: (code: string, description: string) => void
  currentCode?: string
  className?: string
}

export function GLCodeSelector({ onSelect, currentCode, className }: GLCodeSelectorProps) {
  const [open, setOpen] = React.useState(false)
  const [value, setValue] = React.useState(currentCode || "")

  React.useEffect(() => {
    setValue(currentCode || "")
  }, [currentCode])

  const selectedGLCode = sampleGLCodes.find((glCode) => glCode.code === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("justify-between", className)}
        >
          {selectedGLCode ? (
            <div className="flex items-center gap-2 text-left">
              <span className="bg-muted px-2 py-1 rounded text-xs font-medium">
                {selectedGLCode.code}
              </span>
              <span className="truncate">{selectedGLCode.description}</span>
            </div>
          ) : (
            "Select GL code..."
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0">
        <Command>
          <CommandInput placeholder="Search GL codes..." />
          <CommandList>
            <CommandEmpty>No GL code found.</CommandEmpty>
            <CommandGroup>
              {sampleGLCodes.map((glCode) => (
                <CommandItem
                  key={glCode.code}
                  value={`${glCode.code} ${glCode.description}`}
                  onSelect={() => {
                    const newValue = glCode.code === value ? "" : glCode.code
                    setValue(newValue)
                    setOpen(false)
                    if (newValue) {
                      onSelect(glCode.code, glCode.description)
                    }
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === glCode.code ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <div className="flex items-center gap-2">
                    <span className="bg-muted px-2 py-1 rounded text-xs font-medium">
                      {glCode.code}
                    </span>
                    <span>{glCode.description}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
