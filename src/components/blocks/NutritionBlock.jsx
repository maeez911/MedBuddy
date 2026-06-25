import React from 'react';
import { useAppContext } from '../../context/AppContext';

export default function NutritionBlock() {
  const { sessions, activeSessionId } = useAppContext();
  const session = sessions.find(s => s.id === activeSessionId);

  if (!session) {
    return (
      <div className="flex items-center justify-center h-64 text-white/30 text-sm">
        Upload a report to see nutrition guidance
      </div>
    );
  }

  const { nutrition } = session.data;
  const eat = nutrition?.eat?.length ? nutrition.eat : [{ item: 'Whole grains & vegetables', reason: 'General health support based on your report findings.' }];
  const avoid = nutrition?.avoid?.length ? nutrition.avoid : [{ item: 'Processed foods & excess sugar', reason: 'Limit items that may work against your overall health goals.' }];

  return (
    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-white">
      {/* Eat */}
      <div>
        <p className="text-xs uppercase tracking-widest text-white/30 mb-4">Recommended</p>
        <ul className="divide-y divide-white/6">
          {eat.map((item, i) => (
            <li key={i} className="py-3">
              <p className="text-white/80 text-sm font-medium mb-0.5">{item.item}</p>
              <p className="text-white/35 text-xs">{item.reason}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Avoid */}
      <div>
        <p className="text-xs uppercase tracking-widest text-white/30 mb-4">Restrict / Avoid</p>
        <ul className="divide-y divide-white/6">
          {avoid.map((item, i) => (
            <li key={i} className="py-3">
              <p className="text-white/80 text-sm font-medium mb-0.5">{item.item}</p>
              <p className="text-white/35 text-xs">{item.reason}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
