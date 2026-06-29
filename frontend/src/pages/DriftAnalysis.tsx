import { useSearchParams } from 'react-router-dom';
import { Activity, TrendingUp } from 'lucide-react';

export default function DriftAnalysis() {
  const [searchParams] = useSearchParams();
  const datasetId = searchParams.get('id');

  if (!datasetId) return <div className="p-8 text-center text-slate-600 dark:text-slate-400">Please select a dataset.</div>;

  return (
    <div className="space-y-8 relative pb-12">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[150px] pointer-events-none -z-10" />

      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Drift Analysis</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Monitor data distribution changes for dataset #{datasetId}</p>
      </div>

      <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-3xl p-16 text-center">
        <Activity className="w-16 h-16 text-purple-500/50 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(168,85,247,0.4)]" />
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Coming Soon</h2>
        <p className="text-slate-600 dark:text-slate-400 max-w-lg mx-auto mb-8">
          The Data Drift Analysis module is currently under active development. This feature will allow you to compare this dataset against historical baselines to detect statistical shifts in your features.
        </p>
        <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 px-6 py-3 rounded-xl font-bold text-sm">
          <TrendingUp className="w-5 h-5" />
          Feature in Preview
        </div>
      </div>
    </div>
  );
}
