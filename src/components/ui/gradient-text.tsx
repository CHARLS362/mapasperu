import { cn } from "@/lib/utils"
import React from "react"

const GradientText = React.forwardRef<
  HTMLSpanElement,
  {
    children: React.ReactNode
    className?: string
    [key: string]: any
  }
>(({ children, className, ...props }, ref) => {
  return (
    <span
      {...props}
      ref={ref}
      className={cn(
        "bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent",
        className
      )}
    >
      {children}
    </span>
  )
})

GradientText.displayName = "GradientText"

export { GradientText }