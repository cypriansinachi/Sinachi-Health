"use client"

import * as React from "react"
// import { cn } from "../lib/utils"

/**
 *  Utility Primitives Architecture
 * ----------------------------------
 * Logic-based components for conditional rendering.
 */

interface ShowProps {
  when: boolean
  fallback?: React.ReactNode
  children: React.ReactNode
  className?: string
}

/** Show Primitive */
export const Show = ({ when, fallback = null, children, className }: ShowProps) => {
  if (!when) return <>{fallback}</>
  if (className) return <div className={className}>{children}</div>
  return <>{children}</>
}

interface HideProps {
  when: boolean
  children: React.ReactNode
  className?: string
}

/** Hide Primitive */
export const Hide = ({ when, children, className }: HideProps) => {
  if (when) return null
  if (className) return <div className={className}>{children}</div>
  return <>{children}</>
}
