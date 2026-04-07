import React from 'react';
import { Activity, Flame, Target, Zap } from 'lucide-react';
import type { CoachingCard as CoachingCardType } from '../lib/gemini';

interface CoachingCardProps {
  card: CoachingCardType;
}

export function CoachingCard({ card }: CoachingCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mt-6">
      <div className="bg-blue-600 px-6 py-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <Zap className="w-5 h-5 text-blue-200" />
          Your AI Coach
        </h2>
      </div>
      
      <div className="p-6 space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider flex items-center gap-2 mb-3">
            <Flame className="w-4 h-4 text-orange-500" />
            Warm-Up
          </h3>
          <ul className="space-y-2">
            {card.warmUp.map((item, i) => (
              <li key={i} className="text-gray-600 flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-2 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider flex items-center gap-2 mb-3">
            <Activity className="w-4 h-4 text-blue-500" />
            Recommended Pace
          </h3>
          <p className="text-gray-600 bg-blue-50 px-4 py-3 rounded-xl border border-blue-100 inline-block">
            {card.recommendedPace}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider flex items-center gap-2 mb-3">
            <Target className="w-4 h-4 text-green-500" />
            Focus Areas
          </h3>
          <ul className="space-y-2">
            {card.focusAreas.map((item, i) => (
              <li key={i} className="text-gray-600 flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 mt-2 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <p className="text-gray-800 font-medium italic text-center">
            "{card.encouragement}"
          </p>
        </div>
      </div>
    </div>
  );
}
