import React, { useState } from 'react';
import { FiMail, FiLock, FiUser, FiArrowRight, FiCpu } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { useApp } from '../context/AppContext';

export default function Login({ setActivePage }) {
  const { login, loginWithGoogle, register, loading, triggerToast } = useApp();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();

    // Enforce christuniversity.in domain check (COMMENTED OUT FOR TESTING)
    /*
    if (!trimmedEmail.endsWith('@christuniversity.in')) {
      triggerToast("Access Denied: Email address must end with @christuniversity.in", "error");
      return;
    }
    */

    if (password.length < 6) {
      triggerToast("Security Check: Password must be at least 6 characters.", "error");
      return;
    }

    if (isRegister) {
      const success = await register(name, trimmedEmail, password);
      if (success) {
        setIsRegister(false); // Switch to login after successful signup
        setPassword('');
      }
    } else {
      const success = await login(trimmedEmail, password);
      if (success) {
        setActivePage('dashboard');
      }
    }
  };

  const handleGoogleSignIn = async () => {
    const success = await loginWithGoogle();
    if (success) {
      setActivePage('dashboard');
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-brand-500/10 rounded-full blur-3xl -z-10 animate-float" style={{ animationDelay: '0s' }}></div>
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl -z-10 animate-float" style={{ animationDelay: '2s' }}></div>

      <div className="w-full max-w-md glass-card p-8 border-slate-200/60 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/30 shadow-2xl relative">
        
        {/* Decorative Grid */}
        <div className="absolute inset-0 grid-bg-light dark:grid-bg-dark opacity-10 rounded-2xl pointer-events-none"></div>

        {/* Portal Header */}
        <div className="text-center space-y-2 mb-8 relative">
          <div className="inline-flex p-3 bg-gradient-to-tr from-brand-600 to-indigo-600 rounded-2xl shadow-md text-white mx-auto animate-float">
            <FiCpu className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            {isRegister ? 'Faculty Registration' : 'Faculty Access Portal'}
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold tracking-wide uppercase">
            {isRegister ? 'Create an administrator account' : 'Enter your credentials to manage courses'}
          </p>
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4 relative">
          
          {isRegister && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Full Name
              </label>
              <div className="relative flex items-center">
                <FiUser className="absolute left-3.5 text-slate-400 dark:text-slate-500 w-4 h-4" />
                <input
                  type="text"
                  required
                  placeholder="Dr. Sarah Jenkins"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/40 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm font-semibold transition-all text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative flex items-center">
              <FiMail className="absolute left-3.5 text-slate-400 dark:text-slate-500 w-4 h-4" />
              <input
                type="email"
                required
                placeholder="jenkins@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/40 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm font-semibold transition-all text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Password
            </label>
            <div className="relative flex items-center">
              <FiLock className="absolute left-3.5 text-slate-400 dark:text-slate-500 w-4 h-4" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/40 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm font-semibold transition-all text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Action Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 disabled:opacity-50 text-white rounded-xl shadow-lg hover:shadow-xl font-bold transition-all duration-300 flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                {isRegister ? 'Register Account' : 'Authenticate Access'}
                <FiArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Separator Divider */}
          <div className="relative flex py-2 items-center justify-center">
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
            <span className="flex-shrink mx-4 text-[10px] font-bold text-slate-400 dark:text-slate-500 tracking-widest uppercase">OR</span>
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
          </div>

          {/* Continue with Google */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl shadow-sm hover:shadow-md font-bold transition-all duration-200 flex items-center justify-center gap-2.5"
          >
            <FcGoogle className="w-5 h-5" />
            Continue with Google
          </button>

        </form>

        {/* View Toggle */}
        <div className="text-center mt-6 relative">
          <button
            onClick={() => {
              setIsRegister(!isRegister);
              setEmail('');
              setPassword('');
              setName('');
            }}
            className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:text-brand-500 transition-colors uppercase tracking-wider"
          >
            {isRegister ? 'Already have an account? Sign In' : 'Need an administrative account? Sign Up'}
          </button>
        </div>

      </div>
    </div>
  );
}
