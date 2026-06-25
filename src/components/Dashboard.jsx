import React from 'react';
import { ClipboardList, Microscope, AlertTriangle, ShieldCheck, AlertCircle, Check } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function Dashboard() {
  const { sessions, activeSessionId } = useAppContext();
  const session = sessions.find(s => s.id === activeSessionId);

  if (!session) return null;
  const data = session.data;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Patient Summary Card */}
      <div className="card p-7 lg:p-8">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
          <ClipboardList className="w-4 h-4 text-teal" /> Clinical Summary
        </h3>
        <p className="text-slate-800 leading-relaxed text-base">{data.patient_summary}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Biomarkers */}
        <div className="card p-0 col-span-1 lg:col-span-2 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <Microscope className="w-4 h-4 text-teal" /> Biomarker Analysis
            </h3>
          </div>
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[550px] table-fixed">
              <colgroup>
                <col className="w-[35%]" />
                <col className="w-[20%]" />
                <col className="w-[25%]" />
                <col className="w-[20%]" />
              </colgroup>
              <thead>
                <tr className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
                  <th className="px-5 py-3 font-medium">Marker</th>
                  <th className="px-5 py-3 font-medium">Value</th>
                  <th className="px-5 py-3 font-medium">Reference</th>
                  <th className="px-5 py-3 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {data.biomarkers.map((b, i) => {
                  const statusClass = b.status === 'abnormal' ? 'badge-abnormal' : (b.status === 'borderline' ? 'badge-borderline' : 'badge-normal');
                  return (
                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3 text-sm font-medium text-slate-800 break-words">{b.name}</td>
                      <td className="px-5 py-3 text-sm text-slate-600 break-words">{b.value} <span className="text-xs text-slate-400">{b.unit}</span></td>
                      <td className="px-5 py-3 text-sm text-slate-500 break-words">{b.reference_range}</td>
                      <td className="px-5 py-3 text-right">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-xs font-semibold uppercase tracking-wider ${statusClass}`}>
                          {b.status === 'abnormal' && <AlertCircle className="w-3 h-3" />} {b.status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Risks & Precautions */}
        <div className="space-y-6 col-span-1">
          <div className="card p-6 lg:p-7 border-t-4 border-t-status-red">
            <h3 className="text-sm font-semibold text-slate-800 tracking-tight mb-4 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-status-red" /> Identified Risks
            </h3>
            <ul className="space-y-3">
              {data.risks.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                  <span className="w-4 h-4 mt-0.5 text-slate-400">-</span> <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card p-6 lg:p-7 border-t-4 border-t-teal">
            <h3 className="text-sm font-semibold text-slate-800 tracking-tight mb-4 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal" /> Precautionary Measures
            </h3>
            <ul className="space-y-3">
              {data.precautions.map((p, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="w-4 h-4 mt-0.5 text-teal flex-shrink-0" /> <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
