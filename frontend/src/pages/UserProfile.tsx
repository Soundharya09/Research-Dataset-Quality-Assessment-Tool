import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { UserCog, Mail, Calendar, Shield, Activity, CheckCircle2, Loader2, Lock, Settings, Bell, Moon, Globe, Eye, EyeOff, Server, Archive, FileText, LayoutDashboard, Share2, AlertTriangle, UserCheck } from 'lucide-react';
import api from '../lib/axios';

export default function UserProfile() {
  const { user, updateUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [emailNotifications, setEmailNotifications] = useState(() => {
    return localStorage.getItem('emailNotifications') !== 'false';
  });

  const handleEmailToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.checked;
    setEmailNotifications(newVal);
    localStorage.setItem('emailNotifications', newVal.toString());
    setSaveMessage('Notification preferences updated.');
    setTimeout(() => setSaveMessage(''), 3000);
  };

  // Role-specific settings states
  const [auditLogging, setAuditLogging] = useState(() => localStorage.getItem('auditLogging') !== 'false');
  const [maintenanceMode, setMaintenanceMode] = useState(() => localStorage.getItem('maintenanceMode') === 'true');
  const [pipelineAlerts, setPipelineAlerts] = useState(() => localStorage.getItem('pipelineAlerts') !== 'false');
  const [autoArchive, setAutoArchive] = useState(() => localStorage.getItem('autoArchive') === 'true');
  const [weeklyReports, setWeeklyReports] = useState(() => localStorage.getItem('weeklyReports') !== 'false');
  const [defaultViewGrid, setDefaultViewGrid] = useState(() => localStorage.getItem('defaultViewGrid') !== 'false');
  const [myDigest, setMyDigest] = useState(() => localStorage.getItem('myDigest') !== 'false');
  const [autoPublish, setAutoPublish] = useState(() => localStorage.getItem('autoPublish') === 'true');

  const handleRoleSettingToggle = (settingName: string, currentValue: boolean, setter: React.Dispatch<React.SetStateAction<boolean>>) => {
    const newVal = !currentValue;
    setter(newVal);
    localStorage.setItem(settingName, newVal.toString());
    
    // Dispatch custom event for cross-component sync
    window.dispatchEvent(new Event(`${settingName}Changed`));
    
    setSaveMessage(`${settingName.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())} preference updated.`);
    setTimeout(() => setSaveMessage(''), 3000);
  };

  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    password: ''
  });

  const roleAccess = {
    'Administrator': [
      'Full system access and control',
      'Manage all users and roles',
      'System-wide settings and configurations',
      'Access all datasets and cross-team reports'
    ],
    'Data Engineer': [
      'Upload and manage datasets globally',
      'Configure profiling and data cleaning pipelines',
      'Access deep technical data quality metrics',
      'System API and integration access'
    ],
    'Data Analyst': [
      'View data drift analysis over time',
      'Access and download deep quality reports',
      'View detailed quality scores and issue tables',
      'Read access to shared datasets'
    ],
    'Researcher': [
      'Upload personal datasets',
      'View quality scores for owned datasets',
      'Download basic PDF summary reports',
      'Read-only access to own findings'
    ]
  };

  const currentRole = user?.role || 'Researcher';
  const accessList = roleAccess[currentRole as keyof typeof roleAccess] || roleAccess['Researcher'];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    setError('');
    setIsSubmitting(true);
    try {
      const payload: any = {
        full_name: formData.full_name,
        email: formData.email
      };
      if (formData.password) {
        payload.password = formData.password;
      }
      const res = await api.put('/api/v1/auth/me', payload);
      updateUser(res.data);
      setIsEditing(false);
      setFormData({ ...formData, password: '' });
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError('');
    setFormData({
      full_name: user?.full_name || '',
      email: user?.email || '',
      password: ''
    });
  };

  return (
    <div className="space-y-8 relative">
      <div className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-indigo-600/10 rounded-full blur-[150px] pointer-events-none -z-10" />

      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">My Profile</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Manage your account settings and view your role permissions.</p>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 animate-fade-in">
          <div className="font-bold text-sm">{error}</div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-3xl p-8 flex flex-col items-center text-center">
          <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 p-1 mb-6 shadow-lg shadow-blue-500/20">
            <div className="w-full h-full bg-slate-50 dark:bg-[#0B0F19] rounded-full flex items-center justify-center border-4 border-[#111827]">
              <span className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
                {user?.full_name ? user.full_name.charAt(0).toUpperCase() : (user?.email ? user.email.charAt(0).toUpperCase() : 'A')}
              </span>
            </div>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{user?.full_name || "User"}</h2>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-sm font-bold border border-blue-500/20 mb-6">
            <Shield className="w-4 h-4" /> {currentRole}
          </div>
          
          {!isEditing ? (
            <button 
              onClick={() => setIsEditing(true)}
              className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-300 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-semibold transition-all"
            >
              Edit Profile
            </button>
          ) : (
            <div className="w-full space-y-3">
              <button 
                onClick={handleSave}
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-all shadow-lg shadow-blue-500/20 flex justify-center items-center gap-2"
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Changes'}
              </button>
              <button 
                onClick={handleCancel}
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-300 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white font-semibold transition-all"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        <div className="md:col-span-2 space-y-6">
          <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-3xl p-8">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <UserCog className="w-5 h-5 text-indigo-400" /> Account Details
            </h3>
            
            <div className="space-y-6">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Full Name</label>
                {!isEditing ? (
                  <div className="bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/5 rounded-xl p-3.5 text-slate-900 dark:text-white font-medium">
                    {user?.full_name || "User"}
                  </div>
                ) : (
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    className="w-full bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/10 rounded-xl p-3.5 text-slate-900 dark:text-white font-medium focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                    placeholder="Enter full name"
                  />
                )}
              </div>
              
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Email Address</label>
                {!isEditing ? (
                  <div className="flex items-center bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/5 rounded-xl p-3.5">
                    <Mail className="w-5 h-5 text-slate-600 dark:text-slate-400 mr-3 shrink-0" />
                    <span className="text-slate-900 dark:text-white font-medium">{user?.email || "admin@example.com"}</span>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-slate-500" />
                    </div>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/10 rounded-xl py-3.5 pl-11 pr-3.5 text-slate-900 dark:text-white font-medium focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      placeholder="Enter email address"
                    />
                  </div>
                )}
              </div>

              {isEditing && (
                <div className="animate-fade-in">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">New Password <span className="text-slate-500 font-normal lowercase">(optional)</span></label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-slate-500" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/10 rounded-xl py-3.5 pl-11 pr-11 text-slate-900 dark:text-white font-medium focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      placeholder="Leave blank to keep current password"
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Account Status</label>
                <div className="flex items-center bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/5 rounded-xl p-3.5 mb-6">
                  <Activity className="w-5 h-5 text-emerald-400 mr-3 shrink-0" />
                  <span className="text-emerald-400 font-bold">Active</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Role Access & Permissions</label>
                <div className="bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/5 rounded-xl p-5 space-y-3">
                  {accessList.map((access, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-slate-700 dark:text-slate-300 font-medium">{access}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-3xl p-8 mt-8 relative overflow-hidden">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <Settings className="w-5 h-5 text-indigo-400" /> General Settings
            </h3>
            
            {saveMessage && (
              <div className="absolute top-8 right-8 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 animate-[pulse_0.5s_ease-in-out]">
                <CheckCircle2 className="w-4 h-4" />
                {saveMessage}
              </div>
            )}
            
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/5 rounded-xl p-4 hover:border-slate-200 dark:border-white/10 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 bg-blue-500/10 rounded-lg">
                    <Bell className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <h4 className="text-slate-900 dark:text-white font-bold">Email Notifications</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Receive alerts for new dataset uploads and pipeline anomalies.</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={emailNotifications} onChange={handleEmailToggle} />
                  <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/5 rounded-xl p-4 hover:border-slate-200 dark:border-white/10 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 bg-indigo-500/10 rounded-lg">
                    <Moon className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div>
                    <h4 className="text-slate-900 dark:text-slate-900 dark:text-white font-bold">Dark Mode Appearance</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-600 dark:text-slate-400">Use the deep space dark theme across the application.</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={theme === 'dark'} onChange={toggleTheme} />
                  <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/5 rounded-xl p-4 hover:border-slate-200 dark:border-white/10 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 bg-emerald-500/10 rounded-lg">
                    <Globe className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="text-slate-900 dark:text-white font-bold">Timezone Preference</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Set your local timezone for reporting and timestamps.</p>
                  </div>
                </div>
                <select className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-lg text-sm font-semibold focus:outline-none focus:border-emerald-500 transition-colors">
                  <option>UTC (Default)</option>
                  <option>America/New_York</option>
                  <option>Europe/London</option>
                  <option>Asia/Tokyo</option>
                </select>
              </div>
            </div>
          </div>

          {/* Role-Specific Settings */}
          <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-3xl p-8 mt-8 relative overflow-hidden">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-fuchsia-400" /> {currentRole} Settings
            </h3>
            
            {saveMessage && (
              <div className="absolute top-8 right-8 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 animate-[pulse_0.5s_ease-in-out]">
                <CheckCircle2 className="w-4 h-4" />
                {saveMessage}
              </div>
            )}
            
            <div className="space-y-6">
              {currentRole === 'Administrator' && (
                <>
                  <div className="flex items-center justify-between bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/5 rounded-xl p-4 hover:border-slate-200 dark:border-white/10 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 bg-fuchsia-500/10 rounded-lg">
                        <Server className="w-5 h-5 text-fuchsia-400" />
                      </div>
                      <div>
                        <h4 className="text-slate-900 dark:text-white font-bold">System Audit Logging</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Receive a daily digest of all critical system actions.</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={auditLogging} onChange={() => handleRoleSettingToggle('auditLogging', auditLogging, setAuditLogging)} />
                      <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-fuchsia-600"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/5 rounded-xl p-4 hover:border-slate-200 dark:border-white/10 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 bg-red-500/10 rounded-lg">
                        <AlertTriangle className="w-5 h-5 text-red-400" />
                      </div>
                      <div>
                        <h4 className="text-slate-900 dark:text-white font-bold">Global Maintenance Mode</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Show maintenance banner and restrict non-admin access.</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={maintenanceMode} onChange={() => handleRoleSettingToggle('maintenanceMode', maintenanceMode, setMaintenanceMode)} />
                      <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                    </label>
                  </div>
                </>
              )}

              {currentRole === 'Data Engineer' && (
                <>
                  <div className="flex items-center justify-between bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/5 rounded-xl p-4 hover:border-slate-200 dark:border-white/10 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 bg-orange-500/10 rounded-lg">
                        <Activity className="w-5 h-5 text-orange-400" />
                      </div>
                      <div>
                        <h4 className="text-slate-900 dark:text-white font-bold">Pipeline Failure Alerts</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Immediate SMS/webhook alerts on ETL anomalies.</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={pipelineAlerts} onChange={() => handleRoleSettingToggle('pipelineAlerts', pipelineAlerts, setPipelineAlerts)} />
                      <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/5 rounded-xl p-4 hover:border-slate-200 dark:border-white/10 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 bg-slate-500/10 rounded-lg">
                        <Archive className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                      </div>
                      <div>
                        <h4 className="text-slate-900 dark:text-white font-bold">Auto-Archive Old Datasets</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Automatically archive datasets older than 30 days.</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={autoArchive} onChange={() => handleRoleSettingToggle('autoArchive', autoArchive, setAutoArchive)} />
                      <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-slate-600"></div>
                    </label>
                  </div>
                </>
              )}

              {currentRole === 'Data Analyst' && (
                <>
                  <div className="flex items-center justify-between bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/5 rounded-xl p-4 hover:border-slate-200 dark:border-white/10 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 bg-blue-500/10 rounded-lg">
                        <FileText className="w-5 h-5 text-blue-400" />
                      </div>
                      <div>
                        <h4 className="text-slate-900 dark:text-white font-bold">Weekly Quality Reports</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Receive a weekly PDF summary of global dataset quality.</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={weeklyReports} onChange={() => handleRoleSettingToggle('weeklyReports', weeklyReports, setWeeklyReports)} />
                      <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/5 rounded-xl p-4 hover:border-slate-200 dark:border-white/10 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 bg-indigo-500/10 rounded-lg">
                        <LayoutDashboard className="w-5 h-5 text-indigo-400" />
                      </div>
                      <div>
                        <h4 className="text-slate-900 dark:text-white font-bold">Default to Grid View</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Show datasets as visual cards instead of a list.</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={defaultViewGrid} onChange={() => handleRoleSettingToggle('defaultViewGrid', defaultViewGrid, setDefaultViewGrid)} />
                      <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                </>
              )}

              {currentRole === 'Researcher' && (
                <>
                  <div className="flex items-center justify-between bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/5 rounded-xl p-4 hover:border-slate-200 dark:border-white/10 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 bg-purple-500/10 rounded-lg">
                        <Mail className="w-5 h-5 text-purple-400" />
                      </div>
                      <div>
                        <h4 className="text-slate-900 dark:text-white font-bold">My Dataset Digest</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Receive a weekly summary of your own datasets.</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={myDigest} onChange={() => handleRoleSettingToggle('myDigest', myDigest, setMyDigest)} />
                      <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                    </label>
                  </div>
                  <div className="flex items-center justify-between bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-white/5 rounded-xl p-4 hover:border-slate-200 dark:border-white/10 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 bg-emerald-500/10 rounded-lg">
                        <Share2 className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div>
                        <h4 className="text-slate-900 dark:text-white font-bold">Auto-Publish Reports</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Automatically share generated PDF reports with your team.</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={autoPublish} onChange={() => handleRoleSettingToggle('autoPublish', autoPublish, setAutoPublish)} />
                      <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                    </label>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
