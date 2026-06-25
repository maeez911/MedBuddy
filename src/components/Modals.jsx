import React from 'react';
import { Microscope, AlertTriangle } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export function LoadingModal() {
  const { loadingState } = useAppContext();

  if (!loadingState.show) return null;

  return (
    <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-md shadow-2xl p-8 max-w-sm w-full text-center border overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-slate-100">
          <div 
            className="h-full bg-teal transition-all duration-500 ease-out"
            style={{ width: `${loadingState.progress}%` }}
          />
        </div>
        <div className="w-20 h-20 bg-teal/10 rounded-full flex items-center justify-center mx-auto mb-6 relative">
          <div className="absolute inset-0 rounded-full border-2 border-teal border-t-transparent animate-spin"></div>
          <Microscope className="w-10 h-10 text-teal animate-pulse" />
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">Analyzing Data</h3>
        <p className="text-slate-500 text-sm font-medium mb-6 animate-pulse">
          {loadingState.text}
        </p>
        <p className="text-xs text-slate-400">
          Cross-referencing medical protocols, extracting biomarkers, and generating insights via Gemini Advanced Models...
        </p>
      </div>
    </div>
  );
}

export function AlertModal() {
  const { alertState, closeAlert } = useAppContext();

  if (!alertState.show) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
      <div
        className="rounded-2xl shadow-2xl p-8 max-w-md w-full"
        style={{ background: 'rgba(14,14,20,0.97)', border: '1px solid rgba(255,255,255,0.12)' }}
      >
        <div className="flex items-center gap-4 mb-5">
          <div className="w-10 h-10 rounded-full bg-white/8 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-white/50" />
          </div>
          <h3 className="text-base font-semibold text-white/90 tracking-tight">Attention</h3>
        </div>
        <p className="text-white/55 mb-8 leading-relaxed text-sm">
          {alertState.message}
        </p>
        <div className="flex justify-end">
          <button
            onClick={closeAlert}
            className="bg-white/8 hover:bg-white/14 text-white/70 hover:text-white font-medium py-2 px-6 rounded-full transition-colors text-sm"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
