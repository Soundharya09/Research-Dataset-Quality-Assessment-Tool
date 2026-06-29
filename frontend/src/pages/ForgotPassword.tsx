import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../lib/axios';
import { Activity, Mail, ArrowLeft, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [mockToken, setMockToken] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const res = await api.post('/api/v1/auth/forgot-password', { email });
      setIsSuccess(true);
      if (res.data.mock_reset_token) {
        setMockToken(res.data.mock_reset_token);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="h-screen bg-slate-50 dark:bg-[#0B0F19] flex flex-col relative overflow-y-auto overflow-x-hidden [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] font-sans py-6 sm:px-6 lg:px-8 text-slate-700 dark:text-slate-300">
      {/* Dynamic Background */}
      <div className="absolute top-0 inset-x-0 h-full w-full bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10 pointer-events-none z-0" />
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none z-0 animate-pulse" style={{ animationDuration: '4s' }} />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none z-0 animate-pulse" style={{ animationDuration: '6s', animationDelay: '2s' }} />

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md my-auto flex-shrink-0">
        <Link to="/" className="flex justify-center items-center gap-3 mb-6 hover:opacity-80 transition-opacity">
          <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2.5 rounded-xl shadow-lg shadow-blue-500/20">
            <Activity className="w-8 h-8 text-slate-900 dark:text-white" />
          </div>
          <span className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Dataset<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">IQ</span></span>
        </Link>
        
        <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-2xl rounded-3xl shadow-lg dark:shadow-2xl shadow-black/50 p-6 sm:p-8 transform transition-all border border-slate-200 dark:border-white/10">
          {!isSuccess ? (
            <>
              <div className="mb-6 text-center">
                <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Reset Password</h2>
                <p className="text-slate-600 dark:text-slate-400 mt-2 font-medium">Enter your email and we'll send you a link to reset your password.</p>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 animate-fade-in">
                  <div className="font-bold text-sm">{error}</div>
                </div>
              )}

              <form className="space-y-6" onSubmit={handleSubmit}>
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Email address</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-slate-500" />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="block w-full pl-10 pr-3 py-3 border border-slate-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-slate-100 dark:bg-white/5 text-slate-900 dark:text-white placeholder-slate-500 transition-all"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent rounded-xl shadow-lg shadow-blue-600/30 text-sm font-bold text-slate-900 dark:text-white bg-blue-600 hover:bg-blue-500 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 transition-all disabled:opacity-70 disabled:hover:translate-y-0"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Send Reset Link
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center animate-fade-in">
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 mb-6 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                <CheckCircle2 className="h-8 w-8 text-emerald-400" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">Check your email</h2>
              <p className="text-slate-600 dark:text-slate-400 mb-8">
                If an account exists for <span className="text-slate-900 dark:text-white font-semibold">{email}</span>, you will receive an email with password reset instructions.
              </p>
              
              {mockToken && (
                <div className="mb-8 p-5 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl">
                  <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3">Testing Environment Mode</p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 mb-4">Email delivery is currently mocked. Click below to simulate clicking the reset link in your email.</p>
                  <Link 
                    to={`/reset-password?token=${mockToken}`}
                    className="inline-flex w-full justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-slate-900 dark:text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 shadow-lg shadow-indigo-500/30 transition-all hover:-translate-y-0.5"
                  >
                    Simulate Email Link
                  </Link>
                </div>
              )}
            </div>
          )}

          <div className="mt-8 text-center text-sm font-medium">
            <Link to="/login" className="flex items-center justify-center gap-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:text-white transition-all group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
