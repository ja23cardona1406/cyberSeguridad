import type { FindingSeverity } from '../types/api';

interface SeverityBadgeProps {
  severity: FindingSeverity;
}

const severityStyles: Record<FindingSeverity, { bg: string; text: string; border: string }> = {
  critical: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-300' },
  high: { bg: 'bg-orange-100', text: 'text-orange-800', border: 'border-orange-300' },
  medium: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-300' },
  low: { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300' },
  info: { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-300' },
};

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  const styles = severityStyles[severity];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles.bg} ${styles.text} ${styles.border}`}
    >
      {severity.toUpperCase()}
    </span>
  );
}
