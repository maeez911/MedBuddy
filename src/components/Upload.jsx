import React from 'react';
import { FileText } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export default function Upload() {
  const { handleFileUpload } = useAppContext();

  return (
    <div className="max-w-2xl mx-auto h-full flex flex-col justify-center pb-12">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-slate-900 tracking-tight mb-2">Initialize Analysis</h2>
        <p className="text-slate-500">Upload a medical report (PDF or Image) to begin clinical evaluation.</p>
      </div>

      <div 
        className="card p-8 text-center border-2 border-dashed border-slate-300 hover:border-teal transition-colors cursor-pointer relative"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files.length) handleFileUpload(e.dataTransfer.files[0]);
        }}
        onClick={() => document.getElementById('file-upload').click()}
      >
        <input 
          type="file" 
          id="file-upload" 
          className="hidden" 
          accept=".pdf,image/*" 
          onChange={(e) => handleFileUpload(e.target.files[0])}
        />
        <div className="w-12 h-12 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <FileText className="w-6 h-6 text-teal" />
        </div>
        <p className="text-slate-800 font-medium mb-1">Click to browse or drag file here</p>
        <p className="text-xs text-slate-500">Supports PDF, JPG, PNG (Max 10MB)</p>
      </div>
    </div>
  );
}
