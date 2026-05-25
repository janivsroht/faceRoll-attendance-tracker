import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';

// Import Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CaptureCamera from './pages/CaptureCamera';
import FacultyDashboard from './pages/FacultyDashboard';

function AppContent() {
  const [activePage, setActivePage] = useState('landing');
  const { theme } = useApp();

  // Page selector routing logic
  const renderPage = () => {
    switch (activePage) {
      case 'landing':
        return <Landing setActivePage={setActivePage} />;
      case 'login':
        return <Login setActivePage={setActivePage} />;
      case 'dashboard':
        return <Dashboard />;
      case 'camera':
        return <CaptureCamera setActivePage={setActivePage} />;
      case 'faculty':
        return <FacultyDashboard />;
      default:
        return <Landing setActivePage={setActivePage} />;
    }
  };

  return (
    <div className={`min-h-screen flex flex-col justify-between transition-colors duration-300 ${
      theme === 'dark' ? 'grid-bg-dark text-slate-100 bg-dark-bg' : 'grid-bg-light text-slate-800 bg-slate-50'
    }`}>
      {/* Navigation Menu */}
      <Navbar activePage={activePage} setActivePage={setActivePage} />
      
      {/* Toast Alert Popups */}
      <Toast />

      {/* Main Core Content Screens */}
      <main className="flex-1 w-full relative z-10">
        {renderPage()}
      </main>

      {/* Modern Footer */}
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
