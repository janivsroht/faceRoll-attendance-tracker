import React from 'react';
import { FiCamera, FiLayout, FiCheckCircle, FiClock, FiCpu, FiTrendingUp, FiShield } from 'react-icons/fi';
import { useApp } from '../context/AppContext';

export default function Landing({ setActivePage }) {
  const { token } = useApp();

  const handleCTA = (page) => {
    if (token) {
      setActivePage(page);
    } else {
      setActivePage('login');
    }
  };

  const features = [
    {
      icon: <FiCpu className="w-5 h-5 text-brand-500" />,
      title: "ArcFace AI Model",
      description: "Utilizes deep convolutional networks (ArcFace) to ensure sub-second face matching accuracy even in low lighting."
    },
    {
      icon: <FiCamera className="w-5 h-5 text-indigo-500" />,
      title: "Smart Group Scanning",
      description: "Detects and matches up to 50 faces simultaneously from a single class photo or live camera frame."
    },
    {
      icon: <FiClock className="w-5 h-5 text-emerald-500" />,
      title: "Saves Hours Weekly",
      description: "Replaces slow paper rosters. Take a photo, click scan, and complete classroom attendance in under 5 seconds."
    },
    {
      icon: <FiShield className="w-5 h-5 text-amber-500" />,
      title: "Faculty Override Safeguard",
      description: "Maintains full records with direct administrative access to manually correct or toggle student states anytime."
    }
  ];

  const stats = [
    { label: "Recognition Accuracy", value: "99.4%", desc: "Verified via ArcFace dataset", icon: <FiCheckCircle className="text-emerald-500" /> },
    { label: "Students Enrolled", value: "12,450+", desc: "Across 14 active departments", icon: <FiTrendingUp className="text-brand-500" /> },
    { label: "Lecture Hours Saved", value: "340+", desc: "Sub-5s classroom processing", icon: <FiClock className="text-indigo-500" /> }
  ];

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex flex-col justify-between overflow-hidden">
      {/* Background blur decorators */}
      <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl -z-10 animate-float" style={{ animationDelay: '0s' }}></div>
      <div className="absolute top-1/3 right-1/10 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl -z-10 animate-float" style={{ animationDelay: '3s' }}></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 flex-1 flex flex-col justify-center">
        {/* Hero Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Heading and CTAs */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-brand-500/20 bg-brand-500/5 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 text-xs font-semibold tracking-wide uppercase">
              <FiCpu className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '6s' }} />
              Next-Gen Attendance Automation
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Smart AI <br />
              <span className="bg-gradient-to-r from-brand-600 to-indigo-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-indigo-400">
                Attendance System
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-500 dark:text-slate-400 max-w-xl mx-auto lg:mx-0 font-medium leading-relaxed">
              Capture classroom attendance instantly using face recognition and computer vision. Ditch manual spreadsheets for high-fidelity facial biometrics.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button
                onClick={() => handleCTA('camera')}
                className="flex items-center justify-center gap-2 px-8 py-3.5 text-base font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform active:scale-98"
              >
                <FiCamera className="w-5 h-5" />
                Capture Attendance
              </button>
              <button
                onClick={() => handleCTA('dashboard')}
                className="flex items-center justify-center gap-2 px-8 py-3.5 text-base font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl shadow-sm transition-all duration-300"
              >
                <FiLayout className="w-5 h-5" />
                Open Dashboard
              </button>
            </div>

          </div>

          {/* Right Column: High Quality Graphic Scanner */}
          <div className="lg:col-span-6 flex justify-center items-center">
            <div className="relative w-full max-w-md h-80 sm:h-96 glass-card p-6 flex flex-col items-center justify-center border-slate-200/60 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/30 overflow-hidden group">
              
              {/* Radial scanner graphics background */}
              <div className="absolute inset-0 grid-bg-light dark:grid-bg-dark opacity-80"></div>
              
              {/* Spinning compass circle */}
              <div className="absolute w-64 h-64 border border-brand-500/20 dark:border-brand-500/10 rounded-full animate-spin" style={{ animationDuration: '40s' }}></div>
              <div className="absolute w-52 h-52 border-2 border-dashed border-indigo-500/20 dark:border-indigo-500/10 rounded-full animate-spin" style={{ animationDuration: '15s', animationDirection: 'reverse' }}></div>

              {/* Scanning visual laser */}
              <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-brand-500 to-transparent shadow-[0_0_8px_2px_rgba(139,92,246,0.5)] animate-laser-scan"></div>

              {/* Glowing face illustration mockup */}
              <div className="relative w-44 h-44 rounded-full border-2 border-brand-500/40 p-2 bg-gradient-to-tr from-brand-600/10 to-indigo-600/10 dark:from-brand-600/5 dark:to-indigo-600/5 shadow-2xl flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-32 h-32 text-brand-600 dark:text-brand-400">
                  {/* Face outline path */}
                  <path 
                    d="M 50 15 C 30 15 20 30 20 50 C 20 70 35 85 50 85 C 65 85 80 70 80 50 C 80 30 70 15 50 15 Z" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="1.5"
                    strokeDasharray="2 2"
                  />
                  {/* Facial matching nodes */}
                  <circle cx="35" cy="45" r="2.5" className="fill-brand-500 animate-ping" />
                  <circle cx="35" cy="45" r="1.5" className="fill-brand-500" />
                  <circle cx="65" cy="45" r="2.5" className="fill-brand-500 animate-ping" />
                  <circle cx="65" cy="45" r="1.5" className="fill-brand-500" />
                  <circle cx="50" cy="60" r="1.5" className="fill-indigo-500" />
                  
                  {/* Matching lines */}
                  <line x1="35" y1="45" x2="50" y2="60" className="stroke-brand-500/40" strokeWidth="1" />
                  <line x1="65" y1="45" x2="50" y2="60" className="stroke-brand-500/40" strokeWidth="1" />
                  <line x1="50" y1="15" x2="50" y2="60" className="stroke-indigo-500/30" strokeWidth="1" />
                  
                  {/* Mouth arc */}
                  <path d="M 40 70 Q 50 75 60 70" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>

                {/* Cyber corners */}
                <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-brand-500"></div>
                <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-brand-500"></div>
                <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-brand-500"></div>
                <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-brand-500"></div>
              </div>

              {/* Status floating card */}
              <div className="absolute bottom-6 px-4 py-2 rounded-xl bg-white/80 dark:bg-slate-950/80 border border-emerald-500/20 shadow-md flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  DeepFace Engine Online
                </span>
              </div>

            </div>
          </div>

        </div>

        {/* Dynamic Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20">
          {stats.map((stat, idx) => (
            <div 
              key={idx} 
              className="glass-card p-6 flex items-start gap-4 hover:shadow-md hover:border-slate-300 dark:hover:border-slate-800 transition-all group"
            >
              <div className="p-3 bg-slate-100 dark:bg-slate-900 rounded-xl group-hover:scale-110 transition-transform">
                {stat.icon}
              </div>
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  {stat.label}
                </span>
                <h3 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
                  {stat.value}
                </h3>
                <p className="text-xs text-slate-400 dark:text-slate-500">
                  {stat.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Feature Sections */}
        <div className="mt-24 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
              Designed for Higher Education
            </h2>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400">
              FaceRoll pairs advanced face analysis models with faculty-driven dashboard interfaces to enable bulletproof class rosters.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((feature, idx) => (
              <div key={idx} className="glass-card p-6 flex gap-4 bg-white/50 dark:bg-slate-900/20">
                <div className="p-3 bg-slate-100 dark:bg-slate-900 rounded-xl h-fit">
                  {feature.icon}
                </div>
                <div className="space-y-2">
                  <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">
                    {feature.title}
                  </h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
