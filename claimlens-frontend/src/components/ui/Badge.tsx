// Reusable Badge component for status indicators

import { type HTMLAttributes, forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const badgeVariants = cva(
  'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
  {
    variants: {
      variant: {
        pending: 'bg-warning/10 text-warning border-warning/20',
        approved: 'bg-success/10 text-success border-success/20',
        rejected: 'bg-error/10 text-error border-error/20',
        'under-review': 'bg-blue-50 text-blue-700 border-blue-200',
        'info-required': 'bg-orange-50 text-orange-700 border-orange-200',
        default: 'bg-gray-100 text-gray-700 border-gray-200',
        success: 'bg-success/10 text-success border-success/20',
        error: 'bg-error/10 text-error border-error/20',
        warning: 'bg-warning/10 text-warning border-warning/20',
      },
      size: {
        sm: 'text-xs px-2 py-0.5',
        md: 'text-sm px-2.5 py-0.5',
        lg: 'text-base px-3 py-1',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

export interface BadgeProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(badgeVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);

Badge.displayName = 'Badge';
