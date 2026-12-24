import React from 'react';
import { cn } from '@/utils/cn';

type BadgeTone =
  | 'neutral'
  | 'dark'
  | 'orange'
  | 'yellow'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export const Badge: React.FC<BadgeProps> = ({
  tone = 'neutral',
  className,
  children,
  ...props
}) => {
  const tones: Record<BadgeTone, string> = {
    neutral: 'bg-neutral-100 text-neutral-700 border-neutral-200',
    dark: 'bg-[#0A0A0A] text-white border-[#0A0A0A]',
    orange: 'bg-[#FF6B00]/10 text-[#E85D04] border-[#FF6B00]/25',
    yellow: 'bg-[#FFF3B0] text-[#0A0A0A] border-[#FFD60A]',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    danger: 'bg-red-50 text-red-700 border-red-200',
    info: 'bg-sky-50 text-sky-700 border-sky-200',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap',
        tones[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
