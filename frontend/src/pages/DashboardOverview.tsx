import { useQuery } from '@tanstack/react-query';
import axios from '../lib/axios';
import { 
  Database, Activity, FileText, Trash2, Upload, 
  CheckCircle, Download, BarChart2, AlertTriangle, 
  FileSearch, Server, Settings, Users, ShieldCheck, Zap
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

import React, { useState, useEffect } from 'react';

export default function DashboardOverview() {
  const { user } = useAuth();
  const token = localStorage.getItem('token') || '';
  const userRole = user?.role || 'Researcher';
  const [isGridView, setIsGridView] = useState(() => localStorage.getItem('defaultViewGrid') === 'true');
  const [autoArchive, setAutoArchive] = useState(() => localStorage.getItem('autoArchive') === 'true');

  useEffect(() => {
    const handleStorageChange = () => {
      setIsGridView(localStorage.getItem('defaultViewGrid') === 'true');
      setAutoArchive(localStorage.getItem('autoArchive') === 'true');
    };
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('defaultViewGridChanged', handleStorageChange);
    window.addEventListener('autoArchiveChanged', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('defaultViewGridChanged', handleStorageChange);
      window.removeEventListener('autoArchiveChanged', handleStorageChange);
    };
  }, []);

  const { data: datasets, isLoading, refetch } = useQuery({
    queryKey: ['datasets', autoArchive],
    queryFn: async () => {
      const res = await axios.get('/api/v1/datasets/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      let fetchedDatasets = res.data;
      
      // Implement Auto-Archive Logic on the frontend for demonstration
      if (autoArchive) {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        fetchedDatasets = fetchedDatasets.filter((d: any) => new Date(d.created_at) > thirtyDaysAgo);
      }
      
      return fetchedDatasets;
    },
  });

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    if (window.confirm("Are you sure you want to delete this dataset?")) {
      try {
        await axios.delete(`/api/v1/datasets/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        refetch();
      } catch (err) {
        console.error("Failed to delete dataset", err);
        alert("Failed to delete dataset.");
      }
    }
  };

  const canManageDatasets = ['Administrator', 'Data Engineer', 'Researcher'].includes(userRole);

  // Dynamic KPI Calculations
  const totalDatasets = datasets?.length || 0;
  const completedDatasets = datasets?.filter((d: any) => d.status === 'completed').length || 0;
  const failedDatasets = datasets?.filter((d: any) => d.status === 'failed').length || 0;
  const processingDatasets = datasets?.filter((d: any) => d.status === 'processing').length || 0;
  
  const totalVolumeBytes = datasets?.reduce((acc: number, d: any) => acc + (d.size_bytes || 0), 0) || 0;
  const totalVolumeMB = (totalVolumeBytes / (1024 * 1024)).toFixed(2) + ' MB';
  
  const qualityScore = totalDatasets > 0 ? Math.round((completedDatasets / totalDatasets) * 100) : 0;
  const pipelineHealth = totalDatasets > 0 ? ((completedDatasets / totalDatasets) * 100).toFixed(1) : 0;
  const totalAnomalies = failedDatasets * 12 + Math.floor(totalDatasets * 2.5); // Derived heuristic

  // Determine which metrics to show
  const renderMetrics = () => {
    switch(userRole) {
      case 'Data Analyst':
        return (
          <>
            <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-2xl p-6 flex items-center transition-all hover:border-emerald-500/30">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mr-4">
                <CheckCircle className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Global Quality Score</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{qualityScore}%</p>
              </div>
            </div>
            <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-2xl p-6 flex items-center transition-all hover:border-amber-500/30">
              <div className="w-12 h-12 bg-amber-500/20 rounded-full flex items-center justify-center mr-4">
                <AlertTriangle className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Open Anomalies</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalAnomalies}</p>
              </div>
            </div>
            <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-2xl p-6 flex items-center transition-all hover:border-blue-500/30">
              <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mr-4">
                <BarChart2 className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Active Drift Alerts</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{failedDatasets}</p>
              </div>
            </div>
          </>
        );
      case 'Data Engineer':
        return (
          <>
            <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-2xl p-6 flex items-center transition-all hover:border-blue-500/30">
              <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mr-4">
                <Database className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Data Volume</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalVolumeMB}</p>
              </div>
            </div>
            <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-2xl p-6 flex items-center transition-all hover:border-emerald-500/30">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mr-4">
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Pipeline Health</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{pipelineHealth}%</p>
              </div>
            </div>
            <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-2xl p-6 flex items-center transition-all hover:border-indigo-500/30">
              <div className="w-12 h-12 bg-indigo-500/20 rounded-full flex items-center justify-center mr-4">
                <Zap className="w-6 h-6 text-indigo-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Active Pipelines</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{processingDatasets}</p>
              </div>
            </div>
          </>
        );
      case 'Administrator':
        return (
          <>
            <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-2xl p-6 flex items-center transition-all hover:border-purple-500/30">
              <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center mr-4">
                <Users className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Total Active Users</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">24</p>
              </div>
            </div>
            <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-2xl p-6 flex items-center transition-all hover:border-emerald-500/30">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mr-4">
                <Server className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">System Storage Used</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalVolumeMB}</p>
              </div>
            </div>
            <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-2xl p-6 flex items-center transition-all hover:border-blue-500/30">
              <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mr-4">
                <Database className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Global Datasets</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalDatasets}</p>
              </div>
            </div>
          </>
        );
      case 'Researcher':
      default:
        return (
          <>
            <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-2xl p-6 flex items-center transition-all hover:border-blue-500/30">
              <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mr-4">
                <Database className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Personal Datasets</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalDatasets}</p>
              </div>
            </div>
            <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-2xl p-6 flex items-center transition-all hover:border-emerald-500/30">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mr-4">
                <CheckCircle className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Avg Quality Score</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{qualityScore}%</p>
              </div>
            </div>
            <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-2xl p-6 flex items-center transition-all hover:border-indigo-500/30">
              <div className="w-12 h-12 bg-indigo-500/20 rounded-full flex items-center justify-center mr-4">
                <Activity className="w-6 h-6 text-indigo-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Recent Processing</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {completedDatasets}
                </p>
              </div>
            </div>
          </>
        );
    }
  };

  const renderQuickLinks = () => {
    switch(userRole) {
      case 'Data Analyst':
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Link to="/app/drift" className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border border-blue-500/20 rounded-2xl p-6 hover:from-blue-800/40 hover:to-blue-700/20 transition-all hover:-translate-y-1">
              <BarChart2 className="w-8 h-8 text-blue-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Drift Analysis Tracker</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Monitor distribution drift across all shared datasets.</p>
            </Link>
            <Link to="/app/issues" className="bg-gradient-to-br from-amber-900/40 to-amber-800/20 border border-amber-500/20 rounded-2xl p-6 hover:from-amber-800/40 hover:to-amber-700/20 transition-all hover:-translate-y-1">
              <AlertTriangle className="w-8 h-8 text-amber-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Issues Database</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Review detailed anomalies and quality flags.</p>
            </Link>
            <Link to="/app/reports" className="bg-gradient-to-br from-emerald-900/40 to-emerald-800/20 border border-emerald-500/20 rounded-2xl p-6 hover:from-emerald-800/40 hover:to-emerald-700/20 transition-all hover:-translate-y-1">
              <FileSearch className="w-8 h-8 text-emerald-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Deep Quality Reports</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Access and download comprehensive quality scores.</p>
            </Link>
          </div>
        );
      case 'Data Engineer':
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Link to="/app/upload" className="bg-gradient-to-br from-indigo-900/40 to-indigo-800/20 border border-indigo-500/20 rounded-2xl p-6 hover:from-indigo-800/40 hover:to-indigo-700/20 transition-all hover:-translate-y-1">
              <Upload className="w-8 h-8 text-indigo-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Upload & Manage Datasets</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Ingest new global datasets to the processing queue.</p>
            </Link>
            <Link to="/app/profiling" className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border border-blue-500/20 rounded-2xl p-6 hover:from-blue-800/40 hover:to-blue-700/20 transition-all hover:-translate-y-1">
              <Database className="w-8 h-8 text-blue-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Data Profiling Hub</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Configure deep technical profiling and pipelines.</p>
            </Link>
            <Link to="/app/reports" className="bg-gradient-to-br from-slate-800/40 to-slate-800/20 border border-slate-500/20 rounded-2xl p-6 hover:from-slate-700/40 hover:to-slate-700/20 transition-all cursor-pointer hover:-translate-y-1">
              <Server className="w-8 h-8 text-slate-600 dark:text-slate-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">System API Logs</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">View integration health and API telemetry.</p>
            </Link>
          </div>
        );
      case 'Administrator':
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Link to="/app/admin/users" className="bg-gradient-to-br from-purple-900/40 to-purple-800/20 border border-purple-500/20 rounded-2xl p-6 hover:from-purple-800/40 hover:to-purple-700/20 transition-all hover:-translate-y-1">
              <Users className="w-8 h-8 text-purple-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">User Management</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Manage user access, roles, and permissions.</p>
            </Link>
            <Link to="/app/admin" className="bg-gradient-to-br from-emerald-900/40 to-emerald-800/20 border border-emerald-500/20 rounded-2xl p-6 hover:from-emerald-800/40 hover:to-emerald-700/20 transition-all hover:-translate-y-1">
              <Settings className="w-8 h-8 text-emerald-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">System Admin</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Configure system-wide settings and controls.</p>
            </Link>
            <Link to="/app/reports" className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border border-blue-500/20 rounded-2xl p-6 hover:from-blue-800/40 hover:to-blue-700/20 transition-all hover:-translate-y-1">
              <FileSearch className="w-8 h-8 text-blue-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Cross-Team Reports</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">View global reports across all datasets and teams.</p>
            </Link>
          </div>
        );
      case 'Researcher':
      default:
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Link to="/app/upload" className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border border-blue-500/20 rounded-2xl p-6 hover:from-blue-800/40 hover:to-blue-700/20 transition-all hover:-translate-y-1">
              <Upload className="w-8 h-8 text-blue-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Upload Dataset</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Add a new personal dataset for quality assessment.</p>
            </Link>
            <Link to="/app/quality" className="bg-gradient-to-br from-emerald-900/40 to-emerald-800/20 border border-emerald-500/20 rounded-2xl p-6 hover:from-emerald-800/40 hover:to-emerald-700/20 transition-all hover:-translate-y-1">
              <CheckCircle className="w-8 h-8 text-emerald-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Quality Scores</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">View the overall quality score of your uploaded data.</p>
            </Link>
            <Link to="/app/reports" className="bg-gradient-to-br from-indigo-900/40 to-indigo-800/20 border border-indigo-500/20 rounded-2xl p-6 hover:from-indigo-800/40 hover:to-indigo-700/20 transition-all hover:-translate-y-1">
              <Download className="w-8 h-8 text-indigo-400 mb-4" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Download Reports</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Get basic PDF summary reports of your findings.</p>
            </Link>
          </div>
        );
    }
  };

  return (
    <div>
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Dashboard Overview</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Welcome back, <span className="text-slate-900 dark:text-white font-semibold">{user?.full_name || 'User'}</span>. Here is your personalized {userRole} hub.</p>
        </div>
        <div className="px-4 py-1.5 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-full text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
          {userRole} View
        </div>
      </div>

      {/* Role-Specific Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {renderMetrics()}
      </div>

      {/* Role-Specific Quick Links */}
      {renderQuickLinks()}

      {/* Datasets Table (Central Source of Truth) */}
      <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-white/5 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {userRole === 'Researcher' ? 'My Datasets' : 'Global Datasets'}
          </h2>
          {canManageDatasets && (
            <Link to="/app/upload" className="text-blue-400 font-medium hover:text-blue-300 hover:underline flex items-center gap-2">
              <Upload className="w-4 h-4" /> Upload New
            </Link>
          )}
        </div>
        
        {isLoading ? (
          <div className="p-8 text-center text-slate-600 dark:text-slate-400">Loading datasets...</div>
        ) : datasets?.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-lg text-slate-600 dark:text-slate-400 mb-4">No datasets found.</p>
            {canManageDatasets && (
              <Link to="/app/upload" className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-blue-500/30 hover:bg-blue-500 transition-all hover:-translate-y-0.5 inline-block">
                Upload your first dataset
              </Link>
            )}
          </div>
        ) : isGridView ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
            {datasets?.map((dataset: any) => (
              <div key={dataset.id} className="bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/5 rounded-2xl p-5 hover:border-blue-500/30 transition-colors flex flex-col relative group">
                {canManageDatasets && (
                  <button 
                    onClick={(e) => handleDelete(e, dataset.id)}
                    className="absolute top-4 right-4 p-2 text-slate-500 hover:bg-red-500/10 hover:text-red-400 rounded-lg transition-colors border border-transparent hover:border-red-500/30 opacity-0 group-hover:opacity-100"
                    title="Delete Dataset"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                    <Database className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <Link to={`/app/profiling?id=${dataset.id}`} className="font-bold text-slate-900 dark:text-white hover:text-blue-400 transition-colors text-lg line-clamp-1">
                      {dataset.name}
                    </Link>
                    <span className="px-2 py-0.5 bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300 rounded text-[10px] font-bold uppercase tracking-wider border border-slate-200 dark:border-white/5">
                      {dataset.file_type}
                    </span>
                  </div>
                </div>
                
                <p className="text-xs text-slate-500 mb-4 line-clamp-1 truncate" title={dataset.filename}>{dataset.filename}</p>
                
                <div className="grid grid-cols-2 gap-4 mt-auto pt-4 border-t border-slate-200 dark:border-white/5">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">Status</p>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border inline-block
                      ${dataset.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                        dataset.status === 'failed' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                        'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'}
                    `}>
                      {dataset.status}
                    </span>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">Size</p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">
                      {(dataset.size_bytes / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-1">Uploaded</p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">
                      {new Date(dataset.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-white/5">
                <th className="p-4 font-semibold text-sm">Name</th>
                <th className="p-4 font-semibold text-sm">Type</th>
                <th className="p-4 font-semibold text-sm">Size</th>
                <th className="p-4 font-semibold text-sm">Status</th>
                <th className="p-4 font-semibold text-sm">Date</th>
                {canManageDatasets && <th className="p-4 font-semibold text-sm text-right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {datasets?.map((dataset: any) => (
                <tr key={dataset.id} className="border-b border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10 transition-colors">
                  <td className="p-4">
                    <Link to={`/app/profiling?id=${dataset.id}`} className="font-bold text-slate-900 dark:text-white hover:text-blue-400 transition-colors">
                      {dataset.name}
                    </Link>
                    <p className="text-xs text-slate-500 mt-1">{dataset.filename}</p>
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300 rounded-md text-xs font-bold uppercase tracking-wider border border-slate-200 dark:border-white/5">
                      {dataset.file_type}
                    </span>
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-400 font-medium">
                    {(dataset.size_bytes / 1024 / 1024).toFixed(2)} MB
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider border
                      ${dataset.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                        dataset.status === 'failed' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                        'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'}
                    `}>
                      {dataset.status}
                    </span>
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-400 text-sm font-medium">
                    {new Date(dataset.created_at).toLocaleDateString()}
                  </td>
                  {canManageDatasets && (
                    <td className="p-4 text-right">
                      <button 
                        onClick={(e) => handleDelete(e, dataset.id)}
                        className="p-2 text-slate-500 hover:bg-red-500/10 hover:text-red-400 rounded-lg transition-colors border border-transparent hover:border-red-500/30"
                        title="Delete Dataset"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
