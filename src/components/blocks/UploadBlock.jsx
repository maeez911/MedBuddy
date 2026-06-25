import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, UploadCloud, CheckCircle2 } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

export default function UploadBlock({ isLarge }) {
  const { handleFileUpload, loadingState } = useAppContext();
  const [dragging, setDragging] = useState(false);
  const isLoading = loadingState.show;

  const onFile = (file) => {
    if (!file) return;
    handleFileUpload(file, false);
  };

  if (isLoading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-6">
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-full border-2 border-white/10" />
          <div
            className="absolute inset-0 rounded-full border-2 border-white/70 border-t-transparent animate-spin"
            style={{ animationDuration: '0.9s' }}
          />
        </div>
        <div className="text-center">
          <p className="text-white/80 text-sm font-medium mb-1">Analyzing</p>
          <p className="text-white/40 text-xs max-w-[160px] leading-relaxed">{loadingState.text}</p>
        </div>
        <div className="w-full max-w-[180px] h-0.5 bg-white/8 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-white/50 rounded-full"
            animate={{ width: `${loadingState.progress}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center gap-4 p-6 transition-all duration-200 ${dragging ? 'bg-white/5' : ''}`}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); onFile(e.dataTransfer.files[0]); }}
      onClick={() => document.getElementById('bento-file-input').click()}
      style={{ cursor: 'pointer' }}
    >
      <input
        id="bento-file-input"
        type="file"
        className="hidden"
        accept=".pdf,image/*"
        onChange={e => onFile(e.target.files[0])}
      />

      {isLarge ? (
        <>
          <div className={`w-16 h-16 rounded-2xl border flex items-center justify-center transition-colors ${dragging ? 'border-white/40 bg-white/8' : 'border-white/12 bg-white/4'}`}>
            <UploadCloud className="w-8 h-8 text-white/40" strokeWidth={1.5} />
          </div>
          <div className="text-center">
            <p className="text-white font-semibold text-xl mb-1">Upload your medical report</p>
            <p className="text-white/40 text-sm">PDF or image · max 10 MB</p>
          </div>
          <p className="text-white/20 text-xs">drag & drop or click</p>
        </>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-4">
          <CheckCircle2 className="w-6 h-6 text-white/50" strokeWidth={1.5} />
          <p className="text-white/70 text-sm font-medium text-center leading-snug">Report loaded</p>
          <button
            onClick={e => { e.stopPropagation(); document.getElementById('bento-file-input').click(); }}
            className="text-white/35 text-xs border border-white/10 rounded-full px-3 py-1 hover:border-white/25 hover:text-white/55 transition-colors"
          >
            Upload new
          </button>
        </div>
      )}
    </div>
  );
}
