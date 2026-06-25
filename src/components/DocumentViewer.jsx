import React from 'react';
import { FileText, ExternalLink, X, ShieldAlert, FileWarning } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function DocumentViewer() {
  const { viewerOpen, setViewerOpen, sessions, activeSessionId } = useAppContext();
  const session = sessions.find(s => s.id === activeSessionId);

  const openExternally = () => {
    if (session && session.fileDataUrl) {
      window.open(session.fileDataUrl, '_blank');
    }
  };

  return (
    <div className={`w-[400px] lg:w-[480px] border-l border-slate-200 bg-white flex flex-col h-full flex-shrink-0 transition-all duration-300 ease-in-out ${viewerOpen ? 'block' : 'hidden'}`}>
      <div className="p-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
        <div className="flex items-center gap-2 text-slate-800">
          <FileText className="w-4 h-4 text-teal" />
          <span className="font-bold text-xs uppercase tracking-wider text-slate-700">Original Document</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={openExternally}
            className="text-xs text-teal hover:text-teal-hover font-semibold flex items-center gap-1 border border-teal/20 px-2.5 py-1 rounded-sm bg-teal/5 transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Open Externally
          </button>
          <button onClick={() => setViewerOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-hidden bg-slate-900 flex flex-col h-full relative">
        {session && session.fileDataUrl ? (
          session.fileMimeType && session.fileMimeType.includes('pdf') ? (
            <object data={session.fileDataUrl} type="application/pdf" className="w-full h-full">
              <div className="p-8 text-center text-slate-300 flex flex-col items-center justify-center h-full space-y-4 bg-slate-900 absolute inset-0">
                <div className="w-12 h-12 bg-navy-light flex items-center justify-center rounded-full text-teal mx-auto animate-bounce mb-2">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-white text-sm">Browser Preview Restricted</h4>
                <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                  Your browser's sandboxed security policies are preventing the PDF file from embedding directly in this window frame.
                </p>
                <button onClick={openExternally} className="bg-teal hover:bg-teal-hover text-white text-xs font-semibold py-2 px-4 rounded-sm transition-colors flex items-center gap-2 mx-auto mt-4 shadow-md">
                  <ExternalLink className="w-4 h-4" /> Open Document in New Tab
                </button>
              </div>
            </object>
          ) : (
            <div className="w-full h-full flex items-center justify-center p-4 overflow-auto">
              <img src={session.fileDataUrl} className="max-w-full max-h-full object-contain shadow-lg" alt="Document view" />
            </div>
          )
        ) : (
          <div className="p-8 text-center text-slate-400 flex flex-col items-center justify-center h-full bg-slate-900 absolute inset-0">
            <FileWarning className="w-12 h-12 mb-4 text-slate-300" />
            <p>No document loaded for this session.</p>
          </div>
        )}
      </div>
    </div>
  );
}
