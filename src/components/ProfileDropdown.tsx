import React, { useState, useRef, useEffect } from 'react';
import {
  User,
  Settings,
  LogOut,
  ChevronDown,
  Shield,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface ProfileDropdownProps {
  onOpenProfile: (tab?: 'profile' | 'settings' | 'admin-users') => void;
  onRequestLogoutConfirm: () => void;
}

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  onOpenProfile,
  onRequestLogoutConfirm,
}) => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!user) return null;

  const initials = user.full_name
    ? user.full_name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'ML';

  const isAdmin = user.role === 'admin';

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Profile Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="User profile menu"
        className="flex items-center gap-2 p-1 pl-1.5 pr-2 rounded-xl bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer group focus:outline-none focus:ring-1 focus:ring-cyan-500"
      >
        {/* Avatar with status dot */}
        <div className="relative">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 via-blue-600/30 to-violet-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 font-mono text-xs font-bold shadow-xs">
            {initials}
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#0B0F17] rounded-full" />
        </div>

        {/* User name & role (desktop) */}
        <div className="hidden md:flex flex-col text-left leading-tight">
          <span className="text-xs font-semibold text-slate-200 group-hover:text-cyan-300 transition-colors truncate max-w-[120px]">
            {user.full_name}
          </span>
          <span className="text-[10px] font-mono text-cyan-400 uppercase font-semibold">
            {isAdmin ? 'Admin' : 'Analyst'}
          </span>
        </div>

        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-cyan-300' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-[#0E131F] border border-slate-800 shadow-[0_20px_40px_rgba(0,0,0,0.65)] py-2 z-50 animate-fadeIn backdrop-blur-2xl">
          {/* User header section */}
          <div className="px-4 py-3 border-b border-slate-800/80">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-mono text-xs font-bold shrink-0">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#F8FAFC] truncate">{user.full_name}</p>
                <p className="text-[11px] text-[#94A3B8] truncate">{user.email}</p>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between">
              <span
                className={`text-[9px] uppercase font-mono px-2 py-0.5 rounded-full font-bold border ${
                  isAdmin
                    ? 'bg-amber-950/60 text-amber-300 border-amber-800/60'
                    : 'bg-cyan-950/60 text-cyan-300 border-cyan-800/60'
                }`}
              >
                {isAdmin ? 'System Administrator' : 'MLOps Analyst'}
              </span>
              <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-medium">
                <CheckCircle2 className="w-3 h-3" />
                Active
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="py-1 px-1.5 space-y-0.5 text-xs">
            {/* 1. My Profile */}
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenProfile('profile');
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-slate-800/80 flex items-center gap-2.5 transition-colors cursor-pointer group"
            >
              <div className="w-6 h-6 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
                <User className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1">
                <span className="font-semibold">My Profile</span>
                <p className="text-[10px] text-slate-400">Identity and verified role credentials</p>
              </div>
            </button>

            {/* 2. Account Settings */}
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenProfile('settings');
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-slate-200 hover:text-white hover:bg-slate-800/80 flex items-center gap-2.5 transition-colors cursor-pointer group"
            >
              <div className="w-6 h-6 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
                <Settings className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1">
                <span className="font-semibold">Account Settings</span>
                <p className="text-[10px] text-slate-400">Security tokens and preferences</p>
              </div>
            </button>

            {/* Admin Directory if Admin */}
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenProfile('admin-users');
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-amber-300 hover:text-amber-200 hover:bg-amber-950/20 flex items-center gap-2.5 transition-colors cursor-pointer group"
              >
                <div className="w-6 h-6 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                  <Shield className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1">
                  <span className="font-semibold">User Directory</span>
                  <p className="text-[10px] text-amber-400/70">Admin permissions &amp; management</p>
                </div>
              </button>
            )}
          </div>

          {/* Divider & 3. Logout */}
          <div className="pt-1 mt-1 border-t border-slate-800/80 px-1.5">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onRequestLogoutConfirm();
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 flex items-center gap-2.5 transition-colors cursor-pointer group"
            >
              <div className="w-6 h-6 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400 group-hover:scale-105 transition-transform">
                <LogOut className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1">
                <span className="font-semibold">Logout</span>
                <p className="text-[10px] text-rose-400/70">End session and revoke tokens</p>
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
