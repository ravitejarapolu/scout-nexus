'use client'

import * as React from 'react'
import { ThemeProvider as NextThemesProvider } from 'next-themes'
import { ThemeProviderProps } from 'next-themes'
import { usePathname } from 'next/navigation'

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  const pathname = usePathname()
  const isMarketplaceSection = pathname?.startsWith('/marketplace')

  return (
    <NextThemesProvider
      {...props}
      forcedTheme={isMarketplaceSection ? 'light' : undefined}
      enableSystem={!isMarketplaceSection}
      attribute='class'
      defaultTheme='system'
      enableColorScheme
    >
      {children}
    </NextThemesProvider>
  )
}
