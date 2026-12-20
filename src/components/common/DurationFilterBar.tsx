import React from 'react';
import { DURATION_FILTERS } from '../../utils/christianFilter';
import { DurationFilter } from '../../types/player';

interface DurationFilterBarProps {
  value: DurationFilter;
  onChange: (filter: DurationFilter) => void;
  compact?: boolean;
}

export const DurationFilterBar: React.FC<DurationFilterBarProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  return (
    <div
      className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      role="tablist"
      aria-label="Filtrar por duração"
    >
      {DURATION_FILTERS.map((item) => {
        const active = value === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer accent-ring ${
              active
                ? 'accent-bg text-black font-semibold'
                : 'bg-elevated text-ink-secondary hover:text-ink border border-subtle'
            }`}
          >
            {compact ? item.shortLabel : item.label}
          </button>
        );
      })}
    </div>
  );
};
