"use client"

import * as React from "react"
import { cn } from "../lib/utils"
import { Text, Heading } from "./typography/typography"
import { Box, Flex } from "./layout"

/**
 * 📊 Data Display Primitives Architecture
 * ---------------------------------------
 * Components for presenting information and status.
 */

/** 🏷️ Badge Primitive */
interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "brand" | "secondary" | "accent" | "success" | "error" | "warning" | "info" | "outline"
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = "brand", ...props }, ref) => {
    const variants = {
      brand: "bg-brand-primary/10 text-brand-primary border-brand-primary/20",
      secondary: "bg-brand-secondary/10 text-brand-secondary border-brand-secondary/20",
      accent: "bg-brand-accent/10 text-brand-accent border-brand-accent/20",
      success: "bg-success/10 text-success border-success/20",
      error: "bg-error/10 text-error border-error/20",
      warning: "bg-warning/10 text-warning border-warning/20",
      info: "bg-info/10 text-info border-info/20",
      outline: "bg-transparent text-text-muted border-border/40",
    }

    return (
      <Box
        ref={ref}
        as="div"
        className={cn(
          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[9px] font-black uppercase tracking-widest transition-colors",
          variants[variant],
          className
        )}
        {...props}
      />
    )
  }
)
Badge.displayName = "Badge"

/** 📈 MetricCard Primitive */

// 1. We strictly type the valid status strings to ensure we can't misspell "Good" or "Healthy"
export type MetricStatus = "Good" | "Healthy" | "Normal" | "Low" | "High" | "Risk" | "Warning";

interface MetricCardProps extends React.HTMLAttributes<HTMLDivElement> {
  // 2. We use React.ElementType for the icon instead of 'any' to ensure it takes a valid component
  icon: React.ElementType
  label: string
  value: string | number
  unit?: string
  status?: MetricStatus
  color?: string
  bg?: string
}

const MetricCard = React.forwardRef<HTMLDivElement, MetricCardProps>(
  ({ icon: Icon, label, value, unit, status, color, bg, className, ...props }, ref) => {
    
    // 3. We strictly type the semantic coloring map to valid Badge variant keys
    const statusVariants: Record<MetricStatus, BadgeProps["variant"]> = {
      "Good": "success",
      "Healthy": "success",
      "Normal": "info",
      "Low": "error",
      "High": "error",
      "Risk": "error",
      "Warning": "warning"
    };

    // Ensure we handle undefined status gracefully and fall back to "outline"
    const variant: BadgeProps["variant"] = (status && statusVariants[status]) 
        ? statusVariants[status] 
        : "outline";

    return (
      <Box 
        ref={ref}
        className={cn(
          "bg-surface border border-border/60 p-6 rounded-[24px] hover:shadow-premium transition-all duration-500 group flex flex-col shadow-sm",
          className
        )}
        {...props}
      >
        <Flex align="center" justify="between" className="mb-4">
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center transition-all group-hover:scale-110", bg || "bg-brand-primary/5", color || "text-brand-primary")}>
            <Icon size={20} weight="fill" />
          </div>
          {status && <Badge variant={variant}>{status}</Badge>}
        </Flex>
        <div className="flex flex-col gap-0.5 mt-auto">
          <Text variant="tiny" className="font-bold text-text-muted uppercase tracking-widest opacity-60 mb-2">{label}</Text>
          <div className="flex items-baseline gap-1">
            <Heading variant="h4" className="text-2xl font-black text-foreground tracking-tight">{value}</Heading>
            {unit && <span className="text-xs font-bold text-text-muted/40">{unit}</span>}
          </div>
        </div>
      </Box>
    );
  }
);
MetricCard.displayName = "MetricCard"

export { Badge, MetricCard }
