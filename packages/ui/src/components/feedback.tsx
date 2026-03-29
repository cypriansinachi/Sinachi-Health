"use client"

import * as React from "react"
import { cn } from "../lib/utils"

/**
 * ✨ Feedback Primitives Architecture
 * -----------------------------------
 * Components for managing loading states and async feedback.
 */

/** 🦴 Skeleton Primitive */
function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-surface-muted/10 border border-border/5", className)}
      {...props}
    />
  )
}
Skeleton.displayName = "Skeleton"

/** 🌀 Spinner Primitive */
interface SpinnerProps extends React.SVGAttributes<SVGSVGElement> {
  size?: number | string
}

function Spinner({ size = 16, className, ...props }: SpinnerProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("animate-spin opacity-40", className)}
      {...props}
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  )
}
Spinner.displayName = "Spinner"

export { Skeleton, Spinner }
