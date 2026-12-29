"use client";

import * as React from 'react';
import { cn } from '../lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost' | 'outline' | 'link';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'none';
  children: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, ...props }, ref) => {
    const variants = {
      primary: 'bg-brand-primary text-text-light hover:bg-brand-primary-hover',
      secondary: 'bg-brand-secondary text-text-dark hover:bg-brand-secondary-hover',
      accent: 'bg-brand-accent text-text-light hover:opacity-90',
      ghost: 'bg-transparent hover:bg-surface-muted text-text-medium',
      outline: 'bg-surface border border-border hover:bg-surface-muted text-foreground',
      link: 'bg-transparent text-brand-primary hover:underline underline-offset-4',
    };

    const sizes = {
      xs: 'px-0 py-0.5 text-sm h-auto rounded-none',
      sm: 'h-9 px-3 text-sm rounded-lg',
      md: 'h-10 px-4 text-sm rounded-lg',
      lg: 'h-12 px-6 text-base rounded-lg',
      none: 'p-0 h-auto rounded-none',
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';
