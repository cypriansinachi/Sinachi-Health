"use client";

import * as React from 'react';

export interface LogoProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  variant?: 'icon' | 'short' | 'full';
}

export const Logo: React.FC<LogoProps> = ({
  size = 40,
  variant = 'icon',
  className,
  ...props
}) => {
  return (
    <div className={`flex items-center ${variant === 'icon' ? '' : 'gap-1'} ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        {...props}
      >
        {/* Upgraded Professional Split-Cross Logo */}
        <g>
          {/* Top-Left Segment (Deep Ocean Teal) */}
          <path
            d="M48 44H22C20.8954 44 20 43.1046 20 42V18C20 16.8954 20.8954 16 22 16H46C47.1046 16 48 16.8954 48 18V44Z"
            fill="var(--brand-primary, #006D77)"
          />
          {/* Bottom-Right Segment (Soft Sage Green) */}
          <path
            d="M52 56H78C79.1046 56 80 56.8954 80 58V82C80 83.1046 79.1046 84 78 84H54C52.8954 84 52 83.1046 52 82V56Z"
            fill="var(--brand-secondary, #83C5BE)"
          />
          {/* Central Human Connection Point (Coral Accent) */}
          <circle cx="50" cy="50" r="5" fill="var(--brand-accent, #FF6B6B)" />
        </g>
      </svg>

      {variant === 'short' && (
        <span className="text-xl font-black tracking-tighter text-text-dark transform translate-y-[-0.5px]">
          SH
        </span>
      )}

      {variant === 'full' && (
        <div className="flex items-baseline gap-1 whitespace-nowrap">
          <span className="text-lg font-black tracking-tighter text-text-dark">
            SINACHI
          </span>
          <span className="text-sm font-medium tracking-normal text-text-muted">
            HEALTH
          </span>
        </div>
      )}
    </div>
  );
};
