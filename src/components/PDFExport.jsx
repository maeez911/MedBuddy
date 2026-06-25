import React from 'react';
import { Activity } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function PDFExport() {
  const { sessions, activeSessionId } = useAppContext();
  const session = sessions.find(s => s.id === activeSessionId);

  if (!session) return null;
  const { data } = session;

  const statusColor = (status) => {
    if (status === 'abnormal') return '#E84040';
    if (status === 'borderline') return '#F5A623';
    return '#2ECC71';
  };

  return (
    <div
      id="export-container"
      style={{ display: 'none', width: '720px', maxWidth: '720px', boxSizing: 'border-box' }}
      className="p-8 bg-white text-slate-800 font-sans absolute top-0 left-0 -z-50 overflow-hidden"
    >
      <div className="flex items-center justify-between border-b-2 border-slate-800 pb-5 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-slate-800 flex items-center justify-center rounded-sm">
            <Activity className="text-white w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">MedBuddy</h1>
        </div>
        <div className="text-right">
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Clinical Analysis Report</p>
          <p className="text-xs text-slate-400 mt-1">Generated: {session.date}</p>
        </div>
      </div>

      <div className="mb-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200 pb-2 mb-3">Patient Overview</h2>
        <p className="text-sm leading-relaxed text-slate-700">{data.patient_summary}</p>
      </div>

      <div className="mb-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200 pb-2 mb-3">Biomarker Dashboard</h2>
        <table className="w-full text-left text-sm" style={{ tableLayout: 'fixed', width: '100%' }}>
          <colgroup>
            <col style={{ width: '32%' }} />
            <col style={{ width: '18%' }} />
            <col style={{ width: '28%' }} />
            <col style={{ width: '22%' }} />
          </colgroup>
          <thead>
            <tr className="bg-slate-50 text-slate-500 uppercase text-xs">
              <th className="py-2 px-2 font-semibold">Biomarker</th>
              <th className="py-2 px-2 font-semibold">Value</th>
              <th className="py-2 px-2 font-semibold">Reference</th>
              <th className="py-2 px-2 font-semibold text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.biomarkers?.map((b, i) => (
              <tr key={i}>
                <td className="py-2 px-2 font-medium break-words">{b.name}</td>
                <td className="py-2 px-2 break-words">{b.value} <span className="text-xs text-slate-500">{b.unit}</span></td>
                <td className="py-2 px-2 text-slate-500 break-words text-xs">{b.reference_range}</td>
                <td className="py-2 px-2 text-right uppercase text-xs font-bold break-words" style={{ color: statusColor(b.status) }}>{b.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mb-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200 pb-2 mb-3">Identified Risks</h2>
        <ul className="list-disc pl-4 space-y-2 text-sm text-slate-700">
          {data.risks?.map((r, i) => <li key={i} style={{ wordWrap: 'break-word' }}>{r}</li>)}
        </ul>
      </div>

      {data.conditions?.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200 pb-2 mb-3">Possible Conditions to Investigate</h2>
          <ul className="list-disc pl-4 space-y-2 text-sm text-slate-700">
            {data.conditions.map((c, i) => <li key={i} style={{ wordWrap: 'break-word' }}>{c}</li>)}
          </ul>
        </div>
      )}

      <div className="mb-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200 pb-2 mb-3">Precautionary Measures</h2>
        <ul className="list-disc pl-4 space-y-2 text-sm text-slate-700">
          {data.precautions?.map((p, i) => <li key={i} style={{ wordWrap: 'break-word' }}>{p}</li>)}
        </ul>
      </div>

      <div className="mb-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200 pb-2 mb-3">Nutrition Guidance</h2>
        <div className="grid grid-cols-2 gap-6 text-sm text-slate-700">
          <div>
            <h3 className="font-semibold text-slate-800 mb-2">Recommended</h3>
            <ul className="list-disc pl-4 space-y-2">
              {data.nutrition?.eat?.map((item, i) => (
                <li key={i} style={{ wordWrap: 'break-word' }}><strong>{item.item}</strong>: {item.reason}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 mb-2">Restrict / Avoid</h3>
            <ul className="list-disc pl-4 space-y-2">
              {data.nutrition?.avoid?.map((item, i) => (
                <li key={i} style={{ wordWrap: 'break-word' }}><strong>{item.item}</strong>: {item.reason}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-slate-400 mt-8 pt-4 border-t border-slate-100">
        AI-assisted clinical analysis. Always consult a healthcare professional for diagnosis.
      </div>
    </div>
  );
}
