// StatCard component for displaying KPIs

import { type ReactNode } from 'react';
import { Card } from './Card';
import { cn } from '@/utils/cn';
import { TrendingUp, TrendingDown } from 'lucide-react';

export interface StatCardProps {
  title: string;
  value: string | number;
  icon?: ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  subtitle?: string;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
}

export const StatCard = ({
  title,
  value,
  icon,
  trend,
  subtitle,
  variant = 'default',
}: StatCardProps) => {
  const variantClasses = {
    default: 'bg-white',
    primary: 'bg-gradient-to-br from-blue-500 to-blue-600 text-white',
    success: 'bg-gradient-to-br from-green-500 to-green-600 text-white',
    warning: 'bg-gradient-to-br from-orange-500 to-orange-600 text-white',
    error: 'bg-gradient-to-br from-red-500 to-red-600 text-white',
  };

  const iconContainerClasses = {
    default: 'bg-gray-100 text-gray-600',
    primary: 'bg-white/20 text-white',
    success: 'bg-white/20 text-white',
    warning: 'bg-white/20 text-white',
    error: 'bg-white/20 text-white',
  };

  return (
    <Card className={cn('transition-all hover:shadow-md', variantClasses[variant])}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p
            className={cn(
              'text-sm font-medium',
              variant === 'default' ? 'text-gray-600' : 'text-white/90'
            )}
          >
            {title}
          </p>
          <p className="text-3xl font-bold mt-2">{value}</p>
          
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              {trend.isPositive ? (
                <TrendingUp className="h-4 w-4 text-success" />
              ) : (
                <TrendingDown className="h-4 w-4 text-error" />
              )}
              <span
                className={cn(
                  'text-sm font-medium',
                  trend.isPositive ? 'text-success' : 'text-error',
                  variant !== 'default' && 'text-white'
                )}
              >
                {trend.value}%
              </span>
            </div>
          )}
          
          {subtitle && (
            <p
              className={cn(
                'text-sm mt-1',
                variant === 'default' ? 'text-gray-500' : 'text-white/80'
              )}
            >
              {subtitle}
            </p>
          )}
        </div>

        {icon && (
          <div
            className={cn(
              'p-3 rounded-lg',
              iconContainerClasses[variant]
            )}
          >
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
};
