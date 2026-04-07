import React from 'react';
import { cn } from '../lib/utils';
import { Mountain, TrendingUp, Zap } from 'lucide-react';

export type RouteVariant = 'easy' | 'moderate' | 'hard';

interface RoutePickerProps {
  selected: RouteVariant;
  onSelect: (variant: RouteVariant) => void;
  stats: Record<RouteVariant, { distance: number; gain: number } | null>;
}

export function RoutePicker({ selected, onSelect, stats }: RoutePickerProps) {
  const variants: { id: RouteVariant; label: string; icon: React.ElementType; color: string; bg: string }[] = [
    { id: 'easy', label: 'Easy', icon: Zap, color: 'text-green-600', bg: 'bg-green-50 border-green-200' },
    { id: 'moderate', label: 'Moderate', icon: TrendingUp, color: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-200' },
    { id: 'hard', label: 'Hard', icon: Mountain, color: 'text-red-600', bg: 'bg-red-50 border-red-200' },
  ];

  return (
    <div className="grid grid-cols-3 gap-3 mb-6">
      {variants.map((v) => {
        const isSelected = selected === v.id;
        const stat = stats[v.id];
        const Icon = v.icon;

        return (
          <button
            key={v.id}
            onClick={() => onSelect(v.id)}
            className={cn(
              "flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all text-left",
              isSelected ? v.bg : "border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50"
            )}
          >
            <div className={cn("p-2 rounded-full mb-2", isSelected ? "bg-white/50" : "bg-gray-100")}>
              <Icon className={cn("w-5 h-5", isSelected ? v.color : "text-gray-500")} />
            </div>
            <span className={cn("font-semibold text-sm", isSelected ? "text-gray-900" : "text-gray-600")}>
              {v.label}
            </span>
            {stat && (
              <div className="mt-1 text-xs text-gray-500 text-center">
                {stat.distance.toFixed(1)}km <br/>
                {stat.gain.toFixed(0)}m gain
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}
