import { useQuery } from '@tanstack/react-query';
import axios from '../lib/axios';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip as RechartsTooltip, CartesianGrid } from 'recharts';
import { CheckCircle2, AlertCircle, ArrowRight, RefreshCw, ShieldAlert, TrendingUp, Terminal } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function QualityScore() {
  const [searchParams] = useSearchParams();
  const datasetId = searchParams.get('id');
  const token = localStorage.getItem('token') || '';
  const navigate = useNavigate();
  const { user } = useAuth();
  const userRole = user?.role || 'Researcher';

  const { data: score, isLoading, error } = useQuery({
    queryKey: ['quality', datasetId],
    queryFn: async () => {
      const res = await axios.get(`/api/v1/datasets/${datasetId}/quality`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.data;
    },
    enabled: !!datasetId,
    retry: 10,
    retryDelay: 2000
  });

  if (!datasetId) return <div className="p-8 text-center text-slate-600 dark:text-slate-400">Please select a dataset.</div>;
  if (isLoading) return <div className="p-8 text-center text-slate-700 dark:text-slate-300">Loading score data...</div>;
  if (error) return <div className="p-8 text-center text-red-400">Error loading quality score.</div>;

  const getScoreColor = (val: number) => {
    if (val >= 90) return 'text-emerald-600 dark:text-emerald-400';
    if (val >= 70) return 'text-amber-500 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBg = (val: number) => {
    if (val >= 90) return 'bg-emerald-500/10 border-emerald-500/20 shadow-[inset_0_0_20px_rgba(16,185,129,0.1)]';
    if (val >= 70) return 'bg-yellow-500/10 border-yellow-500/20 shadow-[inset_0_0_20px_rgba(234,179,8,0.1)]';
    return 'bg-red-500/10 border-red-500/20 shadow-[inset_0_0_20px_rgba(239,68,68,0.1)]';
  };

  const radarData = [
    { subject: 'Completeness', A: score.completeness_score, fullMark: 100 },
    { subject: 'Validity', A: score.validity_score, fullMark: 100 },
    { subject: 'Consistency', A: score.consistency_score, fullMark: 100 },
    { subject: 'Accuracy', A: score.accuracy_score, fullMark: 100 },
    { subject: 'Uniqueness', A: score.uniqueness_score, fullMark: 100 },
    { subject: 'Timeliness', A: score.timeliness_score, fullMark: 100 },
  ];

  // Mock data for Data Analyst trend
  const trendData = [
    { date: 'Jan', score: 82 }, { date: 'Feb', score: 85 }, 
    { date: 'Mar', score: 81 }, { date: 'Apr', score: 89 }, 
    { date: 'May', score: 92 }, { date: 'Jun', score: score.overall_score }
  ];

  return (
    <div className="space-y-8 relative pb-12">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none -z-10" />
      
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Quality Score Engine</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Overall and dimensional quality assessment.</p>
        </div>
        <div className="px-4 py-1.5 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-full text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
          {userRole} View
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className={`col-span-1 bg-white dark:bg-[#111827]/80 backdrop-blur-xl rounded-3xl p-8 flex flex-col items-center justify-center border-2 transition-all ${getScoreBg(score.overall_score)}`}>
          <h2 className="text-xl font-bold text-slate-700 dark:text-slate-300 mb-4 tracking-wide uppercase">Overall Score</h2>
          <div className={`text-7xl font-black drop-shadow-lg ${getScoreColor(score.overall_score)}`}>
            {score.overall_score.toFixed(0)}
          </div>
          <p className="mt-4 text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider text-sm">
            {score.overall_score >= 90 ? 'Excellent' : score.overall_score >= 70 ? 'Good' : 'Needs Improvement'}
          </p>
        </div>

        <div className="col-span-2 bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-3xl p-6 h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#94A3B8', fontSize: 13, fontWeight: 600 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar name="Score" dataKey="A" stroke="#3B82F6" strokeWidth={2} fill="#3B82F6" fillOpacity={0.3} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Role-Based Components */}
      {userRole === 'Data Analyst' && (
        <div className="bg-gradient-to-br from-indigo-900/20 to-blue-900/10 border border-indigo-500/20 shadow-lg dark:shadow-2xl rounded-3xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="w-6 h-6 text-indigo-400" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Advanced Statistical Trends (Global Average Comparison)</h2>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} />
                <YAxis domain={[50, 100]} stroke="#94A3B8" fontSize={12} />
                <RechartsTooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', color: '#F8FAFC' }} />
                <Line type="monotone" dataKey="score" stroke="#818CF8" strokeWidth={4} dot={{ r: 6, fill: '#818CF8' }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {userRole === 'Data Engineer' && (
        <div className="bg-black/50 border border-emerald-500/20 shadow-lg dark:shadow-2xl rounded-3xl p-6 mb-8 font-mono">
          <div className="flex items-center gap-3 mb-6">
            <Terminal className="w-6 h-6 text-emerald-400" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white font-sans">Technical Validation Logs</h2>
          </div>
          <div className="bg-slate-50 dark:bg-[#0B0F19] p-4 rounded-xl text-emerald-500/80 text-sm overflow-hidden">
            <p className="mb-2">{`> [VALIDATION] Executing pipeline run on dataset #${datasetId}...`}</p>
            <p className="mb-2">{`> [SCHEMA] Checking null constraints: ${score.completeness_score}% compliant.`}</p>
            <p className="mb-2">{`> [TYPES] Verifying type coercion: ${score.validity_score}% valid types mapped.`}</p>
            <p className="mb-2 text-yellow-500">{`> [WARN] Consistency check yielded ${100 - score.consistency_score}% variance. Requires indexing review.`}</p>
            <p className="animate-pulse text-blue-400">{`> [SYSTEM] Awaiting next scheduled cron...`}</p>
          </div>
        </div>
      )}

      {userRole === 'Administrator' && (
        <div className="bg-red-500/5 border border-red-500/20 shadow-lg dark:shadow-2xl rounded-3xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <ShieldAlert className="w-6 h-6 text-red-400" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Score Management Override</h2>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <button className="bg-red-600/20 text-red-400 border border-red-500/30 px-6 py-3 rounded-xl font-bold hover:bg-red-600/30 transition-all flex items-center justify-center gap-2">
              <RefreshCw className="w-5 h-5" /> Force Recalculate
            </button>
            <select className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white px-6 py-3 rounded-xl font-bold focus:ring-2 focus:ring-red-500 outline-none">
              <option>Status: Approved</option>
              <option>Status: Under Review</option>
              <option>Status: Rejected</option>
            </select>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        {radarData.map(dim => (
          <div key={dim.subject} className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-2xl p-6 flex justify-between items-center hover:border-slate-200 dark:border-white/10 transition-colors">
            <div>
              <p className="text-slate-600 dark:text-slate-400 font-bold uppercase text-xs tracking-wider mb-1">{dim.subject}</p>
              <p className={`text-3xl font-black ${getScoreColor(dim.A)} drop-shadow-md`}>{dim.A.toFixed(1)}</p>
            </div>
            {dim.A >= 90 ? (
              <CheckCircle2 className="w-10 h-10 text-emerald-500 opacity-50 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
            ) : (
              <AlertCircle className={`w-10 h-10 opacity-50 ${getScoreColor(dim.A)} drop-shadow-md`} />
            )}
          </div>
        ))}
      </div>

      {(userRole === 'Data Analyst' || userRole === 'Administrator' || userRole === 'Data Engineer') && (
         <div className="mt-8 flex justify-end">
           <button onClick={() => navigate(`/app/issues?id=${datasetId}`)} className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2">
             View Issues <ArrowRight className="w-5 h-5" />
           </button>
         </div>
      )}

      {userRole === 'Researcher' && (
         <div className="mt-8 flex justify-end">
           <button onClick={() => navigate(`/app/reports?id=${datasetId}`)} className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2">
             View Reports <ArrowRight className="w-5 h-5" />
           </button>
         </div>
      )}
    </div>
  );
}
