import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Botón TuHogar.: píldora, 40px (md) o 32px (sm), Source Sans 600 14px.
 * Hover del primario a terracota oscuro; secundario y ghost pasan a surface-2.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border border-transparent text-sm font-semibold transition-[background-color,box-shadow,color] duration-150 ease-th disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 outline-none focus-visible:shadow-[var(--th-focus-ring)] aria-invalid:border-error",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        destructive: "bg-error-bg text-error hover:bg-[color-mix(in_srgb,var(--th-error)_18%,var(--th-surface))]",
        outline: "border-border bg-surface text-foreground hover:bg-surface-2",
        secondary: "border-border bg-surface text-foreground hover:bg-surface-2",
        ghost: "text-foreground hover:bg-surface-2",
        link: "text-primary underline-offset-4 hover:underline",
        whatsapp: "bg-whatsapp text-whatsapp-fg hover:bg-[color-mix(in_srgb,#25D366_88%,black)]",
      },
      size: {
        default: "min-h-10 px-6 has-[>svg]:px-5",
        sm: "min-h-8 px-4 has-[>svg]:px-3.5",
        lg: "min-h-12 px-7 text-base",
        icon: "size-10",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
