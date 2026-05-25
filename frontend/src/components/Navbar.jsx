import React, { useState } from 'react';
import { FiSun, FiMoon, FiMenu, FiX, FiCamera, FiLayout, FiSliders, FiLogOut, FiCpu } from 'react-icons/fi';
import { useApp } from '../context/AppContext';

export default function Navbar({ activePage, setActivePage }) {
  const { token, logout, theme, switchTheme, currentCourse, seedDemoData } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setActivePage('landing');
  };

  const navLinks = [
    { id: 'landing', label: 'Home', icon: <FiCpu className="w-4 h-4" /> },
    ...(token ? [
      { id: 'dashboard', label: 'Dashboard', icon: <FiLayout className="w-4 h-4" /> },
      { id: 'camera', label: 'Smart Camera', icon: <FiCamera className="w-4 h-4" /> },
      { id: 'faculty', label: 'Faculty Portal', icon: <FiSliders className="w-4 h-4" /> }
    ] : [])
  ];

  return (
    <header className="sticky top-0 z-40 w-full glass-nav backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Section */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActivePage('landing')}>
            <div className="relative p-2.5 bg-gradient-to-tr from-brand-600 to-indigo-600 rounded-xl shadow-md text-white animate-pulse-glow">
              <FiCpu className="w-5 h-5" />
            </div>
            <span className="text-xl font-extrabold bg-gradient-to-r from-brand-600 to-indigo-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-indigo-400 font-sans tracking-tight">
              FaceRoll
            </span>
            <span className="px-1.5 py-0.5 text-[10px] font-bold bg-brand-100 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 rounded-md border border-brand-200/50 dark:border-brand-900/30">
              AI
            </span>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5">
            {navLinks.map((link) => {
              const isActive = activePage === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => setActivePage(link.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900/60 border border-transparent'
                  }`}
                >
                  {link.icon}
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Actions & Settings Controls */}
          <div className="hidden md:flex items-center gap-3">
            {/* Quick Demo seeder button */}
            {!token && (
              <button
                onClick={seedDemoData}
                className="px-3.5 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 bg-slate-100/80 dark:bg-slate-900/80 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl border border-slate-200/50 dark:border-slate-800/40 transition-colors"
              >
                Load Demo Data
              </button>
            )}

            {/* Light/Dark mode toggler */}
            <button
              onClick={switchTheme}
              className="p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/40 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
              title="Toggle theme"
            >
              {theme === 'dark' ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
            </button>

            {/* Auth Buttons */}
            {token ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 dark:hover:bg-rose-500/5 border border-transparent hover:border-rose-500/20 transition-all"
                >
                  <FiLogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => setActivePage('login')}
                className="px-5 py-2 text-sm font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 rounded-xl shadow-md hover:shadow-lg transition-all"
              >
                Faculty Portal
              </button>
            )}
          </div>

          {/* Mobileburger menu toggler */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={switchTheme}
              className="p-2 text-slate-600 dark:text-slate-400 rounded-xl"
            >
              {theme === 'dark' ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-nav border-t border-slate-200/60 dark:border-slate-900/50 py-3 px-4 flex flex-col gap-2">
          {navLinks.map((link) => {
            const isActive = activePage === link.id;
            return (
              <button
                key={link.id}
                onClick={() => {
                  setActivePage(link.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold w-full text-left transition-all ${
                  isActive
                    ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 border border-transparent'
                }`}
              >
                {link.icon}
                {link.label}
              </button>
            );
          })}

          <div className="h-px bg-slate-200/60 dark:bg-slate-800/40 my-1"></div>

          {!token && (
            <button
              onClick={() => {
                seedDemoData();
                setMobileMenuOpen(false);
              }}
              className="px-4 py-2.5 text-sm font-semibold rounded-xl text-center bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 w-full"
            >
              Load Demo Data
            </button>
          )}

          {token ? (
            <button
              onClick={() => {
                handleLogout();
                setMobileMenuOpen(false);
              }}
              className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-rose-600 rounded-xl border border-rose-500/20 w-full text-center hover:bg-rose-50 dark:hover:bg-rose-950/20"
            >
              <FiLogOut className="w-4 h-4" />
              Sign Out
            </button>
          ) : (
            <button
              onClick={() => {
                setActivePage('login');
                setMobileMenuOpen(false);
              }}
              className="py-2.5 text-center text-sm font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 rounded-xl shadow-md w-full"
            >
              Faculty Portal
            </button>
          )}
        </div>
      )}
    </header>
  );
}
