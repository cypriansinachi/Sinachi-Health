"use client";

import * as React from "react";
import { cn } from "../lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  errorMessage?: string;
  errorTitle?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, errorMessage, errorTitle, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        <input
          type={type}
          className={cn(
            "flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground transition-colors outline-none placeholder:text-text-muted hover:border-text-muted/40 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15 disabled:cursor-not-allowed disabled:opacity-50",
            errorMessage && "border-error focus:border-error focus:ring-error/15",
            className
          )}
          ref={ref}
          {...props}
        />
        {errorMessage ? (
          <small className="text-xs text-error">
            {errorTitle 
              ? errorMessage.replace(/^[^\s]+/, errorTitle) 
              : errorMessage}
          </small>
        ) : null}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };
