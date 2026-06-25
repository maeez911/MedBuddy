import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { X, Microscope, Apple, TrendingUp, MessageSquare, FileDown } from 'lucide-react';
import UploadBlock from './blocks/UploadBlock';
import ViewerBlock from './blocks/ViewerBlock';
import AnalysisBlock from './blocks/AnalysisBlock';
import NutritionBlock from './blocks/NutritionBlock';
import TimelineBlock from './blocks/TimelineBlock';
import ChatBlock from './blocks/ChatBlock';
import { useAppContext } from '../context/AppContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const FEATURES = [
  { id: 'analysis', title: 'Smart Report Analysis', desc: 'Biomarkers, risks & precautions', icon: Microscope },
  { id: 'nutrition', title: 'Nutrition Guidance', desc: 'Personalised dietary recommendations', icon: Apple },
  { id: 'timeline', title: 'Report Timeline', desc: 'Compare reports over time', icon: TrendingUp },
  { id: 'consult', title: 'Consult AI', desc: 'Chat with your clinical report', icon: MessageSquare },
];

const CARD_STYLE = { background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.15)' };

function getGridStyle(id, { hasSession, expanded, viewerCollapsed }) {
  if (expanded) {
    if (id === expanded) {
      return { gridColumn: '1 / 13', gridRow: '1 / 4' };
    }
    const siblings = ['upload', ...(hasSession ? ['viewer'] : []), 'analysis', 'nutrition', 'timeline', 'consult', 'pdf']
      .filter(x => x !== expanded && !(x === 'viewer' && viewerCollapsed));
    const idx = siblings.indexOf(id);
    if (idx === -1) return { display: 'none' };
    const span = Math.max(2, Math.floor(12 / siblings.length));
    const start = idx * span + 1;
    return { gridColumn: `${start} / ${Math.min(start + span, 13)}`, gridRow: '4 / 5' };
  }

  if (!hasSession) {
    const base = {
      upload: { gridColumn: '1 / 8', gridRow: '1 / 3' },
      analysis: { gridColumn: '8 / 13', gridRow: '1 / 2' },
      nutrition: { gridColumn: '8 / 13', gridRow: '2 / 3' },
      timeline: { gridColumn: '1 / 7', gridRow: '3 / 4' },
      consult: { gridColumn: '7 / 11', gridRow: '3 / 4' },
      pdf: { gridColumn: '11 / 13', gridRow: '3 / 4' },
    };
    return base[id] || { display: 'none' };
  }

  if (id === 'viewer' && viewerCollapsed) {
    return { gridColumn: '1 / 3', gridRow: '1 / 2' };
  }

  const withSession = {
    viewer: { gridColumn: '1 / 8', gridRow: '1 / 3' },
    upload: { gridColumn: '8 / 10', gridRow: '1 / 2' },
    analysis: { gridColumn: '10 / 13', gridRow: '1 / 2' },
    nutrition: { gridColumn: '8 / 13', gridRow: '2 / 3' },
    timeline: { gridColumn: '1 / 5', gridRow: '3 / 4' },
    consult: { gridColumn: '5 / 9', gridRow: '3 / 4' },
    pdf: { gridColumn: '9 / 13', gridRow: '3 / 4' },
  };
  return withSession[id] || { display: 'none' };
}

function GlowCard({ id, style, className, children, onClick, disabled, layoutId }) {
  const onMove = useCallback((e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mouse-x', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${e.clientY - r.top}px`);
  }, []);

  return (
    <motion.div
      layout
      layoutId={layoutId}
      className={`glow-card rounded-2xl border overflow-hidden h-full ${disabled ? 'opacity-40 cursor-not-allowed' : onClick ? 'cursor-pointer' : ''} ${className || ''}`}
      style={{ ...CARD_STYLE, ...style }}
      onMouseMove={disabled ? undefined : onMove}
      onClick={disabled ? undefined : onClick}
      transition={{ layout: { duration: 0.55, ease: [0.4, 0, 0.2, 1] } }}
    >
      {children}
    </motion.div>
  );
}

