import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  PointElement, LineElement, Tooltip, Legend, Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

export default function TimelineBlock() {
  const { timelineReports, handleFileUpload, timelineLoading } = useAppContext();
  const [selected, setSelected] = useState('');

  const markers = [...new Set(timelineReports.flatMap(r => r.data?.biomarkers?.map(b => b.name) || []))];
  const sorted = [...timelineReports].sort((a, b) => new Date(a.date) - new Date(b.date));

  useEffect(() => {
    if (!selected && markers.length > 0) setSelected(markers[0]);
  }, [markers.length]);

  const labels = [], values = [];
  sorted.forEach(r => {
    const m = r.data.biomarkers.find(b => b.name === selected);
    if (m) { labels.push(r.date); values.push(parseFloat(m.value.toString().replace(/[^0-9.]/g, '')) || 0); }
  });

  const chartData = {
    labels,
    datasets: [{
      label: selected,
      data: values,
      borderColor: 'rgba(255,255,255,0.7)',
      backgroundColor: 'rgba(255,255,255,0.05)',
      borderWidth: 1.5,
      pointBackgroundColor: 'rgba(255,255,255,0.8)',
      pointRadius: 3,
      fill: true,
      tension: 0.35,
    }]
  };

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: 'rgba(10,10,15,0.9)', titleColor: '#fff', bodyColor: 'rgba(255,255,255,0.6)', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1 } },
    scales: {
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'rgba(255,255,255,0.3)', font: { family: 'Inter', size: 11 } }, border: { display: false } },
      x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.3)', font: { family: 'Inter', size: 11 } }, border: { display: false } }
    }
  };

  return (
    <div className="p-6 text-white flex flex-col gap-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <p className="text-xs uppercase tracking-widest text-white/30">Marker</p>
          <select
            value={selected}
            onChange={e => setSelected(e.target.value)}
            className="bg-white/5 border border-white/10 text-white/70 text-xs rounded-lg px-3 py-1.5 outline-none"
          >
            {markers.length === 0 && <option value="">No data yet</option>}
            {markers.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-3">
          {timelineLoading && (
            <div className="flex items-center gap-2 text-white/40 text-xs">
              <div className="w-3.5 h-3.5 border border-white/40 border-t-white/80 rounded-full animate-spin" />
              Parsing…
            </div>
          )}
          <button
            onClick={() => document.getElementById('timeline-bento-input').click()}
            className="flex items-center gap-1.5 text-white/60 border border-white/12 rounded-lg px-3 py-1.5 text-xs hover:border-white/25 hover:text-white/80 transition-colors"
          >
            <Plus className="w-3 h-3" /> Add report
          </button>
          <input
            id="timeline-bento-input" type="file" className="hidden" accept=".pdf,image/*"
            onChange={e => handleFileUpload(e.target.files[0], true)}
          />
        </div>
      </div>

      <div style={{ height: '320px' }}>
        {markers.length > 0
          ? <Line data={chartData} options={chartOptions} />
          : <div className="flex items-center justify-center h-full text-white/25 text-sm">Upload reports to build a timeline</div>
        }
      </div>
    </div>
  );
}
