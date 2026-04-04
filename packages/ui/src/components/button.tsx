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
      primary: 'bg-brand-primary text-text-light hover:bg-brand-primary-hover shadow-sm',
      secondary: 'bg-brand-secondary text-text-dark hover:bg-brand-secondary-hover',
      accent: 'bg-brand-accent text-text-light hover:opacity-90',
      ghost: 'bg-transparent hover:bg-surface/10 text-text-medium font-bold',
      outline: 'bg-transparent border border-border hover:bg-surface/5 text-text-medium font-bold',
      link: 'bg-transparent text-brand-primary border-b border-brand-primary/20 hover:border-brand-primary font-black uppercase tracking-widest',
    };

    const sizes = {
      xs: 'px-0 py-1 text-[10px] h-auto rounded-none',
      sm: 'px-3 py-1.5 text-sm rounded-lg',
      md: 'px-5 py-2.5 text-base rounded-xl',
      lg: 'px-8 py-4 text-lg rounded-2xl',
      none: 'p-0 h-auto rounded-none',
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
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
