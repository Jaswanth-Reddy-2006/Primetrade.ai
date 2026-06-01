import React from 'react';
import type { TaskStatus } from '../types';

interface StatusBadgeProps {
  status: TaskStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getStyles = () => {
    switch (status) {
      case 'PENDING':
        return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/30';
      case 'IN_PROGRESS':
        return 'text-cyanAccent bg-cyanAccent/10 border-cyanAccent/30';
      case 'COMPLETED':
        return 'text-emeraldSuccess bg-emeraldSuccess/10 border-emeraldSuccess/30';
      default:
        return 'text-gray-400 bg-gray-400/10 border-gray-400/30';
    }
  };

  const label = status.replace('_', ' ');

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 border text-[10px] font-mono font-bold tracking-wider uppercase rounded-lg ${getStyles()}`}
    >
      {label}
    </span>
  );
};
