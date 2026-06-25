import React from 'react';
import { X, FileText } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

export default function ViewerBlock({ collapsed, onToggleCollapse }) {
  const { sessions, activeSessionId } = useAppContext();
  const session = sessions.find(s => s.id === activeSessionId);

  if (!session) return null;

  if (collapsed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 cursor-pointer" onClick={onToggleCollapse}>
        <FileText className="w-5 h-5 text-white/40" strokeWidth={1.5} />
        <p className="text-white/50 text-xs text-center truncate max-w-full px-2">{session.filename}</p>
      </div>
    );
  }

  const isPdf = session.fileMimeType?.includes('pdf');

  return (
    <div className="w-full h-full flex flex-col min-h-0">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/8 flex-shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-white/40 flex-shrink-0" strokeWidth={1.5} />
          <span className="text-white/70 text-sm truncate">{session.filename}</span>
        </div>
        <button
          onClick={e => { e.stopPropagation(); onToggleCollapse?.(); }}
          className="w-7 h-7 rounded-full flex items-center justify-center text-white/40 hover:text-white hover:bg-white/8 transition-colors flex-shrink-0"
          aria-label="Collapse viewer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="flex-1 min-h-0 bg-black/40 overflow-hidden">
        {isPdf ? (
          <iframe
            src={session.fileDataUrl}
            title={session.filename}
            className="w-full h-full border-0"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center p-4 overflow-auto">
            <img
              src={session.fileDataUrl}
              alt={session.filename}
              className="max-w-full max-h-full object-contain"
            />
          </div>
        )}
      </div>
    </div>
  );
}