export default function BentoDashboard() {
  const { sessions, activeSessionId, setActiveSessionId, showAlert } = useAppContext();
  const [expanded, setExpanded] = useState(null);
  const [viewerCollapsed, setViewerCollapsed] = useState(false);
  const hasSession = sessions.length > 0;
  const session = sessions.find(s => s.id === activeSessionId);

  const exportPDF = () => {
    if (!session) return;
    const el = document.getElementById('export-container');
    el.style.display = 'block';
    html2canvas(el, { scale: 2, useCORS: true }).then(canvas => {
      const img = canvas.toDataURL('image/jpeg', 0.98);
      const pdf = new jsPDF({ unit: 'in', format: 'letter', orientation: 'portrait' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(img, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(img, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`MedBuddy_Report_${session.date}.pdf`);
      el.style.display = 'none';
    });
  };

  const handleFeatureClick = (id) => {
    if (!hasSession && id !== 'timeline') {
      showAlert('Upload a report first.');
      return;
    }
    setExpanded(prev => (prev === id ? null : id));
  };

  const gridCtx = { hasSession, expanded, viewerCollapsed };
  const CONTENT = {
    analysis: <AnalysisBlock />,
    nutrition: <NutritionBlock />,
    timeline: <TimelineBlock />,
    consult: <ChatBlock />,
  };

  const containerVariants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
  };
  const blockVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } },
  };

  const renderCompact = ({ id, title, desc, icon: Icon }) => (
    <div className="p-4 flex flex-col justify-between h-full min-h-[80px]">
      <Icon className="w-5 h-5 text-white/30" strokeWidth={1.5} />
      <div>
        <p className="text-white font-semibold text-sm leading-snug mb-0.5">{title}</p>
        <p className="text-white/35 text-xs line-clamp-1">{desc}</p>
      </div>
    </div>
  );

  return (
    <motion.div
      className="w-full h-screen overflow-y-auto p-4 md:p-6 font-[Inter,sans-serif]"
      style={{ background: '#0A0A0F' }}
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <div className="flex items-center justify-between mb-4 px-1">
        <span className="text-white font-semibold tracking-tight text-lg">MedBuddy</span>
        {hasSession && (
          <select
            value={activeSessionId || ''}
            onChange={e => setActiveSessionId(parseInt(e.target.value, 10))}
            className="bg-white/5 border border-white/10 text-white/70 text-xs rounded-lg px-3 py-1.5 outline-none cursor-pointer"
          >
            {sessions.map(s => (
              <option key={s.id} value={s.id}>{s.date} — {s.filename}</option>
            ))}
          </select>
        )}
      </div>

      <LayoutGroup>
        <motion.div
          layout
          className="grid gap-3"
          style={{ gridTemplateColumns: 'repeat(12, 1fr)', gridAutoRows: expanded ? 'minmax(120px, auto)' : '220px' }}
        >
          {/* Upload */}
          <motion.div layout variants={blockVariants} style={getGridStyle('upload', gridCtx)}>
            <GlowCard id="upload" layoutId="block-upload">
              <UploadBlock isLarge={!hasSession} />
            </GlowCard>
          </motion.div>

          {/* PDF Viewer — only after upload */}
          <AnimatePresence>
            {hasSession && (
              <motion.div
                layout
                variants={blockVariants}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                style={getGridStyle('viewer', gridCtx)}
              >
                <GlowCard
                  id="viewer"
                  layoutId="block-viewer"
                  onClick={viewerCollapsed ? () => setViewerCollapsed(false) : undefined}
                >
                  <ViewerBlock
                    collapsed={viewerCollapsed && !expanded}
                    onToggleCollapse={() => setViewerCollapsed(v => !v)}
                  />
                </GlowCard>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Feature blocks */}
          {FEATURES.map(({ id, title, desc, icon: Icon }) => {
            const isExpanded = expanded === id;
            const disabled = !hasSession && id !== 'timeline';

            return (
              <motion.div key={id} layout variants={blockVariants} style={getGridStyle(id, gridCtx)}>
                <GlowCard
                  id={id}
                  layoutId={`block-${id}`}
                  disabled={disabled && !isExpanded}
                  onClick={isExpanded ? undefined : () => handleFeatureClick(id)}
                  className={isExpanded ? 'flex flex-col' : ''}
                >
                  {isExpanded ? (
                    <>
                      <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-white/8 flex-shrink-0">
                        <span className="text-white font-semibold text-sm">{title}</span>
                        <button
                          onClick={e => { e.stopPropagation(); setExpanded(null); }}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/8 transition-colors"
                          aria-label="Close"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex-1 overflow-y-auto min-h-0">
                        {CONTENT[id]}
                      </div>
                    </>
                  ) : expanded ? (
                    renderCompact({ id, title, desc, icon: Icon })
                  ) : (
                    <div className="p-6 flex flex-col justify-between h-full">
                      <Icon className="w-6 h-6 text-white/30" strokeWidth={1.5} />
                      <div>
                        <p className="text-white font-semibold text-lg leading-snug mb-1">{title}</p>
                        <p className="text-white/40 text-sm">{desc}</p>
                      </div>
                    </div>
                  )}
                </GlowCard>
              </motion.div>
            );
          })}

          {/* Export PDF */}
          <motion.div layout variants={blockVariants} style={getGridStyle('pdf', gridCtx)}>
            <GlowCard
              id="pdf"
              layoutId="block-pdf"
              disabled={!hasSession}
              onClick={hasSession ? exportPDF : undefined}
            >
              {expanded && expanded !== 'pdf' ? (
                renderCompact({ id: 'pdf', title: 'Export PDF', desc: hasSession ? 'Download report' : 'No report yet', icon: FileDown })
              ) : (
                <div className="p-5 flex flex-col justify-between h-full">
                  <FileDown className="w-5 h-5 text-white/30" strokeWidth={1.5} />
                  <div>
                    <p className="text-white font-medium text-base leading-snug mb-0.5">Export PDF</p>
                    <p className="text-white/35 text-xs">{hasSession ? 'Download report' : 'No report yet'}</p>
                  </div>
                </div>
              )}
            </GlowCard>
          </motion.div>
        </motion.div>
      </LayoutGroup>
    </motion.div>
  );
}
