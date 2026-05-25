import React from 'react';
import { FiCpu, FiGithub } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="w-full border-t border-slate-200/60 dark:border-slate-900/50 bg-white/40 dark:bg-dark-bg/40 py-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-2">
            <FiCpu className="text-brand-500 w-4 h-4" />
            <span className="text-sm font-bold text-slate-700 dark:text-slate-300 tracking-tight">
              FaceRoll Attendance
            </span>
            <span className="text-xs text-slate-400 dark:text-slate-500">
              © {new Date().getFullYear()}
            </span>
          </div>

          <p className="text-xs text-slate-400 dark:text-slate-500 text-center">
            Designed for colleges and universities to enable seamless, automated classroom tracking.
          </p>

          <div className="flex gap-4">
            <a 
              href="#" 
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors p-1"
              title="GitHub Repository"
            >
              <FiGithub className="w-4 h-4" />
            </a>
          </div>

        </div>
      </div>
    </footer>
  );
}
