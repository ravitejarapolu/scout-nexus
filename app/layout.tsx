import "./globals.css"
import { Inter } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { SettingsProvider } from "@/contexts/settings-context"
import { ProductComparisonProvider } from "@/contexts/product-comparison-context"
import { PropertyProvider } from "@/contexts/property-context"
import { AuthProvider } from "@/hooks/use-auth"
import { CurrentPOProvider } from "@/hooks/use-po-context"
import { SavingsProvider } from "@/hooks/use-savings"
import { LayoutWrapper } from "@/components/layout-wrapper"
import { AuthKitProvider } from '@workos-inc/authkit-nextjs/components'

import { QueryProvider } from "@/components/providers/query-provider"
import type React from "react"

const inter = Inter({ subsets: ["latin"] })

export const metadata = {
  title: 'Scout Marketplace',
  description: 'Real Estate Technology Platform Designed To Revolutionize Property Operations and Management'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <QueryProvider>
        <AuthKitProvider>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <AuthProvider>
              <SettingsProvider>
                <PropertyProvider>
                  <SavingsProvider>
                    <ProductComparisonProvider>
                      <CurrentPOProvider>
                        <TooltipProvider delayDuration={0}>
                          <LayoutWrapper>{children}</LayoutWrapper>
                        </TooltipProvider>
                      </CurrentPOProvider>
                    </ProductComparisonProvider>
                  </SavingsProvider>
                </PropertyProvider>
              </SettingsProvider>
            </AuthProvider>
          </ThemeProvider>
        </AuthKitProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
