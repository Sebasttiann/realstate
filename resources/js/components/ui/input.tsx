import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-11 w-full min-w-0 rounded-[12px] border border-border bg-surface px-4 text-base text-foreground transition-[border-color,box-shadow] duration-150 ease-th outline-none placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground file:mr-3 file:inline-flex file:h-8 file:cursor-pointer file:rounded-full file:border-0 file:bg-surface-2 file:px-3 file:text-sm file:font-semibold file:text-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "focus-visible:border-primary focus-visible:shadow-[var(--th-focus-ring)]",
        "aria-invalid:border-error",
        className
      )}
      {...props}
    />
  )
}

export { Input }
