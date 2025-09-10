"use client"

import { useState, useEffect } from "react"
import { X, Search, Building, Check, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { motion, AnimatePresence } from "framer-motion"
import { Property, PurchaseOrder } from "@/types"

interface ProjectLinkModalProps {
  isOpen: boolean
  onClose: () => void
  purchaseOrder: PurchaseOrder
  properties: Property[]
  onLinkProject: (poId: string, projectId: string, propertyName: string) => void
}

export function PropertyLinkModal({ isOpen, onClose, purchaseOrder, properties, onLinkProject }: ProjectLinkModalProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredProjects, setFilteredProjects] = useState(properties)
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(purchaseOrder.propertyId)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  // Filter projects when search term changes
  useEffect(() => {
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      const filtered = properties.filter(
        (property) => 
          property.name.toLowerCase().includes(term) || 
          property.location?.toLowerCase().includes(term) ||
          property.address?.toLowerCase().includes(term) ||
          (property.city?.toLowerCase() || "").includes(term) ||
          (property.state?.toLowerCase() || "").includes(term)
      )
      setFilteredProjects(filtered)
    } else {
      setFilteredProjects(properties)
    }
  }, [searchTerm, properties])

  const handleSubmit = () => {
    if (!selectedProjectId) {
      setError("Please select a work property to link")
      return
    }

    setError("")
    setIsSubmitting(true)
    // Simulate API call
    setTimeout(() => {
      const project = properties.find((p) => p.id === selectedProjectId)
      if (project) {
        onLinkProject(purchaseOrder.id, project.id, project.name)
      }
      setIsSubmitting(false)
    }, 1000)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-background bg-opacity-50 flex items-center justify-center z-50 p-4">
      <AnimatePresence>
        <div className="bg-background rounded-lg shadow-lg max-w-md w-full relative overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Link to Work Property</h2>
              <button onClick={onClose} className="text-gray-500 hover:text-gray-700" aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div className="mb-6">
              <div className="bg-muted p-3 rounded-md mb-4 border border-muted">
                <h3 className="font-medium mb-1">Purchase Order</h3>
                <p className="text-sm text-gray-600">
                  {purchaseOrder.id}
                </p>
              </div>

              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <Input
                  type="text"
                  placeholder="Search work properties..."
                  className="pl-10 w-full"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="max-h-60 overflow-y-auto border border-muted rounded-md">
                {filteredProjects.length > 0 ? (
                  filteredProjects.map((project) => (
                    <div
                      key={project.id}
                      className={`p-3 border-b border-muted last:border-b-0 cursor-pointer hover:bg-muted transition-colors ${
                        selectedProjectId === project.id ? "bg-muted" : ""
                      }`}
                      onClick={() => setSelectedProjectId(project.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-medium">{project.name}</div>
                          <div className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                            <Building className="h-3.5 w-3.5" />
                            <span>{project.location}</span>
                            <span className="mx-1">•</span>
                            <span>{project.units} units</span>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {project.address}, {project.city}, {project.state} {project.zip}
                          </div>
                        </div>
                        {selectedProjectId === project.id && (
                          <div className="bg-primary text-white rounded-full p-1">
                            <Check size={16} />
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-gray-500">No work properties found matching your search</div>
                )}
              </div>

              {error && (
                <div className="mt-3 text-red-500 text-sm flex items-center">
                  <AlertCircle className="h-4 w-4 mr-1" />
                  {error}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-primary hover:bg-primary/80 text-white"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Linking...
                  </>
                ) : (
                  <>Link Work Property</>
                )}
              </Button>
            </div>
          </div>
        </div>
      </AnimatePresence>
    </div>
  )
}
