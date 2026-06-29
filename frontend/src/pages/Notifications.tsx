import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from '../lib/axios';
import { CheckCircle, AlertTriangle, Activity, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Notifications() {
  const token = localStorage.getItem('token') || '';

  const { data: datasets, isLoading } = useQuery({
    queryKey: ['notifications-page-datasets'],
    queryFn: async () => {
      const res = await axios.get('/api/v1/datasets/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.data;
    },
    refetchInterval: 10000 // Real-time polling
  });

  const timeAgo = (dateStr: string) => {
    const seconds = Math.floor((new Date().getTime() - new Date(dateStr).getTime()) / 1000);
    if (seconds < 60) return `${Math.max(1, seconds)} seconds ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days !== 1 ? 's' : ''} ago`;
  };

  const dynamicNotifications = (datasets || [])
    .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((dataset: any) => {
      let icon, title, description, color;
      if (dataset.status === 'completed') {
        icon = <CheckCircle className="w-5 h-5 text-emerald-500" />;
        title = `Dataset "${dataset.name}" processed successfully`;
        description = `The dataset profiling and quality checks have been completed with no critical errors.`;
        color = 'emerald';
      } else if (dataset.status === 'failed') {
        icon = <AlertTriangle className="w-5 h-5 text-red-500" />;
        title = `Anomaly detected in "${dataset.name}"`;
        description = `Critical data drift or quality issues were detected during the pipeline run. Immediate review required.`;
        color = 'red';
      } else {
        icon = <Activity className="w-5 h-5 text-blue-500" />;
        title = `Dataset "${dataset.name}" is processing`;
        description = `The dataset is currently being ingested and profiled by the processing engine.`;
        color = 'blue';
      }
      return { id: dataset.id, icon, title, description, time: timeAgo(dataset.created_at), color, originalDate: new Date(dataset.created_at).toLocaleString() };
    });

  return (
    <div className="max-w-5xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
          <Bell className="w-8 h-8 text-blue-500" /> Notifications & Activity
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          Real-time feed of all dataset processing events and quality alerts across your workspace.
        </p>
      </div>

      <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-slate-500">Loading activity...</div>
        ) : dynamicNotifications.length === 0 ? (
          <div className="p-16 text-center">
            <Bell className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-xl font-bold text-slate-900 dark:text-white mb-2">You're all caught up!</p>
            <p className="text-slate-500">There is no recent activity or alerts to display.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-white/5">
            {dynamicNotifications.map((notif: any) => (
              <div key={notif.id} className="p-6 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors flex gap-5 group">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 bg-${notif.color}-500/10`}>
                  {notif.icon}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{notif.title}</h3>
                    <span className="text-sm font-medium text-slate-500 bg-slate-100 dark:bg-white/5 px-3 py-1 rounded-full" title={notif.originalDate}>
                      {notif.time}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 mb-4">{notif.description}</p>
                  <Link 
                    to={`/app/profiling?id=${notif.id}`}
                    className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:text-blue-500 hover:underline flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    View Dataset Details &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
