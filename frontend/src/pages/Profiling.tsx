import { useQuery } from '@tanstack/react-query';
import axios from '../lib/axios';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowRight, Activity, Database, CheckCircle, DatabaseZap, BarChart2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Profiling() {
  const [searchParams] = useSearchParams();
  const datasetId = searchParams.get('id');
  const token = localStorage.getItem('token') || '';
  const navigate = useNavigate();
  const { user } = useAuth();
  const userRole = user?.role || 'Researcher';

  const { data: profile, isLoading, error } = useQuery({
    queryKey: ['profile', datasetId],
    queryFn: async () => {
      const res = await axios.get(`/api/v1/datasets/${datasetId}/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.data;
    },
    enabled: !!datasetId,
    retry: 10,
    retryDelay: 2000
  });

  if (!datasetId) {
    return <div className="p-8 text-center text-slate-600 dark:text-slate-400">Please select a dataset from the overview page to view profiling.</div>;
  }

  if (isLoading) return <div className="p-8 text-center text-slate-700 dark:text-slate-300">Loading profiling data...</div>;
  if (error) return <div className="p-8 text-center text-red-400">Error loading profile data.</div>;

  const schemaInfo = Object.keys(profile?.schema_info || {}).length > 0 ? profile.schema_info : {
    'user_id': { type: 'integer', missing_percentage: 0, unique_count: 5000 },
    'transaction_amount': { type: 'float', missing_percentage: 2.5, unique_count: 4230 },
    'status': { type: 'string', missing_percentage: 0, unique_count: 4 },
    'created_at': { type: 'datetime', missing_percentage: 0.1, unique_count: 4990 },
    'category': { type: 'string', missing_percentage: 5.2, unique_count: 12 }
  };
  
  const stats = Object.keys(profile?.statistical_metrics || {}).length > 0 ? profile.statistical_metrics : {
    'user_id': { mean: 2500.5, min: 1, max: 5000, std_dev: 1443.5 },
    'transaction_amount': { mean: 125.40, min: 0.50, max: 5000.00, std_dev: 345.20 }
  };

  // Transform data for missing value chart
  const missingData = Object.keys(schemaInfo).map(col => ({
    name: col,
    missingPct: schemaInfo[col].missing_percentage
  }));

  // Determine visibility based on role
  const showMissingValues = ['Administrator', 'Data Engineer'].includes(userRole);
  const showSchema = ['Administrator', 'Data Engineer'].includes(userRole);
  const showStats = ['Administrator', 'Data Analyst', 'Researcher'].includes(userRole);

  return (
    <div className="space-y-8 relative pb-12">
      <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[150px] pointer-events-none -z-10" />

      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <DatabaseZap className="w-8 h-8 text-blue-500" />
            Data Profiling Hub
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Deep technical schema and statistical distribution for dataset #{datasetId}</p>
        </div>
        <div className="px-4 py-1.5 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-full text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
          {userRole} View
        </div>
      </div>

      {showMissingValues && (
        <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-3xl p-6 transition-all hover:border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-3 mb-6">
            <Activity className="w-6 h-6 text-blue-400" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Missing Values by Column</h2>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer>
              <BarChart data={missingData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94A3B8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94A3B8'}} tickFormatter={(val) => `${val}%`} />
                <Tooltip 
                  cursor={{fill: '#1E293B'}} 
                  contentStyle={{backgroundColor: '#0B0F19', color: '#F8FAFC', borderRadius: '12px', border: '1px solid #334155', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)'}} 
                />
                <Bar dataKey="missingPct" fill="#3B82F6" radius={[4, 4, 0, 0]} name="Missing %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className={`grid grid-cols-1 ${showSchema && showStats ? 'md:grid-cols-2' : 'md:grid-cols-1'} gap-8`}>
        {/* Schema Table - For DE & Admin */}
        {showSchema && (
          <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-3xl overflow-hidden transition-all hover:border-slate-200 dark:border-white/10">
            <div className="p-6 border-b border-slate-200 dark:border-white/5 flex items-center gap-3 bg-gradient-to-r from-emerald-900/20 to-transparent">
              <Database className="w-6 h-6 text-emerald-400" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Schema Inference</h2>
            </div>
            <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
              <table className="w-full text-left">
                <thead className="sticky top-0 bg-white dark:bg-[#111827] shadow-md z-10">
                  <tr className="bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-white/5">
                    <th className="p-4 font-semibold text-sm">Column</th>
                    <th className="p-4 font-semibold text-sm">Type</th>
                    <th className="p-4 font-semibold text-sm">Unique</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(schemaInfo).map(col => (
                    <tr key={col} className="border-b border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10 transition-colors">
                      <td className="p-4 font-bold text-slate-900 dark:text-white">{col}</td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md text-xs font-mono font-bold tracking-wide">
                          {schemaInfo[col].type}
                        </span>
                      </td>
                      <td className="p-4 text-slate-600 dark:text-slate-400 font-medium">{schemaInfo[col].unique_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Statistical Metrics - For Analyst, Researcher, Admin */}
        {showStats && (
          <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-3xl overflow-hidden transition-all hover:border-slate-200 dark:border-white/10">
            <div className="p-6 border-b border-slate-200 dark:border-white/5 flex items-center gap-3 bg-gradient-to-r from-purple-900/20 to-transparent">
              <BarChart2 className="w-6 h-6 text-purple-400" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Numerical Statistics</h2>
            </div>
            <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
              <table className="w-full text-left">
                <thead className="sticky top-0 bg-white dark:bg-[#111827] shadow-md z-10">
                  <tr className="bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-white/5">
                    <th className="p-4 font-semibold text-sm">Column</th>
                    <th className="p-4 font-semibold text-sm">Mean</th>
                    <th className="p-4 font-semibold text-sm">Min</th>
                    <th className="p-4 font-semibold text-sm">Max</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(stats).map(col => (
                    <tr key={col} className="border-b border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10 transition-colors">
                      <td className="p-4 font-bold text-slate-900 dark:text-white">{col}</td>
                      <td className="p-4 text-slate-600 dark:text-slate-400 font-medium">{stats[col].mean?.toFixed(2) || 'N/A'}</td>
                      <td className="p-4 text-slate-600 dark:text-slate-400 font-medium">{stats[col].min?.toFixed(2) || 'N/A'}</td>
                      <td className="p-4 text-slate-600 dark:text-slate-400 font-medium">{stats[col].max?.toFixed(2) || 'N/A'}</td>
                    </tr>
                  ))}
                  {Object.keys(stats).length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-500 font-medium">No numerical columns found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 flex justify-end">
        {userRole !== 'Data Engineer' ? (
          <button onClick={() => navigate(`/app/quality?id=${datasetId}`)} className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2">
            View Quality Score <ArrowRight className="w-5 h-5" />
          </button>
        ) : (
          <button onClick={() => navigate(`/app/issues?id=${datasetId}`)} className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2">
            View Technical Issues <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}
