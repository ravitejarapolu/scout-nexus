import { cn } from "@/lib/utils"
import { useSidebar } from "@/components/ui/sidebar"
import {Badge} from "@/components/ui/badge"

interface LogoProps extends React.SVGProps<SVGSVGElement> {
  size?: number | "sm" | "lg"
  className?: string
}

interface ScoutLogoProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "lg" | "xl"
  withText?: boolean
  textColor?: string
  className?: string
  withBadge?: boolean
  badgeText?: string
}

export function Logo({ size = 25, className, ...props }: LogoProps) {
  const numericSize = typeof size === "number" ? size : size === "sm" ? 25 : size === "lg" ? 40 : size === "xl" ? 100 : 25
  
  return (
    <svg
      version="1.0"
      xmlns="http://www.w3.org/2000/svg"
      width={numericSize}
      height={numericSize}
      viewBox="0 0 142 142"
      preserveAspectRatio="xMidYMid meet"
      className={cn("text-[#5386b7]", className)}
      {...props}
    >
      <g fill="currentColor" transform="translate(0, 20)">
        <path d="M 4 120.7 c 0 -4.8 11.9 -11.3 30.5 -16.7 19.5 -5.5 22.1 -8 13.9 -12.7 -2.7 -1.6 -7 -4.9 -9.6 -7.4 -4.5 -4.3 -4.8 -5 -4.8 -9.5 0 -9.7 4.2 -13.3 22 -18.9 16.4 -5.2 19.5 -6.4 24.6 -9.7 4.6 -2.9 4.6 -2.9 0 -7.8 -2.5 -2.7 -4.6 -5.5 -4.6 -6.3 0 -1.1 3.1 -1.5 14.5 -2 8 -0.4 15.2 -0.4 16 -0.1 1.2 0.5 1.5 3.3 1.5 16.5 0 18.3 -0.4 18.9 -7.5 11.9 -4 -4 -4 -4 -12.7 0.4 -4.8 2.4 -13.9 6.3 -20.3 8.6 -6.3 2.4 -12 4.9 -12.6 5.6 -1.7 2.1 2.3 4.8 13.4 8.8 17.7 6.5 23.7 11.3 23.7 18.8 0 4.9 -4.4 13 -9.5 17.7 -4.5 4.1 -4.5 4.1 -41.5 4.1 -29.4 0 -37 -0.3 -37 -1.3 z" />
      </g>
    </svg>
  )
}

export function ScoutLogo({ size, withText, className, withBadge, badgeText, textColor="white", ...props }: ScoutLogoProps) {
  // Get sidebar state to make logo responsive
  let isCollapsed = false
  try {
    const sidebar = useSidebar()
    isCollapsed = sidebar?.state === "collapsed"
  } catch {
    // useSidebar hook not available (component used outside SidebarProvider)
    isCollapsed = false
  }
  
  // Responsive sizing based on sidebar state and size prop
  const getLogoSize = () => {
    if (isCollapsed) {
      // When collapsed, make logo larger to fill the available space
      if (size === "xl") return 40
      if (size === "lg") return 36
      return 32 // Default for collapsed state
    }
    
    // When expanded, make logo height match text height for perfect alignment
    if (size === "xl") return 30  // Match text-xl height (~28px)
    if (size === "lg") return 26  // Match text-lg height (~24px)
    return 22 // Match text-base height (~20px)
  }
  
  const logoSize = getLogoSize()
  const shouldShowText = withText && !isCollapsed
  
  // Adjust text size to be proportional to logo
  const getTextSize = () => {
    if (size === "xl") return "text-xl"      // ~20px text
    if (size === "lg") return "text-lg"     // ~18px text  
    return "text-base"                      // ~16px text
  }
  
  const textSize = getTextSize()
  
  if (shouldShowText) {
    return (
      <div className={cn("flex items-baseline gap-0.5 transition-all duration-300 ease-in-out", className)} {...props}>
        <div className="flex-shrink-0">
          <Logo size={logoSize} />
        </div>
        <div className="flex-shrink-0 transition-all duration-300 ease-in-out">
          <span className={cn(
            `font-bold text-${textColor} leading-none tracking-wide whitespace-nowrap`,
            textSize
          )}>
            SCOUT {withBadge && <Badge variant="outline" className="text-[9px] align-middle border-none bg-purple-500 hover:bg-purple-500 leading-none text-white">{badgeText}</Badge>}
          </span>
        </div>
      </div>
    )
  }
  
  return <Logo size={logoSize} className={cn("", className)} />
}
