import React from 'react';
import { cn } from '@/utils/cn';

interface LogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showBadge?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'dark',
  size = 'md',
  showBadge = false,
  className,
}) => {
  const iconSizes = {
    sm: 'h-7 w-7',
    md: 'h-9 w-9',
    lg: 'h-11 w-11',
  };
  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div
        className={cn(
          'relative flex items-center justify-center rounded-xl bg-[#0A0A0A] border border-white/10 shadow-sm',
          variant === 'light' && 'bg-[#FF6B00] border-[#E85D04]',
          iconSizes[size]
        )}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5"
          aria-hidden="true"
        >
          {/* Stylized Quote + Lightning Calculation Emblem */}
          <path
            d="M8 10.5C8 9.11929 9.11929 8 10.5 8H15.5C16.8807 8 18 9.11929 18 10.5V16.5C18 19.5 15.5 22 12 23.5L10.5 21C12.5 20 13.8 18.7 14 17H10.5C9.11929 17 8 15.8807 8 14.5V10.5Z"
            fill={variant === 'light' ? '#0A0A0A' : '#FFFFFF'}
          />
          <path
            d="M23.5 8L19.5 17.5H24L21.5 28L28.5 15.5H23.8L26.5 8H23.5Z"
            fill={variant === 'light' ? '#FFD60A' : '#FF6B00'}
          />
          <circle cx="26.5" cy="24.5" r="2.2" fill="#FFD60A" />
        </svg>
      </div>
      <div className="flex items-center gap-1.5">
        <span
          className={cn(
            'font-display font-extrabold tracking-tight',
            textSizes[size],
            variant === 'light' ? 'text-white' : 'text-[#0A0A0A]'
          )}
        >
          QuoteWise<span className="text-[#FF6B00]">.</span>
          <span
            className={cn(
              'ml-0.5 text-[0.72em] font-bold px-1.5 py-0.5 rounded-md align-middle',
              variant === 'light'
                ? 'bg-[#FFD60A] text-[#0A0A0A]'
                : 'bg-[#0A0A0A] text-[#FFD60A]'
            )}
          >
            AI
          </span>
        </span>
        {showBadge && (
          <span className="hidden sm:inline-block text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-[#FFF3B0] text-[#0A0A0A] border border-[#FFD60A]/60">
            Beta
          </span>
        )}
      </div>
    </div>
  );
};
