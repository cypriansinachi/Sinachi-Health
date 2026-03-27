"use client";

import * as React from 'react';
import { cn } from '../../lib/utils';

type HeadingLevel = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

export interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  as?: HeadingLevel;
  variant?: HeadingLevel;
  className?: string;
  children: React.ReactNode;
}

export const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ as: Component = 'h2', variant, className = '', children, ...props }, ref) => {
    const level = variant || Component;

    const sizes = {
      h1: "text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight",
      h2: "text-3xl md:text-4xl font-bold tracking-tight",
      h3: "text-2xl md:text-3xl font-bold tracking-tight",
      h4: "text-xl md:text-2xl font-semibold",
      h5: "text-lg md:text-xl font-semibold",
      h6: "text-base md:text-lg font-semibold",
    };

    return (
      <Component
        ref={ref}
        className={cn(
          "font-heading leading-tight transition-colors duration-200 text-foreground",
          sizes[level],
          className
        )}
        {...props}
      >
        {children}
      </Component>
    );
  }
);
Heading.displayName = 'Heading';

type TextTag = 'p' | 'span' | 'div' | 'strong' | 'em' | 'small';
type TextVariant = 'body-large' | 'body' | 'body-small' | 'tiny' | 'muted' | 'accent' | 'code';

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  as?: TextTag;
  variant?: TextVariant;
  className?: string;
  children: React.ReactNode;
}

export const Text = React.forwardRef<HTMLElement, TextProps>(
  ({ as: Component = 'p', variant = 'body', className = '', children, ...props }, ref) => {
    const variants = {
      'body-large': "text-lg md:text-xl text-text-medium",
      'body': "text-base text-text-medium",
      'body-small': "text-sm text-text-medium",
      'tiny': "text-xs text-text-muted font-medium",
      'muted': "text-sm text-text-muted",
      'accent': "text-base text-brand-primary font-medium",
      'code': "text-sm font-mono bg-muted px-1.5 py-0.5 rounded border border-border/50",
    };

    return (
      <Component
        ref={ref as any}
        className={cn(
          "font-sans leading-relaxed transition-colors duration-200",
          variants[variant],
          className
        )}
        {...props}
      >
        {children}
      </Component>
    );
  }
);
Text.displayName = 'Text';
