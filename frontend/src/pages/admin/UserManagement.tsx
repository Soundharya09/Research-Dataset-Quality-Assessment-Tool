import { useState, useEffect } from 'react';
import axios from '../../lib/axios';
import { UserCog, Shield, Activity, ShieldCheck, User } from 'lucide-react';
import clsx from 'clsx';

interface UserData {
  id: number;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
}

export default function UserManagement() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/api/v1/admin/users');
      setUsers(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId: number, newRole: string) => {
    try {
      await axios.put(`/api/v1/admin/users/${userId}/role`, { role: newRole });
      fetchUsers(); // Refresh the list
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to update role');
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-600 dark:text-slate-400 font-bold">Loading users...</div>;
  if (error) return <div className="p-8 text-center text-red-400 font-bold bg-red-500/10 rounded-2xl border border-red-500/20">{error}</div>;

  const roles = ["Researcher", "Data Analyst", "Data Engineer", "Administrator"];

  return (
    <div className="space-y-8 animate-fade-in relative">
      <div className="absolute top-1/2 left-1/4 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[150px] pointer-events-none -z-10" />

      <div>
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">User Management</h2>
        <p className="text-slate-600 dark:text-slate-400 mt-1 font-medium">Manage platform access, roles, and permissions</p>
      </div>

      <div className="bg-white dark:bg-[#111827]/80 backdrop-blur-xl border border-slate-200 dark:border-white/5 shadow-lg dark:shadow-2xl rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-white/5 border-b border-slate-200 dark:border-white/5 text-slate-700 dark:text-slate-300 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 font-bold shadow-sm">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{user.full_name || 'Anonymous User'}</div>
                        <div className="text-sm font-medium text-slate-600 dark:text-slate-400">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {user.role === 'Administrator' ? <ShieldCheck className="w-5 h-5 text-blue-400 drop-shadow-md" /> : <UserCog className="w-5 h-5 text-slate-500" />}
                      <span className={clsx("font-bold text-sm", user.role === 'Administrator' ? 'text-blue-400 drop-shadow-sm' : 'text-slate-700 dark:text-slate-300')}>
                        {user.role}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={clsx(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border",
                      user.is_active ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[inset_0_0_10px_rgba(16,185,129,0.1)]" : "bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-white/10"
                    )}>
                      <Activity className="w-3.5 h-3.5" />
                      {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <select
                      className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 font-bold outline-none transition-all"
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                    >
                      {roles.map(r => (
                        <option key={r} value={r} className="bg-white dark:bg-[#111827]">{r}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-600 dark:text-slate-400 font-bold">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
