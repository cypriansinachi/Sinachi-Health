"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "../lib/utils"



/**
 * 🧱 Layout Primitives Architecture (V8: Type-Safe + Modern)
 * -----------------------------------------------
 * These components form the spatial backbone of the application.
 * All dynamic classes are explicitly mapped or safelisted to ensure Tailwind compatibility.
 * 
 * TAILWIND_SAFELIST_HINT:
 * grid-cols-1 grid-cols-2 grid-cols-3 grid-cols-4 grid-cols-5 grid-cols-6 grid-cols-7 grid-cols-8 grid-cols-9 grid-cols-10 grid-cols-11 grid-cols-12
 * sm:grid-cols-1 sm:grid-cols-2 sm:grid-cols-3 sm:grid-cols-4 sm:grid-cols-5 sm:grid-cols-6 sm:grid-cols-7 sm:grid-cols-8 sm:grid-cols-12
 * md:grid-cols-1 md:grid-cols-2 md:grid-cols-3 md:grid-cols-4 md:grid-cols-5 md:grid-cols-6 md:grid-cols-7 md:grid-cols-8 md:grid-cols-12
 * lg:grid-cols-1 lg:grid-cols-2 lg:grid-cols-3 lg:grid-cols-4 lg:grid-cols-5 lg:grid-cols-6 lg:grid-cols-7 lg:grid-cols-8 lg:grid-cols-12
 * xl:grid-cols-1 xl:grid-cols-2 xl:grid-cols-3 xl:grid-cols-4 xl:grid-cols-5 xl:grid-cols-6 xl:grid-cols-7 xl:grid-cols-8 xl:grid-cols-12
 */

// ─── Token Types ─────────────────────────────────────────────────────────────

type SpacingToken = 0 | 0.5 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 14 | 16 | 20 | 24 | 28 | 32 | 36 | 40 | 44 | 48 | 52 | 56 | 60 | 64 | 72 | 80 | 96
type ColsToken = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12
type RowsToken = 1 | 2 | 3 | 4 | 5 | 6
type Responsive<T> = T | { initial?: T; sm?: T; md?: T; lg?: T; xl?: T }

// ─── Shared Layout Props ──────────────────────────────────────────────────────

interface LayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  asChild?: boolean
  as?: React.ElementType
  gap?: Responsive<SpacingToken>
  p?: Responsive<SpacingToken>
  px?: Responsive<SpacingToken>
  py?: Responsive<SpacingToken>
  pt?: Responsive<SpacingToken>
  pr?: Responsive<SpacingToken>
  pb?: Responsive<SpacingToken>
  pl?: Responsive<SpacingToken>
  m?: Responsive<SpacingToken>
  mx?: Responsive<SpacingToken>
  my?: Responsive<SpacingToken>
  mt?: Responsive<SpacingToken>
  mr?: Responsive<SpacingToken>
  mb?: Responsive<SpacingToken>
  ml?: Responsive<SpacingToken>
}

// ─── Explicit Class Maps (Tailwind JIT Safety) ────────────────────────────────

const spacingMap: Record<SpacingToken, string> = {
  0: "0", 0.5: "0.5", 1: "1", 1.5: "1.5", 2: "2", 2.5: "2.5", 3: "3", 3.5: "3.5",
  4: "4", 5: "5", 6: "6", 7: "7", 8: "8", 9: "9", 10: "10", 11: "11", 12: "12",
  14: "14", 16: "16", 20: "20", 24: "24", 28: "28", 32: "32", 36: "36", 40: "40",
  44: "44", 48: "48", 52: "52", 56: "56", 60: "60", 64: "64", 72: "72", 80: "80", 96: "96",
}

const colsMap: Record<ColsToken, string> = {
  1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3", 4: "grid-cols-4",
  5: "grid-cols-5", 6: "grid-cols-6", 7: "grid-cols-7", 8: "grid-cols-8",
  9: "grid-cols-9", 10: "grid-cols-10", 11: "grid-cols-11", 12: "grid-cols-12",
}

const rowsMap: Record<RowsToken, string> = {
  1: "grid-rows-1", 2: "grid-rows-2", 3: "grid-rows-3",
  4: "grid-rows-4", 5: "grid-rows-5", 6: "grid-rows-6",
}

