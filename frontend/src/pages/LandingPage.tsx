import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { ShieldCheck, Zap, Activity, Database, Sparkles, CheckCircle2, AlertTriangle, BarChart3 } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

export default function LandingPage() {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  return (
    <div className="h-screen bg-slate-50 dark:bg-[#0B0F19] overflow-hidden relative font-sans text-slate-700 dark:text-slate-300 flex flex-col">
      {/* Decorative Background */}
      <div className="absolute top-0 inset-x-0 h-full w-full bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10 pointer-events-none -z-10" />
      
      {/* Glowing Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-[20%] right-[-5%] w-[400px] h-[400px] bg-emerald-500/20 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-[-10%] left-[20%] w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[150px] pointer-events-none -z-10" />

      {/* Navbar */}
      <nav className="fixed w-full top-0 z-50 bg-white/60 dark:bg-[#0B0F19]/60 backdrop-blur-xl border-b border-slate-200 dark:border-white/5">
        <div className="w-full px-6 sm:px-12 lg:px-16">
          <div className="flex justify-between h-16 items-center">
            <div className="flex-shrink-0 flex items-center gap-3">
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2.5 rounded-xl shadow-lg shadow-blue-500/20">
                <Activity className="w-6 h-6 text-slate-900 dark:text-white" />
              </div>
              <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Dataset<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">IQ</span></span>
            </div>
            <div className="flex items-center space-x-6">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 flex items-center relative z-10 w-full pt-32 pb-16 lg:pt-0 lg:pb-0">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center w-full">
          
          {/* Left Column - Text Content */}
          <div className="text-left max-w-2xl z-20">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 text-blue-400 font-medium text-sm mb-8 ring-1 ring-blue-500/20 shadow-sm backdrop-blur-md">
              <Sparkles className="w-4 h-4" />
              <span>Next-Generation Data Evaluation</span>
            </div>
            
            {/* Headline */}
            <h1 className="text-5xl sm:text-6xl xl:text-7xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-8 leading-[1.15]">
              Enterprise-Grade <br className="hidden sm:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400">
                Data Quality
              </span> <br className="hidden sm:block" /> Assessment
            </h1>
            
            {/* Subheadline */}
            <p className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-400 leading-relaxed font-light max-w-lg">
              Automatically evaluate research datasets, generate quality scores, detect drift, and receive actionable recommendations in real-time.
            </p>
            
            {/* CTAs */}
            <div className="mt-10 flex flex-col sm:flex-row items-center gap-8">
              <Link to="/login" className="text-lg font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:text-white transition-colors duration-300">
                Sign in
              </Link>
              <Link to="/register" className="w-full sm:w-auto group flex items-center justify-center gap-2 px-8 py-4 text-lg font-bold text-slate-900 dark:text-white transition-all duration-200 bg-blue-600 border border-transparent rounded-full hover:bg-blue-500 hover:shadow-[0_0_30px_rgba(37,99,235,0.4)] hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600">
                Get Started
              </Link>
            </div>
          </div>

          {/* Right Column - Dynamic UI Mockup */}
          <div className="relative hidden lg:block h-[600px] w-full perspective-1000 z-10">
              
              {/* Main Dashboard Card */}
              <div className="absolute top-1/2 right-0 -translate-y-1/2 w-full max-w-[500px] bg-white dark:bg-[#111827]/80 backdrop-blur-2xl border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-lg dark:shadow-2xl shadow-indigo-900/40">
                  {/* Card Header */}
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-5 mb-5">
                      <div className="flex items-center gap-4">
                          <div className="bg-blue-500/20 p-3 rounded-xl border border-blue-500/30">
                              <Activity className="w-6 h-6 text-blue-400" />
                          </div>
                          <div>
                              <div className="font-semibold text-slate-900 dark:text-white text-lg">Project_Alpha_Dataset</div>
                              <div className="text-xs text-slate-600 dark:text-slate-400">CSV • 10.2M Rows • 4.2GB</div>
                          </div>
                      </div>
                      <span className="bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm font-bold px-3 py-1.5 rounded-full border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]">98% Quality</span>
                  </div>

                  {/* Card Body Metrics */}
                  <div className="space-y-4">
                      {/* Metric 1 */}
                      <div className="bg-slate-100 dark:bg-white/5 rounded-2xl p-4 border border-slate-200 dark:border-white/5 flex items-center justify-between hover:bg-slate-300 dark:hover:bg-white/10 transition-colors group cursor-default relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-emerald-500/10 to-emerald-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -translate-x-full group-hover:translate-x-full"></div>
                          <div className="flex items-center gap-4 relative z-10">
                              <div className="bg-emerald-500/10 p-2.5 rounded-lg">
                                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                              </div>
                              <div>
                                  <div className="text-sm font-bold text-slate-900 dark:text-white">Completeness Check</div>
                                  <div className="text-xs text-slate-600 dark:text-slate-400">100% missing values resolved</div>
                              </div>
                          </div>
                          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold relative z-10">Passed</span>
                      </div>

                      {/* Metric 2 */}
                      <div className="bg-slate-100 dark:bg-white/5 rounded-2xl p-4 border border-slate-200 dark:border-white/5 flex items-center justify-between hover:bg-slate-300 dark:hover:bg-white/10 transition-colors group cursor-default relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-r from-amber-500/0 via-amber-500/10 to-amber-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -translate-x-full group-hover:translate-x-full"></div>
                          <div className="flex items-center gap-4 relative z-10">
                              <div className="bg-amber-500/10 p-2.5 rounded-lg">
                                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                              </div>
                              <div>
                                  <div className="text-sm font-bold text-slate-900 dark:text-white">Outlier Detection</div>
                                  <div className="text-xs text-slate-600 dark:text-slate-400">452 anomalies found</div>
                              </div>
                          </div>
                          <span className="text-xs bg-amber-500/20 text-amber-600 dark:text-amber-400 px-2.5 py-1 rounded-full font-bold relative z-10">Review</span>
                      </div>

                      {/* Metric 3 */}
                      <div className="bg-slate-100 dark:bg-white/5 rounded-2xl p-4 border border-slate-200 dark:border-white/5 flex items-center justify-between hover:bg-slate-300 dark:hover:bg-white/10 transition-colors group cursor-default relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/10 to-blue-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -translate-x-full group-hover:translate-x-full"></div>
                          <div className="flex items-center gap-4 relative z-10">
                              <div className="bg-blue-500/10 p-2.5 rounded-lg">
                                  <BarChart3 className="w-5 h-5 text-blue-400" />
                              </div>
                              <div>
                                  <div className="text-sm font-bold text-slate-900 dark:text-white">Distribution Drift</div>
                                  <div className="text-xs text-slate-600 dark:text-slate-400">Compared to baseline</div>
                              </div>
                          </div>
                          <span className="text-xs text-blue-600 dark:text-blue-400 font-bold relative z-10">Normal</span>
                      </div>
                  </div>
              </div>

              {/* Floating Decorative Elements */}
              <div className="absolute top-[5%] right-[15%] bg-gradient-to-br from-blue-500 to-indigo-600 p-4 rounded-2xl shadow-xl shadow-blue-500/40">
                  <ShieldCheck className="w-8 h-8 text-slate-900 dark:text-white" />
              </div>
              
              <div className="absolute bottom-[10%] left-[5%] bg-gradient-to-br from-emerald-400 to-emerald-600 p-4 rounded-2xl shadow-xl shadow-emerald-500/40">
                  <Zap className="w-8 h-8 text-slate-900 dark:text-white" />
              </div>

              <div className="absolute top-[40%] left-[-10%] bg-white/80 dark:bg-[#1A2235]/80 backdrop-blur-md p-4 rounded-2xl border border-slate-200 dark:border-white/10 shadow-xl shadow-slate-200 dark:shadow-black/50">
                  <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">Live Processing</span>
                  </div>
              </div>
          </div>
        </div>
      </main>
    </div>
  );
}
