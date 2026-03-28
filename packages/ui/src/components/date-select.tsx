"use client"

import * as React from "react"
import { Calendar, CaretDown } from "@phosphor-icons/react"
import { cn } from "../lib/utils"
import { Button } from "./button"

interface DateSelectProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value?: string
  onDateSelect?: (value: string) => void
  label?: string
}

export const DateSelect = React.forwardRef<HTMLButtonElement, DateSelectProps>(
  ({ value = "Today", label, className, onDateSelect, ...props }, ref) => {
    return (
      <Button
        variant="outline"
        size="sm"
        ref={ref}
        className={cn(
          "h-9 rounded-xl px-4 text-[11px] font-bold uppercase tracking-wider bg-surface/80 border-border/40 backdrop-blur-md flex items-center gap-2 hover:bg-surface transition-all",
          className
        )}
        {...props}
      >
        <Calendar size={14} className="text-brand-primary/60" />
        <span className="text-foreground/80">{value}</span>
        <CaretDown size={12} className="opacity-20 ml-1" />
      </Button>
    )
  }
)

DateSelect.displayName = "DateSelect"
