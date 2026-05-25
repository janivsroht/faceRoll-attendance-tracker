import React, { useState, useRef } from 'react';
import { FiPlus, FiTrash2, FiUserPlus, FiBookOpen, FiCamera, FiUpload, FiRefreshCw, FiSliders, FiCpu, FiAlertTriangle, FiBook } from 'react-icons/fi';
import { useApp } from '../context/AppContext';

export default function FacultyDashboard() {
  const { 
    courses, currentCourse, setCurrentCourse, createCourse,
    students, enrollStudent, deleteStudent, loading, triggerToast
  } = useApp();

  // Dialog/Form states
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [newCourseName, setNewCourseName] = useState('');
  
  const [studentName, setStudentName] = useState('');
  const [studentRoll, setStudentRoll] = useState('');
  
  // Camera SNAPSHOT for student enrollment
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedBlob, setCapturedBlob] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    if (!newCourseName.trim()) return;
    const success = await createCourse(newCourseName);
    if (success) {
      setNewCourseName('');
      setShowCourseModal(false);
    }
  };

  const startCamera = async () => {
    try {
      setCapturedBlob(null);
      setPreviewUrl(null);
      const constraints = { video: { width: 480, height: 480, facingMode: 'user' } };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setCameraActive(true);
      }
    } catch (err) {
      triggerToast('Could not access camera. Please upload an image or check permissions.', 'error');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, 480, 480);
    
    canvas.toBlob((blob) => {
      setCapturedBlob(blob);
      setPreviewUrl(URL.createObjectURL(blob));
      stopCamera();
      triggerToast('Student profile snapshot captured!', 'success');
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

  const handleSubmitStudent = async (e) => {
    e.preventDefault();
    if (!studentName.trim() || !studentRoll.trim()) {
      triggerToast('Please fill out student credentials.', 'warning');
      return;
    }
    if (!capturedBlob) {
      triggerToast('Please capture or upload a profile image for face mapping.', 'warning');
      return;
    }

    const success = await enrollStudent(studentName, studentRoll, capturedBlob);
    if (success) {
      setStudentName('');
      setStudentRoll('');
      setCapturedBlob(null);
      setPreviewUrl(null);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete ${name} from this course? This will remove all their face embeddings.`)) {
      await deleteStudent(id);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Faculty header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 glass-card p-6">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <FiSliders className="text-brand-500" />
            Faculty Administrative Center
          </h2>
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-1">
            Configure active courses and manage registered student face rosters
          </p>
        </div>

        {/* Course management CTAs */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={currentCourse?.id || ''}
            onChange={(e) => {
              const matched = courses.find(c => c.id === parseInt(e.target.value));
              if (matched) setCurrentCourse(matched);
            }}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm font-semibold text-slate-800 dark:text-slate-200 flex-1 sm:flex-initial"
          >
            {courses.length === 0 ? (
              <option value="">No courses created</option>
            ) : (
              courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)
            )}
          </select>

          <button
            onClick={() => setShowCourseModal(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-tr from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-sm font-bold text-white rounded-xl shadow-md transition-all whitespace-nowrap"
          >
            <FiPlus className="w-4 h-4" />
            Create Course
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Enroll Student Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card p-6 border-slate-200/50 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/30">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-6 flex items-center gap-2">
              <FiUserPlus className="text-brand-500 w-4 h-4" />
              Roster Face Enrollment
            </h3>

            <form onSubmit={handleSubmitStudent} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Student Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Sarah Jenkins"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/40 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm font-semibold transition-all text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  University Roll Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="CS202601"
                  value={studentRoll}
                  onChange={(e) => setStudentRoll(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/40 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm font-semibold transition-all text-slate-800 dark:text-slate-100"
                />
              </div>

              {/* Profile Image Mapping Area */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  Face Mapping Biometrics
                </label>

                <div className="relative w-full aspect-square max-w-[240px] mx-auto rounded-2xl bg-slate-950/40 border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col items-center justify-center p-3 text-center group">
                  
                  {cameraActive && (
                    <div className="absolute inset-0 z-10 w-full h-full">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        className="w-full h-full object-cover scale-x-[-1]"
                      />
                      {/* Scanning overlay layout */}
                      <div className="absolute inset-0 border-2 border-brand-500/30">
                        <div className="absolute top-0 bottom-0 left-0 right-0 border-2 border-dashed border-brand-500/20 rounded-full animate-pulse"></div>
                      </div>
                    </div>
                  )}

                  {previewUrl && (
                    <div className="absolute inset-0 z-10 w-full h-full">
                      <img src={previewUrl} alt="Student profile" className="w-full h-full object-cover" />
                    </div>
                  )}

                  {!cameraActive && !previewUrl && (
                    <div className="z-0 space-y-2">
                      <div className="p-3 bg-slate-900 rounded-xl text-slate-400 group-hover:text-brand-500 transition-colors inline-block">
                        <FiCamera className="w-5 h-5" />
                      </div>
                      <h4 className="text-xs font-bold text-slate-300">
                        No Face Embedded
                      </h4>
                      <p className="text-[10px] text-slate-500 leading-normal max-w-[160px]">
                        Embed clean face profile picture to generate embeddings
                      </p>
                    </div>
                  )}
                </div>

                {/* Enrollment biometrics actions */}
                <div className="flex justify-center gap-2 mt-2">
                  {!cameraActive && !previewUrl && (
                    <button
                      type="button"
                      onClick={startCamera}
                      className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 rounded-xl transition-all"
                    >
                      <FiCamera className="w-3.5 h-3.5" />
                      Live Capture
                    </button>
                  )}

                  {cameraActive && (
                    <button
                      type="button"
                      onClick={capturePhoto}
                      className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white rounded-xl shadow-md transition-all"
                    >
                      <FiCamera className="w-3.5 h-3.5 animate-bounce" />
                      Snap Face
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 rounded-xl transition-all"
                  >
                    <FiUpload className="w-3.5 h-3.5" />
                    Upload File
                  </button>

                  {(cameraActive || previewUrl) && (
                    <button
                      type="button"
                      onClick={() => {
                        stopCamera();
                        setCapturedBlob(null);
                        setPreviewUrl(null);
                      }}
                      className="p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-rose-950/20 hover:text-rose-500 hover:border-rose-500/20 text-slate-400 rounded-xl transition-all"
                      title="Clear image"
                    >
                      <FiRefreshCw className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="hidden"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 py-3 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 disabled:opacity-50 text-white rounded-xl shadow-md font-bold text-sm transition-all"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin inline-block"></span>
                ) : (
                  'Generate Face Embeddings & Enroll'
                )}
              </button>

            </form>
          </div>
        </div>

        {/* Right Column: Roster list */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-card p-6 border-slate-200/50 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/30 min-h-[480px] flex flex-col justify-between">
            
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider border-b border-slate-200/40 dark:border-slate-800/40 pb-4 flex items-center gap-2">
                <FiBookOpen className="text-brand-500 w-4 h-4" />
                Active Class Roster ({students.length} Registered)
              </h3>

              {students.length === 0 ? (
                <div className="py-20 text-center text-slate-400 dark:text-slate-500">
                  <FiAlertTriangle className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                  <span className="text-xs font-semibold uppercase tracking-wider block">Roster Empty</span>
                  <p className="text-[10px] text-slate-400 dark:text-slate-600 mt-0.5">There are no students enrolled in this course yet. Use the registration form to add students.</p>
                </div>
              ) : (
                <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/30 pr-1.5">
                  {students.map(s => (
                    <div key={s.id} className="flex justify-between items-center py-3.5 hover:bg-slate-50/40 dark:hover:bg-slate-900/5 transition-colors px-1.5 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-900 font-extrabold text-xs text-brand-600 dark:text-brand-400 flex items-center justify-center border border-slate-200/50 dark:border-slate-800/50 shadow-sm uppercase">
                          {s.name.slice(0, 2)}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                            {s.name}
                          </span>
                          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">
                            Roll: {s.roll_number}
                          </span>
                        </div>
                      </div>

                      {/* Delete actions */}
                      <button
                        onClick={() => handleDelete(s.id, s.name)}
                        className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 dark:hover:bg-rose-500/5 rounded-xl border border-transparent hover:border-rose-500/20 transition-all"
                        title="Delete student & face mappings"
                      >
                        <FiTrash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Instruction Widget */}
            <div className="p-4 rounded-xl bg-brand-500/5 border border-brand-500/10 flex items-start gap-3 mt-6">
              <FiCpu className="text-brand-500 w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <span className="text-[11px] font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider block">
                  AI Enrollment Guidelines
                </span>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-normal">
                  Make sure student face captures are front-facing, well-lit, and do not contain glasses or hats. This generates high-quality biometrics vectors for flawless camera recognition.
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* CREATE COURSE POPUP DIALOG */}
      {showCourseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="w-full max-w-sm glass-card p-6 border-slate-200/60 dark:border-slate-800/40 bg-white dark:bg-slate-900 shadow-2xl relative animate-float">
            
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-2">
              <FiBook className="text-brand-500 w-4 h-4" />
              Create Roster Course
            </h3>

            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Course & Lecture Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="CS-401 Artificial Intelligence"
                  value={newCourseName}
                  onChange={(e) => setNewCourseName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-xs font-semibold text-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="flex gap-2 justify-end mt-4">
                <button
                  type="button"
                  onClick={() => setShowCourseModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-tr from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-xs font-bold text-white rounded-xl shadow-md transition-colors"
                >
                  Create Course
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}
