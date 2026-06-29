import { useQuery } from '@tanstack/react-query';
import axios from '../lib/axios';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Lightbulb, CheckCircle2, ArrowRight, BrainCircuit, HardDrive, DatabaseZap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Recommendations() {
  const [searchParams] = useSearchParams();
  const datasetId = searchParams.get('id');
  const token = localStorage.getItem('token') || '';
  const navigate = useNavigate();
  const { user } = useAuth();
  const userRole = user?.role || 'Researcher';

  const { data: recommendations, isLoading } = useQuery({
    queryKey: ['recommendations', datasetId],
    queryFn: async () => {
      const res = await axios.get(`/api/v1/datasets/${datasetId}/recommendations`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.data;
    },
    enabled: !!datasetId,
    retry: 10,
    retryDelay: 2000
  });

  if (!datasetId) return <div className="p-8 text-center text-slate-600 dark:text-slate-400">Please select a dataset.</div>;
  if (isLoading) return <div className="p-8 text-center text-slate-700 dark:text-slate-300">Loading recommendations...</div>;

  return (
    <div className="space-y-8 relative pb-12">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-yellow-500/5 rounded-full blur-[150px] pointer-events-none -z-10" />

      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Actionable Recommendations</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Steps to improve the quality of dataset #{datasetId}</p>
        </div>
        <div className="px-4 py-1.5 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-full text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
          {userRole} View
        </div>
      </div>

      {userRole === 'Data Analyst' && (
        <div className="bg-gradient-to-br from-indigo-900/30 to-purple-900/20 border border-indigo-500/30 shadow-lg rounded-2xl p-6 mb-6">
           <div className="flex items-center gap-3 mb-2">
             <BrainCircuit className="w-5 h-5 text-indigo-400" />
             <h3 className="font-bold text-slate-900 dark:text-white">ML Model Readiness</h3>
           </div>
           <p className="text-slate-700 dark:text-slate-300 text-sm">Consider standardizing numerical columns to improve neural network convergence. Features show high variance.</p>
        </div>
      )}

      {userRole === 'Data Engineer' && (
        <div className="bg-gradient-to-br from-emerald-900/30 to-teal-900/20 border border-emerald-500/30 shadow-lg rounded-2xl p-6 mb-6">
           <div className="flex items-center gap-3 mb-2">
             <DatabaseZap className="w-5 h-5 text-emerald-400" />
             <h3 className="font-bold text-slate-900 dark:text-white">Pipeline Optimization</h3>
           </div>
           <p className="text-slate-700 dark:text-slate-300 text-sm">Cast dynamic types to static INTs to reduce memory overhead during batch processing.</p>
        </div>
      )}

      {userRole === 'Administrator' && (
        <div className="bg-gradient-to-br from-blue-900/30 to-cyan-900/20 border border-blue-500/30 shadow-lg rounded-2xl p-6 mb-6">
           <div className="flex items-center gap-3 mb-2">
             <HardDrive className="w-5 h-5 text-blue-400" />
             <h3 className="font-bold text-slate-900 dark:text-white">System & Storage Insights</h3>
           </div>
           <p className="text-slate-700 dark:text-slate-300 text-sm">This dataset is heavily queried. Consider promoting it to hot-tier storage for better team performance.</p>
        </div>
      )}

      <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-3xl p-8">
        <div className="space-y-6">
          {recommendations?.map((rec: any, idx: number) => (
            <div key={rec.id || idx} className="flex gap-4 p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-100 dark:bg-white/5 hover:bg-slate-300 dark:hover:bg-white/10 transition-colors">
              <div className="shrink-0 mt-1">
                <Lightbulb className="w-6 h-6 text-yellow-400 drop-shadow-md" />
              </div>
              <div>
                <p className="text-sm text-yellow-500 font-bold mb-1">Priority: {rec.severity}</p>
                <p className="text-slate-700 dark:text-slate-300 font-medium">{rec.action}</p>
              </div>
            </div>
          ))}
          
          {recommendations?.length === 0 && (
            <div className="text-center py-12">
              <CheckCircle2 className="w-16 h-16 text-emerald-500/50 mx-auto mb-4 drop-shadow-[0_0_10px_rgba(16,185,129,0.3)]" />
              <p className="text-lg font-bold text-slate-900 dark:text-white">No recommendations</p>
              <p className="mt-2 text-slate-500">Your dataset does not require any immediate actions.</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button onClick={() => navigate(`/app/reports?id=${datasetId}`)} className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2">
          View Reports <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
