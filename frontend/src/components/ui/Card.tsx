import React from 'react';
import { cn } from '@/utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  dark?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({
  hoverable = false,
  dark = false,
  padding = 'md',
  className,
  children,
  ...props
}) => {
  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-8',
  };

  return (
    <div
      className={cn(
        'rounded-2xl border transition-all duration-200',
        dark
          ? 'bg-[#151515] border-white/10 text-white'
          : 'bg-white border-neutral-200/80 text-[#0A0A0A] shadow-card',
        hoverable &&
          (dark
            ? 'hover:border-[#FF6B00]/60 hover:shadow-elevated'
            : 'hover:border-neutral-300 hover:shadow-elevated hover:-translate-y-0.5'),
        paddings[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
