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
            "flex h-11 w-full rounded-xl border border-border bg-surface px-4 py-2 text-base transition-all duration-300 outline-none placeholder:text-text-muted hover:border-brand-primary/40 focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 disabled:cursor-not-allowed disabled:opacity-50",
            errorMessage && "border-error focus:border-error focus:ring-error/10",
            className
          )}
          ref={ref}
          {...props}
        />
        {errorMessage ? (
          <small className="text-error font-medium px-1.5 animate-fade-in">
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
