import { Outlet, Link, useLocation } from 'react-router-dom';
import React, { useState, useRef, useEffect } from 'react';
import { LayoutDashboard, Upload, FileText, AlertTriangle, CheckCircle, BarChart2, Lightbulb, Download, Activity, Bell, UserCog, Server, FileSearch, Database } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import clsx from 'clsx';
import { useQuery } from '@tanstack/react-query';
import axios from '../lib/axios';

import { useAuth } from '../contexts/AuthContext';
import { LogOut } from 'lucide-react';

export default function DashboardLayout() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(() => localStorage.getItem('maintenanceMode') === 'true');
  const [lastReadTime, setLastReadTime] = useState(() => parseInt(localStorage.getItem('lastReadTime') || '0', 10));
  const notifRef = useRef<HTMLDivElement>(null);
  const token = localStorage.getItem('token') || '';

  // Fetch real-time dataset activity for notifications
  const { data: datasets } = useQuery({
    queryKey: ['notifications-datasets'],
    queryFn: async () => {
      const res = await axios.get('/api/v1/datasets/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.data;
    },
    refetchInterval: 10000 // Refetch every 10 seconds for "real-time" feel
  });

  // Helper to format time ago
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

  // Generate dynamic notifications from datasets
  const dynamicNotifications = (datasets || [])
    .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5) // Show top 5 recent
    .map((dataset: any) => {
      let icon, title, color;
      if (dataset.status === 'completed') {
        icon = <CheckCircle className="w-4 h-4 text-emerald-500" />;
        title = `Dataset ${dataset.name} processed`;
        color = 'emerald';
      } else if (dataset.status === 'failed') {
        icon = <AlertTriangle className="w-4 h-4 text-red-500" />;
        title = `Anomaly detected in ${dataset.name}`;
        color = 'red';
      } else {
        icon = <Activity className="w-4 h-4 text-blue-500" />;
        title = `Dataset ${dataset.name} is processing`;
        color = 'blue';
      }
      return { 
        id: dataset.id, 
        icon, 
        title, 
        time: timeAgo(dataset.created_at), 
        color,
        createdAtTime: new Date(dataset.created_at).getTime() 
      };
    });

  const unreadCount = dynamicNotifications.filter((n: any) => n.createdAtTime > lastReadTime).length;

  const handleMarkAllRead = () => {
    const now = Date.now();
    setLastReadTime(now);
    localStorage.setItem('lastReadTime', now.toString());
  };

  // Re-check maintenance mode when layout mounts or updates
  useEffect(() => {
    const handleStorageChange = () => {
      setIsMaintenanceMode(localStorage.getItem('maintenanceMode') === 'true');
    };
    window.addEventListener('storage', handleStorageChange);
    // Custom event for same-window updates
    window.addEventListener('maintenanceModeChanged', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('maintenanceModeChanged', handleStorageChange);
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const allNavItems = [
    { name: 'Overview', path: '/app', icon: LayoutDashboard, roles: ['Administrator', 'Data Engineer', 'Data Analyst', 'Researcher'] },
    { name: 'Upload Dataset', path: '/app/upload', icon: Upload, roles: ['Administrator', 'Data Engineer', 'Researcher'] },
    { name: 'Profiling', path: '/app/profiling', icon: BarChart2, roles: ['Administrator', 'Data Engineer', 'Data Analyst', 'Researcher'] },
    { name: 'Quality Score', path: '/app/quality', icon: CheckCircle, roles: ['Administrator', 'Researcher'] },
    { name: 'Issues', path: '/app/issues', icon: AlertTriangle, roles: ['Administrator', 'Data Analyst'] },
    { name: 'Drift Analysis', path: '/app/drift', icon: FileText, roles: ['Administrator', 'Data Analyst'] },
    { name: 'Recommendations', path: '/app/recommendations', icon: Lightbulb, roles: ['Administrator'] },
    { name: 'Reports', path: '/app/reports', icon: Download, roles: ['Administrator', 'Data Engineer', 'Data Analyst', 'Researcher'] },
    { name: 'My Profile', path: '/app/profile', icon: UserCog, roles: ['Administrator', 'Data Engineer', 'Data Analyst', 'Researcher'] },
  ];

  const adminNavItems = [
    { name: 'System Admin', path: '/app/admin', icon: Activity },
    { name: 'User Management', path: '/app/admin/users', icon: LayoutDashboard },
  ];

  const userRole = user?.role || 'Researcher';

  const navItems = [
    ...allNavItems.filter(item => item.roles.includes(userRole)).map(item => {
      if (item.name === 'Reports' && userRole === 'Data Engineer') {
        return { ...item, name: 'System API Logs', icon: Server };
      }
      return item;
    }),
    ...(userRole === 'Administrator' ? adminNavItems : [])
  ];

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-[#0B0F19] text-slate-700 dark:text-slate-300 font-sans overflow-hidden relative">
      {/* Dynamic Background */}
      <div className="absolute top-0 inset-x-0 h-full w-full bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10 pointer-events-none z-0" />
      <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none z-0 animate-pulse" style={{ animationDuration: '6s' }} />

      {/* Sidebar */}
      <aside className="w-72 bg-white dark:bg-[#111827]/80 backdrop-blur-xl border-r border-slate-200 dark:border-white/5 flex flex-col shadow-lg dark:shadow-2xl z-20">
        <div className="h-16 flex items-center px-8 border-b border-slate-200 dark:border-white/5 shrink-0">
          <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
             <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
               <Activity className="w-5 h-5 text-slate-900 dark:text-white" />
             </div>
             <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Dataset<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">IQ</span></h1>
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          <div className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Menu</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={clsx(
                  'group flex items-center px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 relative overflow-hidden',
                  isActive 
                    ? 'bg-blue-600/10 text-blue-400 shadow-[inset_0_0_20px_rgba(37,99,235,0.1)] border border-blue-500/20' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10 hover:text-slate-900 dark:text-white border border-transparent'
                )}
              >
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-400 to-indigo-500 rounded-r-full shadow-[0_0_10px_rgba(96,165,250,0.8)]" />
                )}
                <Icon className={clsx('w-5 h-5 mr-3 transition-transform duration-200 group-hover:scale-110', isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-blue-400')} />
                {item.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-200 dark:border-white/5 shrink-0">
           <div className="bg-slate-100 dark:bg-white/5 hover:bg-slate-300 dark:hover:bg-white/10 transition-colors rounded-xl p-3 flex flex-col gap-3 border border-slate-200 dark:border-white/10 shadow-lg">
              <Link to="/app/profile" className="flex items-center gap-3 hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10 rounded-lg p-1 transition-colors">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-slate-900 dark:text-white font-bold text-lg shadow-inner shrink-0">
                  {user?.full_name ? user.full_name.charAt(0).toUpperCase() : (user?.email ? user.email.charAt(0).toUpperCase() : 'U')}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user?.full_name || user?.email}</p>
                  <p className="text-xs text-blue-400 font-bold truncate">{user?.role || 'User'}</p>
                </div>
              </Link>
              <button onClick={logout} className="w-full flex justify-center items-center gap-2 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 bg-transparent border border-slate-200 dark:border-white/10 rounded-lg hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30 transition-all">
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        
        {isMaintenanceMode && (
          <div className="bg-red-500/10 border-b border-red-500/20 px-8 py-2 flex items-center justify-center gap-3">
            <AlertTriangle className="w-4 h-4 text-red-500 animate-pulse" />
            <p className="text-sm font-bold text-red-600 dark:text-red-400">
              System is currently in Global Maintenance Mode. Some features may be restricted.
            </p>
          </div>
        )}

        <header className="h-16 bg-slate-50/80 dark:bg-[#0B0F19]/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/5 flex items-center px-8 justify-between sticky top-0 z-10">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {navItems.find(i => i.path === location.pathname)?.name || 'Dashboard'}
            </h2>
            <p className="text-sm text-slate-500 font-medium mt-0.5">Manage your dataset quality and insights</p>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="relative" ref={notifRef}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors focus:outline-none"
              >
                 <Bell className="w-6 h-6" />
                 {unreadCount > 0 && (
                   <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#111827]"></span>
                 )}
              </button>
              
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 shadow-xl dark:shadow-2xl rounded-2xl py-2 z-50 animate-fade-in origin-top-right">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-white/5 flex justify-between items-center">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Activity</h3>
                    {unreadCount > 0 && (
                      <span 
                        onClick={handleMarkAllRead}
                        className="text-xs font-semibold text-blue-600 dark:text-blue-400 cursor-pointer hover:underline"
                      >
                        Mark all read
                      </span>
                    )}
                  </div>
                  <div className="max-h-[300px] overflow-y-auto">
                    {dynamicNotifications.length > 0 ? (
                      dynamicNotifications.map((notif: any) => (
                        <div key={notif.id} className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-white/5 border-b border-slate-50 dark:border-white/5 cursor-pointer transition-colors">
                          <div className="flex gap-3">
                            <div className="mt-0.5">{notif.icon}</div>
                            <div>
                              <p className="text-sm text-slate-800 dark:text-slate-200 font-medium">{notif.title}</p>
                              <p className="text-xs text-slate-500 mt-0.5">{notif.time}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-6 text-center">
                        <Bell className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                        <p className="text-sm text-slate-500">No recent activity.</p>
                      </div>
                    )}
                  </div>
                  {dynamicNotifications.length > 0 && (
                    <div className="px-4 py-2 border-t border-slate-100 dark:border-white/5 text-center">
                      <Link 
                        to="/app/notifications" 
                        onClick={() => setShowNotifications(false)}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer block w-full"
                      >
                        View all activity
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
            <Link to="/app/upload" className="hidden sm:flex bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-500 hover:shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all duration-300 hover:-translate-y-0.5 items-center gap-2 border border-transparent">
              <Upload className="w-4 h-4" />
              New Upload
            </Link>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-8 relative scrollbar-hide">
           {/* Subtle background glow for content area */}
           <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[150px] pointer-events-none -z-10" />
           <div className="max-w-7xl mx-auto w-full h-full relative z-0">
             <Outlet />
           </div>
        </div>
      </main>
    </div>
  );
}
