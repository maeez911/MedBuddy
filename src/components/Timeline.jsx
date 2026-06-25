import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function Timeline() {
  const { timelineReports, handleFileUpload, timelineLoading } = useAppContext();
  const [selectedMarker, setSelectedMarker] = useState('');

  const markers = new Set();
  timelineReports.forEach(r => {
    r.data?.biomarkers?.forEach(b => markers.add(b.name));
  });
  const markerArray = Array.from(markers);

  useEffect(() => {
    if (!selectedMarker && markerArray.length > 0) {
      setSelectedMarker(markerArray[0]);
    }
  }, [markerArray, selectedMarker]);

  const sortedTimeline = [...timelineReports].sort((a, b) => new Date(a.date) - new Date(b.date));

  const labels = [];
  const dataPoints = [];

  if (selectedMarker) {
    sortedTimeline.forEach(r => {
      const marker = r.data.biomarkers.find(b => b.name === selectedMarker);
      if (marker) {
        labels.push(r.date);
        const numericVal = parseFloat(marker.value.toString().replace(/[^0-9.]/g, ''));
        dataPoints.push(numericVal || 0);
      }
    });
  }

  const chartData = {
    labels,
    datasets: [{
      label: selectedMarker,
      data: dataPoints,
      borderColor: '#0ABFBC',
      backgroundColor: 'rgba(10, 191, 188, 0.1)',
      borderWidth: 2,
      pointBackgroundColor: '#0ABFBC',
      pointRadius: 4,
      fill: true,
      tension: 0.3
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { grid: { color: '#F1F5F9' }, ticks: { font: { family: 'Inter' } } },
      x: { grid: { display: false }, ticks: { font: { family: 'Inter' } } }
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 flex flex-col h-full">
      <div className="flex justify-between items-center bg-white p-5 lg:p-6 rounded-md border border-slate-200 shadow-sm flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <label className="text-sm font-semibold text-slate-500 uppercase">Select Marker:</label>
          <select 
            value={selectedMarker}
            onChange={(e) => setSelectedMarker(e.target.value)}
            className="bg-slate-50 border border-slate-300 text-slate-800 text-sm rounded-sm px-3 py-1.5 focus:ring-teal focus:border-teal outline-none"
          >
            <option value="">No markers available</option>
            {markerArray.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-3">
          {timelineLoading && (
            <div className="flex items-center gap-2 text-xs text-teal font-semibold">
              <div className="spinner w-4 h-4 border-2"></div>
              <span>Parsing report...</span>
            </div>
          )}
          <button 
            onClick={() => document.getElementById('timeline-file-upload').click()}
            className="text-sm bg-teal hover:bg-teal-hover text-white font-medium py-1.5 px-4 rounded-sm transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Timeline Report
          </button>
          <input 
            type="file" 
            id="timeline-file-upload" 
            className="hidden" 
            accept=".pdf,image/*" 
            onChange={(e) => handleFileUpload(e.target.files[0], true)}
          />
        </div>
      </div>

      <div className="card p-7 lg:p-8 h-[400px]">
        {markerArray.length > 0 ? (
          <Line data={chartData} options={chartOptions} />
        ) : (
          <div className="flex items-center justify-center h-full text-slate-400">
            No data available to chart.
          </div>
        )}
      </div>

      {timelineReports.length < 2 && (
        <p className="text-center text-sm text-slate-500 mt-4">
          Upload comparison reports exclusively in this tab to trace and build longitudinal trends.
        </p>
      )}
    </div>
  );
}
