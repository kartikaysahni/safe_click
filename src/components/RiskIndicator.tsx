import { AlertTriangle, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { RiskLevel } from '../types';

export function getRiskMeta(level: RiskLevel) {
  switch (level) {
    case 'low':
      return {
        label: 'No warning signs found',
        shortLabel: 'No signs',
        textClass: 'text-emerald-300',
        surfaceClass: 'bg-emerald-950/60 border-emerald-500/35',
        iconClass: 'text-emerald-400',
        barClass: 'bg-emerald-400',
        Icon: ShieldCheck,
      };
    case 'suspicious':
      return {
        label: 'Suspicious',
        shortLabel: 'Suspicious',
        textClass: 'text-amber-300',
        surfaceClass: 'bg-amber-950/55 border-amber-500/35',
        iconClass: 'text-amber-400',
        barClass: 'bg-amber-400',
        Icon: AlertTriangle,
      };
    case 'high':
      return {
        label: 'High Risk',
        shortLabel: 'High',
        textClass: 'text-rose-300',
        surfaceClass: 'bg-rose-950/60 border-rose-500/40',
        iconClass: 'text-rose-400',
        barClass: 'bg-rose-400',
        Icon: ShieldAlert,
      };
  }
}

interface RiskIndicatorProps {
  level: RiskLevel;
  size?: 'sm' | 'md';
}

export function RiskIndicator({ level, size = 'sm' }: RiskIndicatorProps) {
  const { label, textClass, iconClass, Icon } = getRiskMeta(level);
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
  const fontClass = size === 'sm' ? 'text-sm font-medium' : 'text-base font-semibold';

  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap ${textClass} ${fontClass}`}>
      <Icon className={`${iconSize} shrink-0 ${iconClass}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
