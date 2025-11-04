// Loading Skeleton component for loading states

import { type HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
}

export const Skeleton = ({
  className,
  variant = 'rectangular',
  width,
  height,
  style,
  ...props
}: SkeletonProps) => {
  const variantClasses = {
    text: 'rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
  };

  return (
    <div
      className={cn(
        'animate-pulse bg-gray-200',
        variantClasses[variant],
        className
      )}
      style={{
        width: width || '100%',
        height: height || (variant === 'text' ? '1rem' : '100%'),
        ...style,
      }}
      {...props}
    />
  );
};

// Skeleton variants for common use cases
export const SkeletonCard = () => (
  <div className="bg-white rounded-lg border border-gray-200 p-6">
    <Skeleton height="1.5rem" width="60%" className="mb-4" />
    <Skeleton height="1rem" width="100%" className="mb-2" />
    <Skeleton height="1rem" width="80%" className="mb-2" />
    <Skeleton height="1rem" width="90%" />
  </div>
);

export const SkeletonTable = ({ rows = 5 }: { rows?: number }) => (
  <div className="space-y-2">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex gap-4">
        <Skeleton height="2.5rem" width="100%" />
      </div>
    ))}
  </div>
);
