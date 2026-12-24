import React from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/utils/cn';

interface RatingStarsProps {
  rating: number | null;
  reviewCount?: number;
  size?: 'sm' | 'md';
  showText?: boolean;
}

export const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  reviewCount,
  size = 'sm',
  showText = true,
}) => {
  if (rating === null || reviewCount === 0) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 bg-neutral-100 px-2.5 py-0.5 rounded-full border border-neutral-200">
        No Reviews Yet
      </span>
    );
  }

  const iconSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = rating >= star - 0.25;
          return (
            <Star
              key={star}
              className={cn(
                iconSize,
                filled ? 'fill-[#FFD60A] text-[#E85D04]' : 'fill-neutral-100 text-neutral-300'
              )}
            />
          );
        })}
      </div>
      {showText && (
        <span className="text-xs font-semibold text-[#0A0A0A]">
          {rating.toFixed(1)}
          {typeof reviewCount === 'number' && (
            <span className="text-neutral-500 font-normal ml-1">({reviewCount})</span>
          )}
        </span>
      )}
    </div>
  );
};