const directionMap: Record<string, string> = {
  "row": "flex-row", "col": "flex-col",
  "row-reverse": "flex-row-reverse", "col-reverse": "flex-col-reverse",
}
const alignMap: Record<string, string> = {
  "start": "items-start", "center": "items-center", "end": "items-end",
  "baseline": "items-baseline", "stretch": "items-stretch",
}
const justifyMap: Record<string, string> = {
  "start": "justify-start", "center": "justify-center", "end": "justify-end",
  "between": "justify-between", "around": "justify-around", "evenly": "justify-evenly",
}
const wrapMap: Record<string, string> = {
  "wrap": "flex-wrap", "nowrap": "flex-nowrap", "wrap-reverse": "flex-wrap-reverse",
}
const flowMap: Record<string, string> = {
  "row": "grid-flow-row", "col": "grid-flow-col", "dense": "grid-flow-dense",
  "row-dense": "grid-flow-row-dense", "col-dense": "grid-flow-col-dense",
}

// ─── Responsive Class Resolver ────────────────────────────────────────────────

/** Resolves a value (or responsive object) into a single Tailwind class string. */
const resolveClass = (val: string, prefix: string, map?: Record<string, string>): string => {
  if (map) return map[val] ?? ""
  const token = spacingMap[val as unknown as SpacingToken]
  return token ? `${prefix}-${token}` : ""
}

const getResponsiveClasses = (
  prop: Responsive<unknown> | undefined,
  prefix: string,
  map?: Record<string, string>
): string => {
  if (prop === undefined) return ""

  if (typeof prop !== "object" || prop === null) {
    return resolveClass(String(prop), prefix, map)
  }

  const responsive = prop as { initial?: unknown; sm?: unknown; md?: unknown; lg?: unknown; xl?: unknown }
  const classes: string[] = []

  if (responsive.initial !== undefined)
    classes.push(resolveClass(String(responsive.initial), prefix, map))
  if (responsive.sm !== undefined) {
    const c = resolveClass(String(responsive.sm), prefix, map)
    if (c) classes.push(`sm:${c}`)
  }
  if (responsive.md !== undefined) {
    const c = resolveClass(String(responsive.md), prefix, map)
    if (c) classes.push(`md:${c}`)
  }
  if (responsive.lg !== undefined) {
    const c = resolveClass(String(responsive.lg), prefix, map)
    if (c) classes.push(`lg:${c}`)
  }
  if (responsive.xl !== undefined) {
    const c = resolveClass(String(responsive.xl), prefix, map)
    if (c) classes.push(`xl:${c}`)
  }

  return classes.join(" ")
}

// ─── Shared Spacing Classes Helper ───────────────────────────────────────────

const spacingClasses = (p: LayoutProps) => [
  getResponsiveClasses(p.p, "p"),
  getResponsiveClasses(p.px, "px"),
  getResponsiveClasses(p.py, "py"),
  getResponsiveClasses(p.pt, "pt"),
  getResponsiveClasses(p.pr, "pr"),
  getResponsiveClasses(p.pb, "pb"),
  getResponsiveClasses(p.pl, "pl"),
  getResponsiveClasses(p.m, "m"),
  getResponsiveClasses(p.mx, "mx"),
  getResponsiveClasses(p.my, "my"),
  getResponsiveClasses(p.mt, "mt"),
  getResponsiveClasses(p.mr, "mr"),
  getResponsiveClasses(p.mb, "mb"),
  getResponsiveClasses(p.ml, "ml"),
]

// ─── Flex Primitive ───────────────────────────────────────────────────────────

interface FlexProps extends LayoutProps {
  direction?: Responsive<"row" | "col" | "row-reverse" | "col-reverse">
  align?: Responsive<"start" | "center" | "end" | "baseline" | "stretch">
  justify?: Responsive<"start" | "center" | "end" | "between" | "around" | "evenly">
  wrap?: Responsive<"wrap" | "nowrap" | "wrap-reverse">
  inline?: boolean
}

