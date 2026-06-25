import React, { createContext, useContext, useState } from 'react';
import { analyzeReportWithGemini } from '../utils/api';

const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [apiKey, setApiKey] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [timelineReports, setTimelineReports] = useState([]);
  const [currentTab, setCurrentTab] = useState('upload');
  const [viewerOpen, setViewerOpen] = useState(false);
  const [alertState, setAlertState] = useState({ show: false, message: '' });
  const [loadingState, setLoadingState] = useState({ show: false, progress: 0, text: '' });
  const [timelineLoading, setTimelineLoading] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const showAlert = (message) => setAlertState({ show: true, message });
  const closeAlert = () => setAlertState({ show: false, message: '' });

  const runMockLoadingSequence = () => {
    setLoadingState({ show: true, progress: 15, text: 'Parsing document structures…' });
    setTimeout(() => setLoadingState(s => s.show ? { ...s, progress: 40, text: 'Extracting clinical biomarkers…' } : s), 1500);
    setTimeout(() => setLoadingState(s => s.show ? { ...s, progress: 65, text: 'Analyzing risks and precautions…' } : s), 3500);
    setTimeout(() => setLoadingState(s => s.show ? { ...s, progress: 85, text: 'Generating nutrition guidance…' } : s), 5500);
  };

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  const handleFileUpload = async (file, isTimeline = false) => {
    if (!file) return;

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) return showAlert('Invalid file type. Please upload a PDF or image.');
    if (file.size > 10 * 1024 * 1024) return showAlert('File too large. Maximum 10 MB.');

    if (isTimeline) {
      setTimelineLoading(true);
    } else {
      runMockLoadingSequence();
    }

    try {
      const base64Data = await fileToBase64(file);
      const base64Clean = base64Data.split(',')[1];
      const localBlobUrl = URL.createObjectURL(file);

      const sessionObj = await analyzeReportWithGemini(base64Clean, file.type, file.name, localBlobUrl, apiKey, isTimeline);

      if (isTimeline) {
        setTimelineReports(prev => [...prev, sessionObj]);
      } else {
        setSessions(prev => [...prev, sessionObj]);
        setActiveSessionId(sessionObj.id);
        setCurrentTab('dashboard');
        setViewerOpen(true);
      }
    } catch (error) {
      console.error(error);
      showAlert(error.message || 'Analysis failed. Please confirm your API key is valid and has sufficient quota.');
    } finally {
      if (isTimeline) {
        setTimelineLoading(false);
      } else {
        setLoadingState({ show: false, progress: 0, text: '' });
      }
    }
  };

  const updateSessionChatHistory = (sessionId, newHistory) => {
    setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, chatHistory: newHistory } : s));
  };

  const navigate = (view) => {
    if (view !== 'upload' && sessions.length === 0 && view !== 'timeline') {
      showAlert('Please upload a medical report first to unlock analysis tools.');
      return;
    }
    setCurrentTab(view);
    if (view === 'upload' || view === 'timeline') {
      setViewerOpen(false);
    } else if (sessions.length > 0) {
      setViewerOpen(true);
    }
  };

  const beginExit = (key) => {
    if (!key?.trim()) return showAlert('Please enter an API key.');
    setIsExiting(true);
    setTimeout(() => {
      setApiKey(key.trim());
      setIsInitialized(true);
      setIsExiting(false);
    }, 600);
  };

  const value = {
    apiKey,
    setApiKey,
    isInitialized,
    sessions,
    activeSessionId,
    setActiveSessionId,
    timelineReports,
    currentTab,
    setCurrentTab: navigate,
    viewerOpen,
    setViewerOpen,
    alertState,
    showAlert,
    closeAlert,
    loadingState,
    timelineLoading,
    handleFileUpload,
    updateSessionChatHistory,
    beginExit,
    isExiting,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
