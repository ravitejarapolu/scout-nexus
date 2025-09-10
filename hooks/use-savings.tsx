"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

interface SavingsContextType {
  savingsPercentage: number
  setSavingsPercentage: (percentage: number) => void
}

const SavingsContext = createContext<SavingsContextType | undefined>(undefined)

export function SavingsProvider({ children }: { children: ReactNode }) {
  const [savingsPercentage, setSavingsPercentage] = useState<number>(9) // Default 9% savings

  return (
    <SavingsContext.Provider
      value={{
        savingsPercentage,
        setSavingsPercentage,
      }}
    >
      {children}
    </SavingsContext.Provider>
  )
}

export function useSavings() {
  const context = useContext(SavingsContext)
  if (context === undefined) {
    throw new Error("useSavings must be used within a SavingsProvider")
  }
  return context
} 