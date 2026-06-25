import React from 'react';
import { AnimatePresence } from 'framer-motion';
import LandingPage from './components/LandingPage';
import BentoDashboard from './components/BentoDashboard';
import { AlertModal } from './components/Modals';
import PDFExport from './components/PDFExport';
import { AppProvider, useAppContext } from './context/AppContext';

function AppContent() {
  const { isInitialized } = useAppContext();

  return (
    <>
      <AlertModal />
      <PDFExport />
      <AnimatePresence mode="wait">
        {!isInitialized ? (
          <LandingPage key="landing" />
        ) : (
          <BentoDashboard key="dashboard" />
        )}
      </AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
