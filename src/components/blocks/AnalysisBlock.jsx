import React from 'react';
import { AlertTriangle, ShieldCheck, AlertCircle, Stethoscope } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

const STATUS_STYLES = {
  abnormal: { color: '#E84040', bg: 'rgba(232,64,64,0.1)', border: 'rgba(232,64,64,0.2)' },
  borderline: { color: '#F5A623', bg: 'rgba(245,166,35,0.1)', border: 'rgba(245,166,35,0.2)' },
  normal: { color: '#2ECC71', bg: 'rgba(46,204,113,0.1)', border: 'rgba(46,204,113,0.2)' },
};

function StatusBadge({ status }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.normal;
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs font-medium uppercase tracking-wide"
      style={{ color: s.color, background: s.bg, borderColor: s.border }}
    >
      {status === 'abnormal' && <AlertCircle className="w-2.5 h-2.5" />}
      {status}
    </span>
  );
}

export default function AnalysisBlock() {
  const { sessions, activeSessionId } = useAppContext();
  const session = sessions.find(s => s.id === activeSessionId);

  if (!session) {
    return (
      <div className="flex items-center justify-center h-64 text-white/30 text-sm">
        Upload a report to see analysis
      </div>
    );
  }

  const { data } = session;

  return (
    <div className="p-6 space-y-8 text-white">
      <div>
        <p className="text-xs uppercase tracking-widest text-white/30 mb-3">Clinical Summary</p>
        <p className="text-white/75 leading-relaxed text-sm">{data.patient_summary}</p>
      </div>

      <div>
        <p className="text-xs uppercase tracking-widest text-white/30 mb-4">Biomarker Dashboard</p>
        <div className="overflow-x-auto rounded-xl border border-white/8">
          <table className="w-full text-sm table-fixed min-w-[520px]">
            <colgroup>
              <col className="w-[32%]" /><col className="w-[18%]" /><col className="w-[28%]" /><col className="w-[22%]" />
            </colgroup>
            <thead>
              <tr className="text-white/25 uppercase text-xs border-b border-white/8 bg-white/[0.02]">
                <th className="py-3 px-3 text-left font-medium">Biomarker</th>
                <th className="py-3 px-3 text-left font-medium">Value</th>
                <th className="py-3 px-3 text-left font-medium">Reference Range</th>
                <th className="py-3 px-3 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {data.biomarkers?.map((b, i) => (
                <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-3 text-white/80 break-words">{b.name}</td>
                  <td className="py-3 px-3 text-white/60 break-words">
                    {b.value} {b.unit && <span className="text-white/30 text-xs">{b.unit}</span>}
                  </td>
                  <td className="py-3 px-3 text-white/40 break-words text-xs">{b.reference_range}</td>
                  <td className="py-3 px-3 text-right">
                    <StatusBadge status={b.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <p className="text-xs uppercase tracking-widest text-white/30 mb-4 flex items-center gap-1.5">
          <AlertTriangle className="w-3 h-3" /> Risk Flags — What Your Results Mean
        </p>
        <ul className="space-y-4">
          {data.risks?.map((r, i) => (
            <li key={i} className="text-white/60 text-sm leading-relaxed pl-4 border-l border-white/10">
              {r}
            </li>
          ))}
        </ul>
      </div>

      {data.conditions?.length > 0 && (
        <div>
          <p className="text-xs uppercase tracking-widest text-white/30 mb-4 flex items-center gap-1.5">
            <Stethoscope className="w-3 h-3" /> Possible Conditions to Investigate
          </p>
          <ul className="space-y-4">
            {data.conditions.map((c, i) => (
              <li key={i} className="text-white/60 text-sm leading-relaxed pl-4 border-l border-white/10">
                {c}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <p className="text-xs uppercase tracking-widest text-white/30 mb-4 flex items-center gap-1.5">
          <ShieldCheck className="w-3 h-3" /> Precautionary Measures
        </p>
        <ul className="space-y-3">
          {data.precautions?.map((p, i) => (
            <li key={i} className="text-white/60 text-sm leading-relaxed flex gap-2">
              <span className="text-white/25 flex-shrink-0">✓</span>
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
