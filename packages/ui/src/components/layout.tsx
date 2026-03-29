"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "../lib/utils"

/**
 * 🧱 Layout Primitives Architecture (V2: Responsive)
 * -----------------------------------------------
 * These components form the spatial backbone of the application.
 */

type SpacingToken = 0 | 0.5 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 14 | 16 | 20 | 24 | 28 | 32 | 36 | 40 | 44 | 48 | 52 | 56 | 60 | 64 | 72 | 80 | 96
type Responsive<T> = T | { initial?: T; sm?: T; md?: T; lg?: T; xl?: T }

interface LayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean
  as?: any
  gap?: Responsive<SpacingToken>
  p?: Responsive<SpacingToken>
  px?: Responsive<SpacingToken>
  py?: Responsive<SpacingToken>
  m?: Responsive<SpacingToken>
  mx?: Responsive<SpacingToken>
  my?: Responsive<SpacingToken>
}

const getResponsiveClasses = (
  prop: Responsive<any> | undefined,
  prefix: string,
  map?: Record<string, string>
) => {
  if (prop === undefined) return ""
  
  const getClassName = (val: any, bp?: string) => {
    const pfx = bp ? `${bp}:` : ""
    if (map && map[String(val)]) {
       return `${pfx}${map[String(val)]}`
    }
    // Handle half-steps like 0.5 -> 0\.5
    const safeVal = String(val).replace(".", "\\.")
    return `${pfx}${prefix}-${safeVal}`
  }

  if (typeof prop !== "object") return getClassName(prop)

  return cn(
    prop.initial !== undefined && getClassName(prop.initial),
    prop.sm !== undefined && `sm:${getClassName(prop.sm, "sm").replace("sm:", "")}`, // Fix double prefixing
    prop.md !== undefined && `md:${getClassName(prop.md, "md").replace("md:", "")}`,
    prop.lg !== undefined && `lg:${getClassName(prop.lg, "lg").replace("lg:", "")}`,
    prop.xl !== undefined && `xl:${getClassName(prop.xl, "xl").replace("xl:", "")}`
  )
}

/** 🌐 Flex Primitive */
interface FlexProps extends LayoutProps {
  direction?: Responsive<"row" | "col" | "row-reverse" | "col-reverse">
  align?: Responsive<"start" | "center" | "end" | "baseline" | "stretch">
  justify?: Responsive<"start" | "center" | "end" | "between" | "around" | "evenly">
  wrap?: Responsive<"wrap" | "nowrap" | "wrap-reverse">
}

const directionMap = { "row": "flex-row", "col": "flex-col", "row-reverse": "flex-row-reverse", "col-reverse": "flex-col-reverse" }
const alignMap = { "start": "items-start", "center": "items-center", "end": "items-end", "baseline": "items-baseline", "stretch": "items-stretch" }
const justifyMap = { "start": "justify-start", "center": "justify-center", "end": "justify-end", "between": "justify-between", "around": "justify-around", "evenly": "justify-evenly" }
const wrapMap = { "wrap": "flex-wrap", "nowrap": "flex-nowrap", "wrap-reverse": "flex-wrap-reverse" }

export const Flex = React.forwardRef<HTMLDivElement, FlexProps>(
  ({ asChild, as, direction, align, justify, wrap, gap, p, px, py, m, mx, my, className, ...props }, ref) => {
    const Component = asChild ? Slot : (as || "div")
    
    return (
      <Component
        ref={ref}
        className={cn(
          "flex",
          getResponsiveClasses(direction, "flex", directionMap),
          getResponsiveClasses(align, "items", alignMap),
          getResponsiveClasses(justify, "justify", justifyMap),
          getResponsiveClasses(wrap, "flex", wrapMap),
          getResponsiveClasses(gap, "gap"),
          getResponsiveClasses(p, "p"),
          getResponsiveClasses(px, "px"),
          getResponsiveClasses(py, "py"),
          getResponsiveClasses(m, "m"),
          getResponsiveClasses(mx, "mx"),
          getResponsiveClasses(my, "my"),
          className
        )}
        {...props}
      />
    )
  }
)
Flex.displayName = "Flex"

/** 📐 Grid Primitive */
interface GridProps extends LayoutProps {
  cols?: Responsive<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13>
  rows?: Responsive<1 | 2 | 3 | 4 | 5 | 6>
  flow?: Responsive<"row" | "col" | "dense" | "row-dense" | "col-dense">
}

export const Grid = React.forwardRef<HTMLDivElement, GridProps>(
  ({ asChild, as, cols, rows, flow, gap, p, px, py, m, mx, my, className, ...props }, ref) => {
    const Component = asChild ? Slot : (as || "div")
    
    return (
      <Component
        ref={ref}
        className={cn(
          "grid",
          getResponsiveClasses(cols, "grid-cols"),
          getResponsiveClasses(rows, "grid-rows"),
          getResponsiveClasses(flow, "grid-flow"), // Needs a map but usually just row/col
          getResponsiveClasses(gap, "gap"),
          getResponsiveClasses(p, "p"),
          getResponsiveClasses(px, "px"),
          getResponsiveClasses(py, "py"),
          getResponsiveClasses(m, "m"),
          getResponsiveClasses(mx, "mx"),
          getResponsiveClasses(my, "my"),
          className
        )}
        {...props}
      />
    )
  }
)
Grid.displayName = "Grid"

/** 🥞 Stack Primitive (Vertical Flex) */
export const Stack = React.forwardRef<HTMLDivElement, FlexProps>(
  (props, ref) => <Flex ref={ref} direction="col" {...props} />
)
Stack.displayName = "Stack"

/** 📦 Container Primitive */
export const Container = React.forwardRef<HTMLDivElement, LayoutProps>(
  ({ asChild, as, className, ...props }, ref) => {
    const Component = asChild ? Slot : (as || "div")
    return (
      <Component
        ref={ref}
        className={cn("max-w-[1720px] mx-auto w-full", className)}
        {...props}
      />
    )
  }
)
Container.displayName = "Container"

/** ↔️ Spacer Primitive */
export const Spacer = ({ size = 1, axis }: { size?: number | string; axis?: "vertical" | "horizontal" }) => {
  const width = axis === "vertical" ? 1 : size
  const height = axis === "horizontal" ? 1 : size
  return (
    <span
      style={{
        display: "block",
        width,
        minWidth: width,
        height,
        minHeight: height,
      }}
      aria-hidden="true"
    />
  )
}
Spacer.displayName = "Spacer"
