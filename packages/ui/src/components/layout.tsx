"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "../lib/utils"

/**
 * 🧱 Layout Primitives Architecture (V7: JIT-Safe)
 * -----------------------------------------------
 * These components form the spatial backbone of the application.
 * All dynamic classes are explicitly mapped or safelisted to ensure Tailwind JIT compatibility.
 * 
 * TAILWIND_SAFELIST:
 * grid-cols-1 grid-cols-2 grid-cols-3 grid-cols-4 grid-cols-5 grid-cols-6 grid-cols-7 grid-cols-8 grid-cols-9 grid-cols-10 grid-cols-11 grid-cols-12
 * sm:grid-cols-1 sm:grid-cols-2 sm:grid-cols-3 sm:grid-cols-4 sm:grid-cols-5 sm:grid-cols-6 sm:grid-cols-7 sm:grid-cols-8 sm:grid-cols-9 sm:grid-cols-10 sm:grid-cols-11 sm:grid-cols-12
 * md:grid-cols-1 md:grid-cols-2 md:grid-cols-3 md:grid-cols-4 md:grid-cols-5 md:grid-cols-6 md:grid-cols-7 md:grid-cols-8 md:grid-cols-9 md:grid-cols-10 md:grid-cols-11 md:grid-cols-12
 * lg:grid-cols-1 lg:grid-cols-2 lg:grid-cols-3 lg:grid-cols-4 lg:grid-cols-5 lg:grid-cols-6 lg:grid-cols-7 lg:grid-cols-8 lg:grid-cols-9 lg:grid-cols-10 lg:grid-cols-11 lg:grid-cols-12
 * xl:grid-cols-1 xl:grid-cols-2 xl:grid-cols-3 xl:grid-cols-4 xl:grid-cols-5 xl:grid-cols-6 xl:grid-cols-7 xl:grid-cols-8 xl:grid-cols-9 xl:grid-cols-10 xl:grid-cols-11 xl:grid-cols-12
 * gap-0 gap-0.5 gap-1 gap-1.5 gap-2 gap-2.5 gap-3 gap-3.5 gap-4 gap-5 gap-6 gap-7 gap-8 gap-9 gap-10 gap-11 gap-12 gap-14 gap-16 gap-20 gap-24 gap-28 gap-32 gap-36 gap-40 gap-44 gap-48 gap-52 gap-56 gap-60 gap-64 gap-72 gap-80 gap-96
 * sm:gap-0 sm:gap-0.5 sm:gap-1 sm:gap-1.5 sm:gap-2 sm:gap-2.5 sm:gap-3 sm:gap-3.5 sm:gap-4 sm:gap-5 sm:gap-6 sm:gap-7 sm:gap-8 sm:gap-9 sm:gap-10 sm:gap-11 sm:gap-12 sm:gap-14 sm:gap-16 sm:gap-20 sm:gap-24 sm:gap-28 sm:gap-32 sm:gap-36 sm:gap-40 sm:gap-44 sm:gap-48 sm:gap-52 sm:gap-56 sm:gap-60 sm:gap-64 sm:gap-72 sm:gap-80 sm:gap-96
 * md:gap-0 md:gap-0.5 md:gap-1 md:gap-1.5 md:gap-2 md:gap-2.5 md:gap-3 md:gap-3.5 md:gap-4 md:gap-5 md:gap-6 md:gap-7 md:gap-8 md:gap-9 md:gap-10 md:gap-11 md:gap-12 md:gap-14 md:gap-16 md:gap-20 md:gap-24 md:gap-28 md:gap-32 md:gap-36 md:gap-40 md:gap-44 md:gap-48 md:gap-52 md:gap-56 md:gap-60 md:gap-64 md:gap-72 md:gap-80 md:gap-96
 * lg:gap-0 lg:gap-0.5 lg:gap-1 lg:gap-1.5 lg:gap-2 lg:gap-2.5 lg:gap-3 lg:gap-3.5 lg:gap-4 lg:gap-5 lg:gap-6 lg:gap-7 lg:gap-8 lg:gap-9 lg:gap-10 lg:gap-11 lg:gap-12 lg:gap-14 lg:gap-16 lg:gap-20 lg:gap-24 lg:gap-28 lg:gap-32 lg:gap-36 lg:gap-40 lg:gap-44 lg:gap-48 lg:gap-52 lg:gap-56 lg:gap-60 lg:gap-64 lg:gap-72 lg:gap-80 lg:gap-96
 * xl:gap-0 xl:gap-0.5 xl:gap-1 xl:gap-1.5 xl:gap-2 xl:gap-2.5 xl:gap-3 xl:gap-3.5 xl:gap-4 xl:gap-5 xl:gap-6 xl:gap-7 xl:gap-8 xl:gap-9 xl:gap-10 xl:gap-11 xl:gap-12 xl:gap-14 xl:gap-16 xl:gap-20 xl:gap-24 xl:gap-28 xl:gap-32 xl:gap-36 xl:gap-40 xl:gap-44 xl:gap-48 xl:gap-52 xl:gap-56 xl:gap-60 xl:gap-64 xl:gap-72 xl:gap-80 xl:gap-96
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

// 🗺️ Explicit Class Maps for Tailwind JIT Safety
const spacingMap: any = {
  0: "0", 0.5: "0.5", 1: "1", 1.5: "1.5", 2: "2", 2.5: "2.5", 3: "3", 3.5: "3.5", 4: "4", 5: "5", 6: "6", 7: "7", 8: "8", 9: "9", 10: "10", 11: "11", 12: "12", 14: "14", 16: "16", 20: "20", 24: "24", 28: "28", 32: "32", 36: "36", 40: "40", 44: "44", 48: "48", 52: "52", 56: "56", 60: "60", 64: "64", 72: "72", 80: "80", 96: "96"
}

const colsMap: any = {
  1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3", 4: "grid-cols-4", 5: "grid-cols-5", 6: "grid-cols-6", 7: "grid-cols-7", 8: "grid-cols-8", 9: "grid-cols-9", 10: "grid-cols-10", 11: "grid-cols-11", 12: "grid-cols-12"
}

const rowsMap: any = {
  1: "grid-rows-1", 2: "grid-rows-2", 3: "grid-rows-3", 4: "grid-rows-4", 5: "grid-rows-5", 6: "grid-rows-6"
}

const directionMap: any = { "row": "flex-row", "col": "flex-col", "row-reverse": "flex-row-reverse", "col-reverse": "flex-col-reverse" }
const alignMap: any = { "start": "items-start", "center": "items-center", "end": "items-end", "baseline": "items-baseline", "stretch": "items-stretch" }
const justifyMap: any = { "start": "justify-start", "center": "justify-center", "end": "justify-end", "between": "justify-between", "around": "justify-around", "evenly": "justify-evenly" }
const wrapMap: any = { "wrap": "flex-wrap", "nowrap": "flex-nowrap", "wrap-reverse": "flex-wrap-reverse" }
const flowMap: any = { "row": "grid-flow-row", "col": "grid-flow-col", "dense": "grid-flow-dense", "row-dense": "grid-flow-row-dense", "col-dense": "grid-flow-col-dense" }

const getResponsiveClasses = (
  prop: Responsive<any> | undefined,
  prefix: string,
  map?: Record<string, string>
) => {
  if (prop === undefined) return ""
  
  const getSingleClass = (val: any) => {
    const key = String(val)
    if (map && map[key]) return map[key]
    // Fallback for spacing tokens which use the prefix
    if (prefix && spacingMap[key]) return `${prefix}-${spacingMap[key]}`
    return ""
  }

  if (typeof prop !== "object") return getSingleClass(prop)

  const classes: string[] = []
  if (prop.initial !== undefined) classes.push(getSingleClass(prop.initial))
  if (prop.sm !== undefined) { const c = getSingleClass(prop.sm); if(c) classes.push(`sm:${c}`) }
  if (prop.md !== undefined) { const c = getSingleClass(prop.md); if(c) classes.push(`md:${c}`) }
  if (prop.lg !== undefined) { const c = getSingleClass(prop.lg); if(c) classes.push(`lg:${c}`) }
  if (prop.xl !== undefined) { const c = getSingleClass(prop.xl); if(c) classes.push(`xl:${c}`) }
  
  return classes.join(" ")
}

/** 🌐 Flex Primitive */
interface FlexProps extends LayoutProps {
  direction?: Responsive<"row" | "col" | "row-reverse" | "col-reverse">
  align?: Responsive<"start" | "center" | "end" | "baseline" | "stretch">
  justify?: Responsive<"start" | "center" | "end" | "between" | "around" | "evenly">
  wrap?: Responsive<"wrap" | "nowrap" | "wrap-reverse">
}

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

/** 🥞 Stack Primitives (VStack/HStack) */
export const Stack = React.forwardRef<HTMLDivElement, FlexProps>(
  (props, ref) => <Flex ref={ref} direction="col" {...props} />
)
Stack.displayName = "Stack"

export const VStack = Stack

export const HStack = React.forwardRef<HTMLDivElement, FlexProps>(
  (props, ref) => <Flex ref={ref} direction="row" align="center" {...props} />
)
HStack.displayName = "HStack"

/** 📐 Grid Primitive */
interface GridProps extends LayoutProps {
  cols?: Responsive<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12>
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
          getResponsiveClasses(cols, "", colsMap),
          getResponsiveClasses(rows, "", rowsMap),
          getResponsiveClasses(flow, "", flowMap),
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
