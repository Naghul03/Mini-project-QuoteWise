import React from 'react';
import { cn } from '@/utils/cn';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'yellow';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled,
      icon,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary:
        'bg-[#FF6B00] text-white hover:bg-[#E85D04] active:bg-[#d15203] shadow-sm border border-transparent',
      secondary:
        'bg-[#0A0A0A] text-white hover:bg-[#222222] active:bg-black shadow-sm border border-transparent',
      yellow:
        'bg-[#FFD60A] text-[#0A0A0A] hover:bg-[#f2ca00] font-semibold border border-[#e6bf00]/40',
      outline:
        'bg-white text-[#0A0A0A] border border-neutral-300 hover:bg-neutral-50 hover:border-neutral-400',
      ghost:
        'bg-transparent text-neutral-700 hover:bg-neutral-100 hover:text-[#0A0A0A] border border-transparent',
      danger:
        'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 border border-transparent',
    };

    const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
      xs: 'text-xs px-2.5 py-1.5 rounded-lg gap-1.5',
      sm: 'text-xs px-3 py-2 rounded-lg gap-1.5',
      md: 'text-sm px-4 py-2.5 rounded-xl gap-2',
      lg: 'text-base px-6 py-3 rounded-xl gap-2.5',
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00] focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          icon
        )}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';
