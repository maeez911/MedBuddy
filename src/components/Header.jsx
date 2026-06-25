import { Plus, Eye, Download } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function Header({ exportPDF }) {
  const { 
    currentTab, 
    sessions, 
    activeSessionId, 
    setActiveSessionId,
    viewerOpen,
    setViewerOpen
  } = useAppContext();

  const titles = {
    upload: "Initialize System", 
    dashboard: "Clinical Dashboard",
    nutrition: "Nutrition Guidance", 
    timeline: "Timeline & Trends", 
    chat: "Consult AI"
  };

  const showActions = sessions.length > 0 && currentTab !== 'upload' && currentTab !== 'timeline';

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center px-6 justify-between flex-shrink-0">
      <div>
        <h2 className="text-sm font-bold text-navy uppercase tracking-wider">
          {titles[currentTab] || "MedBuddy"}
        </h2>
      </div>

      <div className="flex items-center gap-4">
        {showActions && (
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest hidden md:inline">Active Record:</span>
            <select
              value={activeSessionId || ''}
              onChange={(e) => setActiveSessionId(parseInt(e.target.value))}
              className="bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 text-xs font-semibold rounded-sm px-2.5 py-1 focus:ring-1 focus:ring-teal focus:border-teal outline-none max-w-[150px] md:max-w-[220px] truncate transition-colors cursor-pointer"
            >
              {sessions.map(s => (
                <option key={s.id} value={s.id}>{s.date} - {s.filename}</option>
              ))}
            </select>
          </div>
        )}

        {showActions && (
          <div className="flex items-center gap-2">
            <button 
              onClick={() => document.getElementById('file-upload').click()}
              className="text-xs bg-teal hover:bg-teal-hover text-white font-semibold py-1.5 px-3 rounded-sm transition-colors flex items-center gap-1 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" /> <span className="hidden md:inline">Upload Report</span>
            </button>
            <button 
              onClick={() => setViewerOpen(!viewerOpen)}
              className="text-xs border border-slate-300 hover:border-slate-400 text-slate-700 font-semibold py-1.5 px-3 rounded-sm transition-colors flex items-center gap-1 bg-white shadow-sm"
            >
              <Eye className="w-3.5 h-3.5 text-teal" />
              <span className="hidden md:inline">{viewerOpen ? 'Hide Document' : 'View Document'}</span>
            </button>
            <button 
              onClick={exportPDF}
              className="text-xs border border-slate-300 hover:border-slate-400 text-slate-700 font-semibold py-1.5 px-3 rounded-sm transition-colors flex items-center gap-1 bg-white shadow-sm"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" /> <span className="hidden md:inline">Export PDF</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
