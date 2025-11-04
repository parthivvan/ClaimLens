// RiskScore indicator component

import { cn } from '@/utils/cn';
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

export interface RiskScoreProps {
  score: number; // 0-100
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  showIcon?: boolean;
}

export const RiskScore = ({ score, size = 'md', showLabel = true, showIcon = true }: RiskScoreProps) => {
  const getRiskLevel = (score: number): 'low' | 'medium' | 'high' => {
    if (score < 30) return 'low';
    if (score < 70) return 'medium';
    return 'high';
  };

  const riskLevel = getRiskLevel(score);

  const riskConfig = {
    low: {
      label: 'Low Risk',
      color: 'text-success',
      bgColor: 'bg-success',
      lightBg: 'bg-success/10',
      icon: CheckCircle,
    },
    medium: {
      label: 'Medium Risk',
      color: 'text-warning',
      bgColor: 'bg-warning',
      lightBg: 'bg-warning/10',
      icon: AlertTriangle,
    },
    high: {
      label: 'High Risk',
      color: 'text-error',
      bgColor: 'bg-error',
      lightBg: 'bg-error/10',
      icon: XCircle,
    },
  };

  const config = riskConfig[riskLevel];
  const Icon = config.icon;

  const sizeClasses = {
    sm: {
      container: 'gap-2',
      score: 'text-xl',
      label: 'text-xs',
      icon: 'h-4 w-4',
    },
    md: {
      container: 'gap-3',
      score: 'text-3xl',
      label: 'text-sm',
      icon: 'h-5 w-5',
    },
    lg: {
      container: 'gap-4',
      score: 'text-4xl',
      label: 'text-base',
      icon: 'h-6 w-6',
    },
  };

  return (
    <div className={cn('flex items-center', sizeClasses[size].container)}>
      {showIcon && <Icon className={cn(sizeClasses[size].icon, config.color)} />}
      
      <div>
        <div className="flex items-baseline gap-1">
          <span className={cn('font-bold', config.color, sizeClasses[size].score)}>
            {score}
          </span>
          <span className={cn('text-gray-500', sizeClasses[size].label)}>/100</span>
        </div>
        
        {showLabel && (
          <p className={cn('font-medium', config.color, sizeClasses[size].label)}>
            {config.label}
          </p>
        )}
      </div>
    </div>
  );
};

// Circular progress variant
export const RiskScoreCircular = ({ score, size = 'md' }: RiskScoreProps) => {
  const getRiskLevel = (score: number): 'low' | 'medium' | 'high' => {
    if (score < 30) return 'low';
    if (score < 70) return 'medium';
    return 'high';
  };

  const riskLevel = getRiskLevel(score);
  const circumference = 2 * Math.PI * 45; // radius = 45
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const colorMap = {
    low: '#10B981',
    medium: '#F59E0B',
    high: '#EF4444',
  };

  const sizeMap = {
    sm: 80,
    md: 120,
    lg: 160,
  };

  const dimensions = sizeMap[size];

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={dimensions} height={dimensions} className="-rotate-90">
        {/* Background circle */}
        <circle
          cx={dimensions / 2}
          cy={dimensions / 2}
          r="45"
          stroke="#E5E7EB"
          strokeWidth="8"
          fill="none"
        />
        {/* Progress circle */}
        <circle
          cx={dimensions / 2}
          cy={dimensions / 2}
          r="45"
          stroke={colorMap[riskLevel]}
          strokeWidth="8"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold" style={{ color: colorMap[riskLevel] }}>
          {score}
        </span>
        <span className="text-xs text-gray-500">Risk Score</span>
      </div>
    </div>
  );
};
