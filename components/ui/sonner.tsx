"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner } from "sonner"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      position="top-right"
      expand={false}
      richColors
      duration={4000}
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg group-[.toaster]:rounded-lg group-[.toaster]:p-4 group-[.toaster]:gap-3 group-[.toaster]:animate-in group-[.toaster]:slide-in-from-top-full group-[.toaster]:data-[swipe=move]:transition-none group-[.toaster]:data-[state=open]:animate-in group-[.toaster]:data-[state=closed]:animate-out group-[.toaster]:data-[swipe=end]:animate-out group-[.toaster]:data-[state=closed]:fade-out-80 group-[.toaster]:data-[state=closed]:slide-out-to-right-full group-[.toaster]:data-[state=open]:slide-in-from-top-full group-[.toaster]:data-[state=open]:sm:slide-in-from-top-full group-[.toaster]:max-w-sm group-[.toaster]:border group-[.toaster]:bg-card group-[.toaster]:text-card-foreground",
          title: "group-[.toast]:text-sm group-[.toast]:font-semibold group-[.toast]:leading-none group-[.toast]:text-foreground",
          description: "group-[.toast]:text-xs group-[.toast]:text-muted-foreground group-[.toast]:leading-relaxed",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground group-[.toast]:hover:bg-primary/90 group-[.toast]:transition-colors group-[.toast]:text-xs group-[.toast]:px-3 group-[.toast]:py-1.5 group-[.toast]:rounded-md group-[.toast]:font-medium",
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground group-[.toast]:hover:bg-muted/90 group-[.toast]:transition-colors group-[.toast]:text-xs group-[.toast]:px-3 group-[.toast]:py-1.5 group-[.toast]:rounded-md group-[.toast]:font-medium",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
