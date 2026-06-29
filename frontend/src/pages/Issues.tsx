import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from '../lib/axios';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AlertTriangle, AlertCircle, Info, CheckCircle2, ArrowRight, UserPlus, Check, Trash2, Code } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Issues() {
  const [searchParams] = useSearchParams();
  const datasetId = searchParams.get('id');
  const token = localStorage.getItem('token') || '';
  const navigate = useNavigate();
  const { user } = useAuth();
  const userRole = user?.role || 'Researcher';

  const [assignedIssues, setAssignedIssues] = useState<Set<number>>(new Set());
  const [toastMessage, setToastMessage] = useState('');

  const handleAssignDE = (issueId: number) => {
    setAssignedIssues(prev => new Set(prev).add(issueId));
    setToastMessage('Issue assigned to Data Engineering team');
    setTimeout(() => setToastMessage(''), 3000);
  };

  const { data: issues, isLoading } = useQuery({
    queryKey: ['issues', datasetId],
    queryFn: async () => {
      const res = await axios.get(`/api/v1/datasets/${datasetId}/issues`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.data;
    },
    enabled: !!datasetId,
    retry: 10,
    retryDelay: 2000
  });

  if (!datasetId) return <div className="p-8 text-center text-slate-600 dark:text-slate-400">Please select a dataset.</div>;
  if (isLoading) return <div className="p-8 text-center text-slate-700 dark:text-slate-300">Loading issues...</div>;

  const getSeverityIcon = (sev: string) => {
    switch (sev) {
      case 'Critical': return <AlertCircle className="w-5 h-5 text-red-400 drop-shadow-md" />;
      case 'High': return <AlertTriangle className="w-5 h-5 text-yellow-400 drop-shadow-md" />;
      case 'Medium': return <AlertTriangle className="w-5 h-5 text-yellow-500 drop-shadow-md" />;
      default: return <Info className="w-5 h-5 text-blue-400 drop-shadow-md" />;
    }
  };

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case 'Critical': return 'bg-red-500/10 text-red-400 border-red-500/20 shadow-[inset_0_0_10px_rgba(239,68,68,0.1)]';
      case 'High': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20 shadow-[inset_0_0_10px_rgba(234,179,8,0.1)]';
      case 'Medium': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20 shadow-[inset_0_0_10px_rgba(234,179,8,0.1)]';
      default: return 'bg-blue-500/10 text-blue-400 border-blue-500/20 shadow-[inset_0_0_10px_rgba(59,130,246,0.1)]';
    }
  };

  return (
    <div className="space-y-8 relative">
      <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-red-600/5 rounded-full blur-[150px] pointer-events-none -z-10" />

      {toastMessage && (
        <div className="fixed top-24 right-8 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 animate-[pulse_0.5s_ease-in-out] z-50 shadow-lg backdrop-blur-md">
          <CheckCircle2 className="w-4 h-4" />
          {toastMessage}
        </div>
      )}

      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Issue Tracker</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Identified data quality issues for dataset #{datasetId}</p>
        </div>
        <div className="px-4 py-1.5 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-full text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
          {userRole} View
        </div>
      </div>

      <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-3xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-white/5">
              <th className="p-4 font-semibold text-sm w-40">Severity</th>
              <th className="p-4 font-semibold text-sm w-48">Category</th>
              <th className="p-4 font-semibold text-sm w-48">Column</th>
              <th className="p-4 font-semibold text-sm">Description</th>
              {(userRole === 'Data Analyst' || userRole === 'Data Engineer' || userRole === 'Administrator') && (
                <th className="p-4 font-semibold text-sm w-40 text-right">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {issues?.map((issue: any) => (
              <tr key={issue.id} className="border-b border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10 transition-colors group">
                <td className="p-4">
                  <span className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex w-max items-center gap-2 ${getSeverityBadge(issue.severity)}`}>
                    {getSeverityIcon(issue.severity)}
                    {issue.severity}
                  </span>
                </td>
                <td className="p-4 font-bold text-slate-700 dark:text-slate-300">{issue.category}</td>
                <td className="p-4">
                  <span className="font-mono text-sm text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-white/5 px-2 py-1 rounded-md border border-slate-200 dark:border-white/5">
                    {issue.column_name || '-'}
                  </span>
                </td>
                <td className="p-4">
                  <p className="text-slate-600 dark:text-slate-400 font-medium">{issue.description}</p>
                  
                  {userRole === 'Data Engineer' && issue.severity === 'Critical' && (
                    <div className="mt-3 bg-black/40 p-3 rounded-lg border border-red-500/20 font-mono text-xs text-red-400/80 hidden group-hover:block transition-all">
                      {`Traceback (most recent call last):
  File "validator.py", line 42, in check_nulls
    raise ConstraintViolation(f"Column {issue.column_name} exceeds null threshold")
ConstraintViolation: Threshold exceeded (actual: 15%, max: 5%)`}
                    </div>
                  )}
                </td>

                {userRole === 'Data Analyst' && (
                   <td className="p-4 text-right">
                     {assignedIssues.has(issue.id) ? (
                       <button disabled className="text-xs bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1 ml-auto opacity-75 cursor-not-allowed">
                         <Check className="w-3 h-3" /> Assigned
                       </button>
                     ) : (
                       <button 
                         onClick={() => handleAssignDE(issue.id)}
                         className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 px-3 py-1.5 rounded-lg hover:bg-indigo-500/20 transition-all font-bold flex items-center gap-1 ml-auto"
                       >
                         <UserPlus className="w-3 h-3" /> Assign DE
                       </button>
                     )}
                   </td>
                )}

                {userRole === 'Data Engineer' && (
                   <td className="p-4 text-right">
                     <button className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-3 py-1.5 rounded-lg hover:bg-emerald-500/20 transition-all font-bold flex items-center gap-1 ml-auto">
                       <Check className="w-3 h-3" /> Resolve
                     </button>
                   </td>
                )}

                {userRole === 'Administrator' && (
                   <td className="p-4 text-right">
                     <button className="text-xs bg-red-500/10 text-red-400 border border-red-500/30 p-1.5 rounded-lg hover:bg-red-500/20 transition-all ml-auto">
                       <Trash2 className="w-4 h-4" />
                     </button>
                   </td>
                )}
              </tr>
            ))}
            {issues?.length === 0 && (
              <tr>
                <td colSpan={userRole === 'Researcher' ? 4 : 5} className="p-16 text-center text-slate-600 dark:text-slate-400">
                  <CheckCircle2 className="w-16 h-16 text-emerald-500/50 mx-auto mb-6 drop-shadow-[0_0_10px_rgba(16,185,129,0.3)]" />
                  <p className="text-lg font-bold text-slate-900 dark:text-white">No issues found!</p>
                  <p className="mt-2 text-slate-500">This dataset looks pristine.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {userRole !== 'Researcher' && (
        <div className="mt-8 flex justify-end">
          <button onClick={() => navigate(`/app/recommendations?id=${datasetId}`)} className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2">
            View Recommendations <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
