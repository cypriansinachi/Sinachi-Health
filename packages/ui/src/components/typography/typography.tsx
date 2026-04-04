"use client";

import * as React from 'react';
import { cn } from '../../lib/utils';

// ─── Token Types ──────────────────────────────────────────────────────────────

type HeadingLevel = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
type HeadingSize = '1' | '2' | '3' | '4' | '5' | '6';
type TextTag = 'p' | 'span' | 'div' | 'strong' | 'em' | 'small' | 'label';
type TextVariant = 'display' | 'lg' | 'md' | 'sm' | 'xs' | 'label' | 'caption' | 'micro' | 'muted' | 'accent' | 'code';

// ─── Heading ──────────────────────────────────────────────────────────────────

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  as?: HeadingLevel;
  size?: HeadingSize;
  weight?: 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold' | 'black';
  color?: string;
  children: React.ReactNode;
}

const headingSizes: Record<HeadingSize, string> = {
  '1': "text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight",
  '2': "text-3xl md:text-4xl font-bold tracking-tight",
  '3': "text-2xl md:text-3xl font-bold tracking-tight",
  '4': "text-xl md:text-2xl font-semibold",
  '5': "text-lg md:text-xl font-semibold",
  '6': "text-base font-semibold",
};

export const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ as: Tag = 'h2', size, weight, color, className = '', children, ...props }, ref) => {
    // If size is provided, use it; otherwise fallback to the numeric portion of the Tag (h2 -> 2)
    const activeSize = size ?? (Tag.replace('h', '') as HeadingSize);
    return (
      <Tag
        ref={ref}
        className={cn(
          "font-heading leading-tight transition-colors duration-200 text-foreground",
          headingSizes[activeSize],
          weight && `font-${weight}`,
          color && color,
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
  weight?: 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold' | 'black';
  color?: string;
  children: React.ReactNode;
}

const textVariants: Record<TextVariant, string> = {
  'display': "text-2xl md:text-3xl font-bold tracking-tight text-foreground",
  'lg': "text-lg md:text-xl text-text-medium",
  'md': "text-base text-text-medium",
  'sm': "text-sm text-text-medium",
  'xs': "text-xs text-text-medium",
  'label': "text-lg font-bold text-foreground",
  'caption': "text-xs font-medium text-text-muted",
  'micro': "text-[10px]",
  'muted': "text-sm text-text-muted",
  'accent': "text-base text-brand-primary font-medium",
  'code': "text-sm font-mono bg-muted px-1.5 py-0.5 rounded border border-border/50",
};

export const Text = React.forwardRef<HTMLElement, TextProps>(
  ({ as: Tag = 'p', variant = 'body', weight, color, className = '', children, ...props }, ref) => {
    return (
      <Tag
        ref={ref as any}
        className={cn(
          "font-sans leading-relaxed transition-colors duration-200",
          textVariants[variant as TextVariant],
          weight && `font-${weight}`,
          color && color,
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
