"use client";

import * as React from 'react';
import { cn } from '../../lib/utils';

// ─── Token Types ──────────────────────────────────────────────────────────────

type HeadingLevel = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
type TextTag = 'p' | 'span' | 'div' | 'strong' | 'em' | 'small' | 'label';
type TextVariant = 'body-large' | 'body' | 'body-small' | 'tiny' | 'muted' | 'accent' | 'code';

// ─── Heading ──────────────────────────────────────────────────────────────────

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  as?: HeadingLevel;
  variant?: HeadingLevel;
  children: React.ReactNode;
}

const headingSizes: Record<HeadingLevel, string> = {
  h1: "text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight",
  h2: "text-3xl md:text-4xl font-bold tracking-tight",
  h3: "text-2xl md:text-3xl font-bold tracking-tight",
  h4: "text-xl md:text-2xl font-semibold",
  h5: "text-lg md:text-xl font-semibold",
  h6: "text-base md:text-lg font-semibold",
};

export const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ as: Tag = 'h2', variant, className = '', children, ...props }, ref) => {
    const level = variant ?? Tag;
    return (
      <Tag
        ref={ref}
        className={cn(
          "font-heading leading-tight transition-colors duration-200 text-foreground",
          headingSizes[level],
          className
        )}
        {...props}
      >
        {children}
      </Tag>
    );
  }
);
Heading.displayName = 'Heading';

// ─── Text ─────────────────────────────────────────────────────────────────────

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  as?: TextTag;
  variant?: TextVariant;
  children: React.ReactNode;
}

const textVariants: Record<TextVariant, string> = {
  'body-large': "text-lg md:text-xl text-text-medium",
  'body':       "text-base text-text-medium",
  'body-small': "text-sm text-text-medium",
  'tiny':       "text-xs text-text-muted font-medium",
  'muted':      "text-sm text-text-muted",
  'accent':     "text-base text-brand-primary font-medium",
  'code':       "text-sm font-mono bg-muted px-1.5 py-0.5 rounded border border-border/50",
};

export const Text = React.forwardRef<HTMLElement, TextProps>(
  ({ as: Tag = 'p', variant = 'body', className = '', children, ...props }, ref) => {
    return (
      // Polymorphic ref: TypeScript can't satisfy the full as-tag union;
      // ref as any is the accepted pattern used by Radix, Ariakit, etc.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      <Tag
        ref={ref as any}
        className={cn(
          "font-sans leading-relaxed transition-colors duration-200",
          textVariants[variant],
          className
        )}
        {...props}
      >
        {children}
      </Tag>
    );
  }
);
Text.displayName = 'Text';
