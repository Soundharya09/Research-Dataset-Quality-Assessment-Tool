import { useState, useEffect } from 'react';
import axios from '../../lib/axios';
import { Users, Database, AlertTriangle, CheckCircle, Activity } from 'lucide-react';

interface SystemStats {
  total_users: number;
  total_datasets: number;
  total_issues: number;
  active_datasets: number;
  system_health: string;
}

export default function AdminOverview() {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('/api/v1/admin/stats');
        setStats(res.data);
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Failed to load system stats. Make sure you are an administrator.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-600 dark:text-slate-400 font-bold">Loading system metrics...</div>;
  if (error) return <div className="p-8 text-center text-red-400 font-bold bg-red-500/10 rounded-2xl border border-red-500/20">{error}</div>;
  if (!stats) return null;

  const statCards = [
    { label: 'Total Users', value: stats.total_users, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10 border border-blue-500/20' },
    { label: 'Total Datasets', value: stats.total_datasets, icon: Database, color: 'text-indigo-400', bg: 'bg-indigo-500/10 border border-indigo-500/20' },
    { label: 'Total Issues Detected', value: stats.total_issues, icon: AlertTriangle, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border border-yellow-500/20' },
    { label: 'Active Datasets', value: stats.active_datasets, icon: Activity, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border border-emerald-500/20' },
  ];

  return (
    <div className="space-y-8 animate-fade-in relative">
      <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-[150px] pointer-events-none -z-10" />

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">System Overview</h2>
          <p className="text-slate-600 dark:text-slate-400 mt-1 font-medium">Monitor platform health and high-level metrics</p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-500/10 text-emerald-400 px-5 py-2.5 rounded-full font-bold text-sm border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
          <CheckCircle className="w-4 h-4" />
          {stats.system_health}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl p-6 flex flex-col justify-between h-40 group cursor-default rounded-3xl hover:border-slate-200 dark:border-white/10 transition-colors">
              <div className="flex justify-between items-start">
                <div className={`p-3 rounded-2xl ${card.bg} group-hover:scale-110 transition-transform`}>
                  <Icon className={`w-6 h-6 ${card.color} drop-shadow-md`} />
                </div>
              </div>
              <div>
                <p className="text-3xl font-black text-slate-900 dark:text-white tracking-tight drop-shadow-sm">{card.value}</p>
                <p className="text-sm font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">{card.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Additional admin widgets can go here */}
    </div>
  );
}