export const Flex = React.forwardRef<HTMLDivElement, FlexProps>(
  ({ asChild, as, direction, align, justify, wrap, gap, p, px, py, pt, pr, pb, pl, m, mx, my, mt, mr, mb, ml, inline, className, ...props }, ref) => {
    const Component = asChild ? Slot : (as ?? "div") as React.ElementType
    return (
      <Component
        ref={ref}
        className={cn(
          inline ? "inline-flex" : "flex",
          getResponsiveClasses(direction, "flex", directionMap),
          getResponsiveClasses(align, "items", alignMap),
          getResponsiveClasses(justify, "justify", justifyMap),
          getResponsiveClasses(wrap, "flex", wrapMap),
          getResponsiveClasses(gap, "gap"),
          ...spacingClasses({ p, px, py, pt, pr, pb, pl, m, mx, my, mt, mr, mb, ml }),
          className
        )}
        {...props}
      />
    )
  }
)
Flex.displayName = "Flex"

// ─── Stack Primitives ─────────────────────────────────────────────────────────

export const Stack = React.forwardRef<HTMLDivElement, FlexProps>(
  (props, ref) => <Flex ref={ref} direction="col" {...props} />
)
Stack.displayName = "Stack"

export const VStack = Stack

export const HStack = React.forwardRef<HTMLDivElement, FlexProps>(
  (props, ref) => <Flex ref={ref} direction="row" align="center" {...props} />
)
HStack.displayName = "HStack"

// ─── Grid Primitive ───────────────────────────────────────────────────────────

interface GridProps extends LayoutProps {
  cols?: Responsive<ColsToken>
  rows?: Responsive<RowsToken>
  flow?: Responsive<"row" | "col" | "dense" | "row-dense" | "col-dense">
  gapX?: Responsive<SpacingToken>
  gapY?: Responsive<SpacingToken>
}

export const Grid = React.forwardRef<HTMLDivElement, GridProps>(
  ({ asChild, as, cols, rows, flow, gap, gapX, gapY, p, px, py, pt, pr, pb, pl, m, mx, my, mt, mr, mb, ml, className, ...props }, ref) => {
    const Component = asChild ? Slot : (as ?? "div") as React.ElementType
    return (
      <Component
        ref={ref}
        className={cn(
          "grid",
          getResponsiveClasses(cols, "", colsMap),
          getResponsiveClasses(rows, "", rowsMap),
          getResponsiveClasses(flow, "", flowMap),
          getResponsiveClasses(gap, "gap"),
          getResponsiveClasses(gapX, "gap-x"),
          getResponsiveClasses(gapY, "gap-y"),
          ...spacingClasses({ p, px, py, pt, pr, pb, pl, m, mx, my, mt, mr, mb, ml }),
          className
        )}
        {...props}
      />
    )
  }
)
Grid.displayName = "Grid"

// ─── Box Primitive ────────────────────────────────────────────────────────────

export const Box = React.forwardRef<HTMLDivElement, LayoutProps>(
  ({ asChild, as, p, px, py, pt, pr, pb, pl, m, mx, my, mt, mr, mb, ml, className, ...props }, ref) => {
    const Component = asChild ? Slot : (as ?? "div") as React.ElementType
    return (
      <Component
        ref={ref}
        className={cn(
          ...spacingClasses({ p, px, py, pt, pr, pb, pl, m, mx, my, mt, mr, mb, ml }),
          className
        )}
        {...props}
      />
    )
  }
)
Box.displayName = "Box"

// ─── Container Primitive ──────────────────────────────────────────────────────

export const Container = React.forwardRef<HTMLDivElement, LayoutProps>(
  ({ asChild, as, className, ...props }, ref) => {
    const Component = asChild ? Slot : (as ?? "div") as React.ElementType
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

// ─── Spacer Primitive ─────────────────────────────────────────────────────────
// ✅ Modern approach: flex={true} uses Tailwind class (no inline styles).
// For fixed spacing, prefer gap on Stack/Grid instead.

export const Spacer = ({ flex = false }: { flex?: boolean }) => {
  if (flex) {
    return <div className="flex-1 shrink-0" aria-hidden="true" />
  }
  // When not flex, callers should prefer gap={n} on their parent Stack/Grid.
  // This no-op variant is kept for backward compatibility only.
  return null
}
Spacer.displayName = "Spacer"
