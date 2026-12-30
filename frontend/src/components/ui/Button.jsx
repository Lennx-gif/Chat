import * as React from "react"
import { cva } from "class-variance-authority"
import { cn } from "../../lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-primary via-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/20 hover:opacity-95 hover:shadow-xl hover:shadow-primary/30 cursor-pointer",
        destructive:
          "bg-gradient-to-r from-destructive to-destructive/80 text-destructive-foreground shadow-lg shadow-destructive/10 hover:opacity-95 cursor-pointer",
        outline:
          "border border-foreground/10 bg-transparent text-foreground hover:bg-foreground/5 cursor-pointer",
        secondary:
          "bg-foreground/5 border border-transparent text-foreground hover:bg-foreground/10 cursor-pointer",
        ghost: "hover:bg-foreground/5 text-foreground/60 hover:text-foreground cursor-pointer",
        link: "text-primary underline-offset-4 hover:underline cursor-pointer",
        glass:
          "bg-background/30 backdrop-blur-md border border-white/10 text-foreground hover:bg-background/50 shadow-md cursor-pointer",
      },
      size: {
        default: "h-12 px-6",
        sm: "h-9 px-4 text-[10px]",
        lg: "h-14 px-8 text-sm",
        icon: "size-11 rounded-2xl flex-shrink-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const Button = React.forwardRef(({ className, variant, size, ...props }, ref) => {
  return (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    />
  )
})
Button.displayName = "Button"

export { Button, buttonVariants }
