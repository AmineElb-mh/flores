import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

/**
 * FLORES.-knop: de "pill" uit het design
 * (border-radius 999px · padding 16px 30px · Jost 500 15px · letter-spacing .04em).
 */
const buttonStyles = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-transparent font-sans font-medium whitespace-nowrap no-underline transition-[background-color,color,border-color,transform] duration-200 select-none active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        /** Rozenrode CTA */
        default: "bg-primary text-primary-foreground hover:bg-rose-950",
        /** Niet-geselecteerde pill: 1px zwarte rand */
        outline:
          "border-ink bg-transparent text-ink hover:bg-ink hover:text-cream aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground",
        /** Crème pill (op terracotta blok) */
        cream: "bg-cream text-ink hover:bg-white",
        secondary: "bg-secondary text-secondary-foreground hover:bg-blush-300",
        ghost: "hover:bg-gypsophila",
        destructive: "bg-destructive text-white hover:bg-destructive/90",
        link: "rounded-none px-0 text-ink underline-offset-4 hover:underline",
      },
      size: {
        default: "px-[30px] py-4 text-pill tracking-pill",
        sm: "px-5 py-2.5 text-label tracking-pill",
        lg: "px-9 py-5 text-base tracking-pill",
        icon: "size-11",
        "icon-sm": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

/** Merge-veilig: conflicterende klassen (bv. border-transparent vs border-ink) worden opgelost. */
const buttonVariants = (props?: Parameters<typeof buttonStyles>[0]) => cn(buttonStyles(props))

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonStyles> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  )
}

export { Button, buttonVariants }
