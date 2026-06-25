import React from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import Upload from './Upload';
import Dashboard from './Dashboard';
import Nutrition from './Nutrition';
import Timeline from './Timeline';
import ConsultAI from './ConsultAI';
import DocumentViewer from './DocumentViewer';
import { useAppContext } from '../context/AppContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function MainLayout() {
  const { currentTab, sessions, activeSessionId, showAlert } = useAppContext();

  const exportPDF = () => {
    const session = sessions.find(s => s.id === activeSessionId);
    if (!session) return showAlert("Upload and open a report first.");

    const element = document.getElementById('export-container');
    element.style.display = 'block';

    html2canvas(element, { scale: 2, useCORS: true }).then(canvas => {
      const imgData = canvas.toDataURL('image/jpeg', 0.98);
      const pdf = new jsPDF({ unit: 'in', format: 'letter', orientation: 'portrait' });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`MedBuddy_Report_${session.date}.pdf`);
      element.style.display = 'none';
    });
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 overflow-hidden text-slate-900 font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <Header exportPDF={exportPDF} />
        <div className="flex-1 overflow-hidden flex relative">
          <main className="flex-1 overflow-y-auto w-full h-full p-4 lg:p-8 bg-[#F8FAFC]">
            {currentTab === 'upload' && <Upload />}
            {currentTab === 'dashboard' && <Dashboard />}
            {currentTab === 'nutrition' && <Nutrition />}
            {currentTab === 'timeline' && <Timeline />}
            {currentTab === 'chat' && <ConsultAI />}
          </main>
          <DocumentViewer />
        </div>
      </div>
    </div>
  );
}
