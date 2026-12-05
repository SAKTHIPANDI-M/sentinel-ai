import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Calendar,
  Mail,
  CheckCircle2,
  XCircle,
  Users,
  RefreshCw,
  LogOut,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'profile' | 'settings' | 'admin-users';
  onRequestLogout?: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'profile',
  onRequestLogout,
}) => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'settings' | 'admin-users'>(initialTab);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (isOpen && isAdmin && activeTab === 'admin-users') {
      loadUsers();
    }
  }, [isOpen, isAdmin, activeTab]);

  const loadUsers = async () => {
    setIsLoadingUsers(true);
    setActionError(null);
    try {
      const data = await api.getUsers();
      setAllUsers(data.users || []);
    } catch (err: any) {
      setActionError(err.message || 'Failed to fetch user directory');
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const handleToggleStatus = async (targetUser: any) => {
    try {
      setActionError(null);
      await api.updateUserStatus(targetUser.id, !targetUser.is_active);
      await loadUsers();
    } catch (err: any) {
      setActionError(err.message || 'Failed to update user status');
    }
  };

  const handleChangeRole = async (targetUser: any, newRole: 'admin' | 'user') => {
    try {
      setActionError(null);
      await api.updateUserRole(targetUser.id, newRole);
      await loadUsers();
    } catch (err: any) {
      setActionError(err.message || 'Failed to update user role');
    }
  };

  const handleSignOut = async () => {
    onClose();
    await logout();
  };

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-2xl rounded-2xl bg-[#0F172A] border border-slate-800 p-6 sm:p-7 shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
          <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-lg font-bold text-[#00D4FF]">
            {user.full_name
              .split(' ')
              .map((n) => n[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-[#F8FAFC]">{user.full_name}</h3>
              <span
                className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full font-bold border ${
                  user.role === 'admin'
                    ? 'bg-amber-950/60 text-amber-300 border-amber-800/60'
                    : 'bg-cyan-950/60 text-cyan-300 border-cyan-800/60'
                }`}
              >
                {user.role === 'admin' ? 'System Administrator' : 'MLOps Analyst'}
              </span>
            </div>
            <p className="text-xs text-[#94A3B8] flex items-center gap-1.5 mt-0.5">
              <Mail className="w-3.5 h-3.5" />
              <span>{user.email}</span>
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 pt-4 pb-2 border-b border-slate-800/80">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3 py-1.5 text-xs rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === 'profile'
                ? 'bg-cyan-500/20 text-[#00D4FF] border border-cyan-500/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>My Profile</span>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-3 py-1.5 text-xs rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === 'settings'
                ? 'bg-cyan-500/20 text-[#00D4FF] border border-cyan-500/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Account Settings</span>
          </button>
          {isAdmin && (
            <button
              onClick={() => setActiveTab('admin-users')}
              className={`px-3 py-1.5 text-xs rounded-lg font-semibold transition-colors flex items-center gap-1.5 ${
                activeTab === 'admin-users'
                  ? 'bg-cyan-500/20 text-[#00D4FF] border border-cyan-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>User Directory</span>
            </button>
          )}
        </div>

        {actionError && (
          <div className="my-3 p-3 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto py-3 space-y-4 pr-1">
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#080B18] border border-slate-800 space-y-1">
                  <span className="text-[#94A3B8]">Assigned Role</span>
                  <div className="font-bold text-[#F8FAFC] capitalize flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{user.role}</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#080B18] border border-slate-800 space-y-1">
                  <span className="text-[#94A3B8]">Account Status</span>
                  <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Active &amp; Verified</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#080B18] border border-slate-800 space-y-1">
                  <span className="text-[#94A3B8]">Unique User ID</span>
                  <div className="font-mono text-[#F8FAFC] text-[11px] truncate">
                    {user.id}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#080B18] border border-slate-800 space-y-1">
                  <span className="text-[#94A3B8]">Registered On</span>
                  <div className="font-medium text-[#F8FAFC] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>{new Date(user.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              {/* Security & Access Overview */}
              <div className="p-4 rounded-xl bg-[#080B18] border border-slate-800 text-xs space-y-2">
                <h4 className="font-bold text-[#F8FAFC] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  <span>Access &amp; Security Privileges</span>
                </h4>
                <ul className="space-y-1.5 text-[#94A3B8] text-[11px] list-disc list-inside">
                  <li>Inference telemetry monitoring &amp; real-time failure alerts</li>
                  <li>Dataset upload, validation, and schema inspection</li>
                  <li>What-If Simulation Sandbox and Simpson&apos;s Paradox root cause investigation</li>
                  {isAdmin && (
                    <li className="text-amber-400 font-semibold">
                      Administrator: Can manage user accounts, inject anomaly bursts, and alter policies
                    </li>
                  )}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-[#080B18] border border-slate-800 space-y-3">
                <h4 className="font-bold text-[#F8FAFC] flex items-center gap-2 text-sm">
                  <ShieldCheck className="w-4 h-4 text-[#00D4FF]" />
                  <span>Session Security &amp; Token Invalidation</span>
                </h4>
                <p className="text-[#94A3B8] text-[11px] leading-relaxed">
                  SentinelAI enforces cryptographically isolated sessions using HttpOnly cookies with CSRF defense. Ending your session revokes server-side credentials immediately.
                </p>
                <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <div>
                    <p className="font-semibold text-slate-200">Current Active Session</p>
                    <p className="text-[11px] text-slate-400">Authenticated as {user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      if (onRequestLogout) onRequestLogout();
                      else handleSignOut();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 border border-rose-800 text-rose-300 font-bold text-xs transition-colors cursor-pointer"
                  >
                    Revoke &amp; Sign Out
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#080B18] border border-slate-800 space-y-2">
                <h4 className="font-bold text-[#F8FAFC]">Monitoring Preferences</h4>
                <div className="space-y-2 pt-1 text-slate-300 text-[11px]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded border-slate-700 bg-slate-900 text-cyan-400" />
                    <span>Real-time SSE event buffer visual pulse indicators</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="rounded border-slate-700 bg-slate-900 text-cyan-400" />
                    <span>Automatic Simpson&apos;s Paradox subgroup disparity alerts</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'admin-users' && isAdmin && (
            /* Admin User Management Directory */
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs pb-1">
                <span className="text-[#94A3B8] font-medium">
                  Total Users: <strong className="text-white">{allUsers.length}</strong>
                </span>
                <button
                  onClick={loadUsers}
                  disabled={isLoadingUsers}
                  className="flex items-center gap-1 text-[#00D4FF] hover:underline cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${isLoadingUsers ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              </div>

              <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                {allUsers.map((u) => (
                  <div
                    key={u.id}
                    className="p-3 rounded-xl bg-[#080B18] border border-slate-800 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#F8FAFC] truncate">{u.full_name}</span>
                        <span
                          className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded ${
                            u.role === 'admin'
                              ? 'bg-amber-950/60 text-amber-300 border border-amber-800/60'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {u.role}
                        </span>
                        {!u.is_active && (
                          <span className="text-[9px] font-bold text-rose-400 bg-rose-950/40 px-1.5 py-0.5 rounded">
                            Deactivated
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#94A3B8] truncate">{u.email}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {/* Role selector */}
                      {u.id !== 'usr_admin_001' ? (
                        <select
                          value={u.role}
                          onChange={(e) => handleChangeRole(u, e.target.value as any)}
                          className="bg-slate-900 border border-slate-700 text-slate-200 text-[11px] rounded-lg px-2 py-1 cursor-pointer"
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      ) : (
                        <span className="text-[10px] text-amber-400 font-mono">Root Admin</span>
                      )}

                      {/* Status toggle */}
                      {u.id !== 'usr_admin_001' && (
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
                            u.is_active
                              ? 'bg-rose-950/40 text-rose-300 hover:bg-rose-900/60 border border-rose-800/60'
                              : 'bg-emerald-950/40 text-emerald-300 hover:bg-emerald-900/60 border border-emerald-800/60'
                          }`}
                        >
                          {u.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer with Sign Out */}
        <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={() => {
              onClose();
              if (onRequestLogout) onRequestLogout();
              else handleSignOut();
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-300 hover:bg-rose-900/50 text-xs font-bold transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
