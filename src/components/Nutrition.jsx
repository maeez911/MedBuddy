import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function Nutrition() {
  const { sessions, activeSessionId } = useAppContext();
  const session = sessions.find(s => s.id === activeSessionId);

  if (!session) return null;
  const data = session.data;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="card p-7 lg:p-8 border-l-4 border-l-teal">
        <p className="text-slate-800 leading-relaxed font-medium">Dietary modifications recommended based on your recent clinical biomarker profile.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Eat */}
        <div className="card p-0 overflow-hidden">
          <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-status-green" />
            <h3 className="font-semibold text-slate-800">Recommended Intake</h3>
          </div>
          <ul className="divide-y divide-slate-100">
            {data.nutrition?.eat?.map((item, i) => (
              <li key={i} className="p-4 flex flex-col gap-1 hover:bg-slate-50 transition-colors">
                <span className="font-medium text-slate-800 text-sm">{item.item}</span>
                <span className="text-xs text-slate-500">{item.reason}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Avoid */}
        <div className="card p-0 overflow-hidden">
          <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center gap-2">
            <XCircle className="w-5 h-5 text-status-red" />
            <h3 className="font-semibold text-slate-800">Restrict or Avoid</h3>
          </div>
          <ul className="divide-y divide-slate-100">
            {data.nutrition?.avoid?.map((item, i) => (
              <li key={i} className="p-4 flex flex-col gap-1 hover:bg-slate-50 transition-colors">
                <span className="font-medium text-slate-800 text-sm">{item.item}</span>
                <span className="text-xs text-slate-500">{item.reason}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
