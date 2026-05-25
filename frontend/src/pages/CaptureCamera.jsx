import React, { useRef, useState, useEffect } from 'react';
import { FiCamera, FiUpload, FiRefreshCw, FiCheck, FiCpu, FiAlertCircle, FiUserCheck, FiUsers } from 'react-icons/fi';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import confetti from 'canvas-confetti';

export default function CaptureCamera({ setActivePage }) {
  const { currentCourse, courses, setCurrentCourse, triggerToast, token, students, setAttendanceHistory } = useApp();
  
  // Camera & Image state
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedBlob, setCapturedBlob] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  
  // Loading & Processing state
  const [processing, setProcessing] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [scanResults, setScanResults] = useState(null);
  
  // Dynamic camera facing state (Prefer rear camera for crowd logs, selfie for individual)
  const [facingMode, setFacingMode] = useState('environment');

  // Scan progress messages
  const steps = [
    'Transmitting class capture to FaceRoll Core...',
    'Isolating human face coordinates...',
    'Generating 512-dimension spatial vectors...',
    'Performing cosine-similarity roster matches...',
    'Saving marked attendance database logs...'
  ];

  // Stop camera stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Cycle scanning step messages during processing
  useEffect(() => {
    let interval;
    if (processing) {
      setScanStep(0);
      interval = setInterval(() => {
        setScanStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
      }, 1500);
    } else {
      setScanStep(0);
    }
    return () => clearInterval(interval);
  }, [processing]);

  const startCamera = async (mode = facingMode) => {
    try {
      setCapturedBlob(null);
      setPreviewUrl(null);
      
      const constraints = {
        video: { 
          width: { ideal: 1280 }, 
          height: { ideal: 720 }, 
          facingMode: { ideal: mode } 
        }
      };

      // Stop existing tracks before starting a new stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setCameraActive(true);
      }
    } catch (err) {
      console.error(err);
      triggerToast('Could not access camera. Please upload an image or check permissions.', 'error');
    }
  };

  const toggleFacingMode = () => {
    const nextMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextMode);
    if (cameraActive) {
      startCamera(nextMode);
    } else {
      triggerToast(`Preferred camera switched to ${nextMode === 'user' ? 'Selfie' : 'Environment'}.`, 'info');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 1280;
    canvas.height = videoRef.current.videoHeight || 720;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    
    canvas.toBlob((blob) => {
      setCapturedBlob(blob);
      setPreviewUrl(URL.createObjectURL(blob));
      stopCamera();
      triggerToast('Snapshot captured successfully!', 'success');
    }, 'image/jpeg', 0.95);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setCapturedBlob(file);
      setPreviewUrl(URL.createObjectURL(file));
      stopCamera();
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setCapturedBlob(file);
      setPreviewUrl(URL.createObjectURL(file));
      stopCamera();
    } else {
      triggerToast('Invalid file type. Please upload a classroom image.', 'error');
    }
  };

  const resetAll = () => {
    stopCamera();
    setCapturedBlob(null);
    setPreviewUrl(null);
    setScanResults(null);
  };

  const runAttendanceScan = async () => {
    if (!currentCourse) {
      triggerToast('Please select or create a course first!', 'warning');
      return;
    }
    if (!capturedBlob) {
      triggerToast('Please capture or upload a class photo first!', 'warning');
      return;
    }

    setProcessing(true);
    setScanResults(null);

    const isSandbox = token && token.startsWith('mock-');

    if (isSandbox) {
      // Simulate backend deep learning analysis loader
      await new Promise((resolve) => setTimeout(resolve, 6000));
      
      const total = students.length || 8;
      const records = students.map((s, idx) => ({
        student_id: s.id,
        student_name: s.name,
        roll_number: s.roll_number,
        status: idx % 5 === 0 ? 'absent' : 'present',
        confidence: idx % 5 === 0 ? null : 0.84 + (idx % 10) * 0.015,
      }));
      const presentCount = records.filter(r => r.status === 'present').length;
      
      const result = {
        date: new Date().toISOString().split('T')[0],
        course_id: currentCourse.id,
        total_students: total,
        present_count: presentCount,
        absent_count: total - presentCount,
        records: records
      };

      setScanResults(result);

      // Seed mock records back into AppContext attendanceHistory state so dashboard displays it instantly!
      const today = new Date().toISOString().split('T')[0];
      const newLogs = records.map((r) => ({
        id: Math.floor(Math.random() * 10000) + 1000,
        student_id: r.student_id,
        course_id: currentCourse.id,
        date: today,
        status: r.status,
        confidence_score: r.confidence
      }));
      
      setAttendanceHistory(prev => [
        ...prev.filter(h => h.date !== today || h.course_id !== currentCourse.id),
        ...newLogs
      ]);

      setProcessing(false);
      triggerToast('Attendance marked successfully (Sandbox Mode)!', 'success');

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.8 },
        colors: ['#8b5cf6', '#6366f1', '#10b981']
      });

      return;
    }

    try {
      const result = await api.attendance.mark(currentCourse.id, capturedBlob);
      setScanResults(result);
      triggerToast('Attendance successfully processed!', 'success');
      
      // Fire confetti celebration on successful scan matching!
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#8b5cf6', '#6366f1', '#10b981']
      });

    } catch (err) {
      triggerToast(err.message || 'Face recognition failed.', 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      
      {/* Selector & Info Cards */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-card p-6 border-slate-200/50 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/30">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <FiCamera className="text-brand-500" />
            Classroom AI Scanner
          </h2>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-1">
            Capture attendance via live webcam feed or image upload
          </p>
        </div>

        {/* Course Selection Dropdown */}
        <div className="flex flex-col gap-1 w-full sm:w-64">
          <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Active Lecture Course
          </label>
          <select
            value={currentCourse?.id || ''}
            onChange={(e) => {
              const matched = courses.find(c => c.id === parseInt(e.target.value));
              if (matched) setCurrentCourse(matched);
            }}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm font-semibold text-slate-800 dark:text-slate-200"
          >
            {courses.length === 0 ? (
              <option value="">No courses created yet</option>
            ) : (
              courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)
            )}
          </select>
        </div>
      </div>

      {/* Main Stream/Upload Area */}
      <div className="relative w-full aspect-video glass-card border-slate-200/60 dark:border-slate-800/40 bg-slate-950 rounded-2xl overflow-hidden group shadow-xl">
        
        {/* Decorative Grid Grid background inside camera holder */}
        <div className="absolute inset-0 grid-bg-dark opacity-10 z-0 pointer-events-none"></div>

        {/* Video feed layer */}
        {cameraActive && (
          <div className="relative w-full h-full z-10">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
            />
            
            {/* Floating Camera Flip Overlay Button */}
            <button
              type="button"
              onClick={toggleFacingMode}
              className="absolute top-4 right-4 z-20 px-3.5 py-2.5 rounded-xl border border-slate-200/40 bg-slate-900/80 hover:bg-slate-800 text-white transition-all shadow-md flex items-center gap-1.5 text-xs font-bold cursor-pointer"
            >
              <FiRefreshCw className="w-3.5 h-3.5" />
              <span>Flip to {facingMode === 'user' ? 'Rear Camera' : 'Selfie Camera'}</span>
            </button>

            {/* Live scanning overlay animations */}
            <div className="absolute inset-0 border-2 border-brand-500/30 pointer-events-none">
              <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent shadow-[0_0_12px_3px_rgba(16,185,129,0.6)] animate-laser-scan"></div>
              {/* Futuristic scanning target box */}
              <div className="absolute top-1/4 left-1/4 right-1/4 bottom-1/4 border-2 border-dashed border-emerald-500/40 rounded-3xl animate-pulse-glow flex items-center justify-center">
                <FiCpu className="text-emerald-500/30 w-16 h-16" />
              </div>
            </div>
          </div>
        )}

        {/* Static captured image preview */}
        {previewUrl && (
          <div className="relative w-full h-full z-10">
            <img src={previewUrl} alt="Classroom capture" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-slate-950/20"></div>
          </div>
        )}

        {/* Empty / Inactive upload fallback area */}
        {!cameraActive && !previewUrl && (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={triggerFileUpload}
            className={`absolute inset-0 z-10 flex flex-col items-center justify-center p-8 text-center cursor-pointer transition-all duration-300 border-2 border-dashed rounded-2xl ${
              isDragOver
                ? 'border-brand-500 bg-brand-500/5'
                : 'border-slate-800 hover:border-slate-700 hover:bg-slate-900/10'
            }`}
          >
            <div className="p-4 bg-slate-900 rounded-2xl text-slate-400 group-hover:text-brand-500 group-hover:scale-110 transition-all shadow-md">
              <FiUpload className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-slate-200 mt-4">
              Drag & Drop class photo here
            </h3>
            <p className="text-xs text-slate-400 max-w-xs mt-1">
              Supports standard JPEG/PNG image files or click to browse local folders
            </p>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />
          </div>
        )}

        {/* Scanning progress overlay */}
        {processing && (
          <div className="absolute inset-0 z-30 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-6">
            {/* AI Neural network layout animations */}
            <div className="relative w-28 h-28 flex items-center justify-center">
              <div className="absolute inset-0 border-4 border-dashed border-brand-500/20 rounded-full animate-spin" style={{ animationDuration: '20s' }}></div>
              <div className="absolute w-20 h-20 border-4 border-brand-500 rounded-full border-t-transparent animate-spin"></div>
              <FiCpu className="text-brand-400 w-8 h-8 animate-pulse" />
            </div>
            
            <div className="space-y-2 max-w-sm">
              <h3 className="text-base font-extrabold text-slate-100 tracking-tight uppercase tracking-wider">
                Analyzing Face Vectors
              </h3>
              
              {/* Progress bar */}
              <div className="w-64 h-1.5 bg-slate-800 rounded-full overflow-hidden mx-auto">
                <div 
                  className="h-full bg-gradient-to-r from-brand-500 to-indigo-500 transition-all duration-1000 ease-out"
                  style={{ width: `${((scanStep + 1) / steps.length) * 100}%` }}
                ></div>
              </div>

              {/* Changing status texts */}
              <p className="text-[11px] font-semibold text-slate-400 h-6">
                {steps[scanStep]}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Control Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        
        {/* Toggle webcam streaming */}
        {!cameraActive && !previewUrl && (
          <button
            onClick={startCamera}
            className="flex items-center gap-2 px-6 py-3 font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 rounded-xl shadow-md transition-all active:scale-98"
          >
            <FiCamera className="w-4 h-4" />
            Activate Camera stream
          </button>
        )}

        {/* Snap picture */}
        {cameraActive && (
          <button
            onClick={capturePhoto}
            className="flex items-center gap-2 px-6 py-3 font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-md transition-all active:scale-98"
          >
            <FiCamera className="w-4 h-4 animate-bounce" />
            Capture Snapshot
          </button>
        )}

        {/* Trigger upload fallback while video stream is running */}
        {cameraActive && (
          <button
            onClick={triggerFileUpload}
            className="flex items-center gap-2 px-5 py-3 font-bold text-slate-400 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-xl transition-all"
          >
            <FiUpload className="w-4 h-4" />
            Upload File instead
          </button>
        )}

        {/* Retake/Reset button */}
        {(cameraActive || previewUrl) && (
          <button
            onClick={resetAll}
            className="flex items-center gap-2 px-5 py-3 font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 transition-all"
          >
            <FiRefreshCw className="w-4 h-4" />
            Reset Frame
          </button>
        )}

        {/* Analyze Class Photo button */}
        {previewUrl && (
          <button
            onClick={runAttendanceScan}
            className="flex items-center gap-2 px-8 py-3.5 font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-98"
          >
            <FiCpu className="w-4 h-4" />
            Start FaceMark Processing
          </button>
        )}
      </div>

      {/* Roster Results Summary Section (After Successful Mark) */}
      {scanResults && (
        <div className="glass-card p-6 border-emerald-500/20 bg-emerald-50/10 dark:bg-emerald-950/5 shadow-md space-y-4 animate-float">
          
          <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/40 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-500">
                <FiCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  Attendance Capture Successful
                </h3>
                <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  Session Date: {new Date(scanResults.date).toLocaleDateString()}
                </p>
              </div>
            </div>

            <button
              onClick={() => setActivePage('dashboard')}
              className="px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl shadow-sm transition-colors"
            >
              Open Full Dashboard
            </button>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-xl bg-slate-100/50 dark:bg-slate-900/30">
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                Students
              </span>
              <span className="text-xl font-extrabold text-slate-700 dark:text-slate-300">
                {scanResults.total_students}
              </span>
            </div>
            <div className="text-center p-4 rounded-xl bg-emerald-500/10">
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                Present
              </span>
              <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {scanResults.present_count}
              </span>
            </div>
            <div className="text-center p-4 rounded-xl bg-rose-500/10">
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                Absent
              </span>
              <span className="text-xl font-extrabold text-rose-500 dark:text-rose-400">
                {scanResults.absent_count}
              </span>
            </div>
          </div>

          {/* Present list preview bubbles */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <FiUserCheck className="w-3.5 h-3.5" />
              Detected Student Roster ({scanResults.present_count})
            </h4>
            <div className="flex flex-wrap gap-2">
              {scanResults.records
                .filter((r) => r.status === 'present')
                .map((r, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/40 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                    {r.student_name}
                    <span className="text-[9px] text-slate-400 font-bold">
                      ({r.roll_number})
                    </span>
                  </div>
                ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
