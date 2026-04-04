"use client"

import * as React from "react"
import { cn } from "../lib/utils"
import { Text, Heading } from "./typography/typography"
import { Box, Flex, VStack, HStack, Spacer } from "./layout"
import { Show } from "./utilities"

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
  ({ className, variant = "brand", children, ...props }, ref) => {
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
          "inline-flex items-center rounded-full border px-2.5 py-0.5 transition-colors",
          variants[variant],
          className
        )}
        {...props}
      >
        <Text variant="micro" className="text-inherit font-black uppercase tracking-widest">{children}</Text>
      </Box>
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
      <VStack
        p={4}
        ref={ref}
        className={cn(
          "min-h-[140px] bg-surface border border-border/40 rounded-sm shadow-sm relative overflow-hidden",
          className
        )}
        {...props}
      >
        <HStack align="center" justify="between">
          <Flex align="center" justify="center" className={cn("w-9 h-9 rounded-full shadow-sm", bg || "bg-brand-primary/5", color || "text-brand-primary")}>
            <Icon size={18} weight="bold" />
          </Flex>
          <Show when={!!status}>
            <Badge variant={variant} className="opacity-80 py-1">{status}</Badge>
          </Show>
        </HStack>

        <Spacer flex />

        <VStack>
          <Text variant="caption" className="text-text-muted/50 mb-1.5 leading-none">{label}</Text>
          <HStack align="baseline" className="mt-0.5">
            <Text variant="display" className="leading-none">{value}</Text>
            <Show when={!!unit}>
              <Text as="span" variant="sm" className="text-text-muted/40 ml-1 leading-none">{unit}</Text>
            </Show>
          </HStack>
        </VStack>
      </VStack>
    );
  }
);
MetricCard.displayName = "MetricCard"

export { Badge, MetricCard }
