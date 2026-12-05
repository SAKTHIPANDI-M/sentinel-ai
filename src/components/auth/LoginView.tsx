import React, { useState } from 'react';
import {
  ShieldAlert,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Activity,
  GitBranch,
  Search,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface LoginViewProps {
  onSwitchToSignup: () => void;
  onOpenForgotPassword: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onSwitchToSignup,
  onOpenForgotPassword,
}) => {
  const { login, logoutNotification, clearLogoutNotification } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      await login(email.trim(), password, rememberMe);
    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid email or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMessage(null);
  };

  return (
    <div className="relative z-10 w-full max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      {/* ========================================================= */}
      {/* LEFT SECTION: Brand, Tagline, Description & Feature Cards */}
      {/* ========================================================= */}
      <div className="lg:col-span-6 xl:col-span-7 flex flex-col space-y-6">
        {/* Brand Logo & Tag */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500/20 via-blue-600/20 to-violet-500/20 border border-cyan-500/40 flex items-center justify-center shadow-[0_0_20px_rgba(0,212,255,0.25)]">
            <ShieldAlert className="w-6 h-6 text-[#00D4FF]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black tracking-tight text-white">
                Sentinel<span className="text-[#00D4FF]">AI</span>
              </span>
              <span className="text-[10px] uppercase font-mono tracking-widest px-2 py-0.5 rounded-full bg-cyan-950/60 text-cyan-300 border border-cyan-800/60 font-semibold">
                Reliability Core
              </span>
            </div>
            <p className="text-xs text-[#94A3B8] font-medium tracking-wide">
              Continuous Observability & Model Defense
            </p>
          </div>
        </div>

        {/* Welcome Heading & Tagline */}
        <div className="space-y-3 pt-2">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#F8FAFC] tracking-tight leading-[1.15]">
            AI Model Reliability &amp;{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00D4FF] via-[#2563EB] to-[#8B5CF6]">
              Self-Breaking
            </span>{' '}
            Detection
          </h1>
          <p className="text-base sm:text-lg font-semibold text-[#00D4FF] italic tracking-wide">
            &ldquo;Detect Drift. Reveal Hidden Failures. Protect AI Reliability.&rdquo;
          </p>
          <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed max-w-xl">
            Advanced AI Model Reliability Monitoring Platform for detecting data drift, hidden model failures, and performance degradation.
          </p>
        </div>

        {/* Three Enterprise Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
          {/* Card 1 */}
          <div className="p-4 rounded-xl bg-[#0F172A]/70 border border-slate-800/80 hover:border-cyan-500/40 transition-all duration-200 group shadow-lg">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
              <Activity className="w-4 h-4 text-[#00D4FF]" />
            </div>
            <h3 className="text-xs font-bold text-[#F8FAFC] mb-1">
              Model Health Monitoring
            </h3>
            <p className="text-[11px] text-[#94A3B8] leading-snug">
              Real-time latency SLAs, inference health, and continuous reliability scoring.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-4 rounded-xl bg-[#0F172A]/70 border border-slate-800/80 hover:border-blue-500/40 transition-all duration-200 group shadow-lg">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
              <GitBranch className="w-4 h-4 text-[#2563EB]" />
            </div>
            <h3 className="text-xs font-bold text-[#F8FAFC] mb-1">
              Data Drift Detection
            </h3>
            <p className="text-[11px] text-[#94A3B8] leading-snug">
              Population Stability Index (PSI) and multidimensional covariate shift alerts.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-4 rounded-xl bg-[#0F172A]/70 border border-slate-800/80 hover:border-violet-500/40 transition-all duration-200 group shadow-lg">
            <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
              <Search className="w-4 h-4 text-[#8B5CF6]" />
            </div>
            <h3 className="text-xs font-bold text-[#F8FAFC] mb-1">
              Hidden Risk Analysis
            </h3>
            <p className="text-[11px] text-[#94A3B8] leading-snug">
              Unmasks Simpson&apos;s Paradox and silent subpopulation failures before users notice.
            </p>
          </div>
        </div>

        {/* Demo Credentials Quick Switcher */}
        <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#94A3B8] flex items-center gap-1.5 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Quick Demo Autofill:
          </span>
          <button
            type="button"
            onClick={() => handleFillDemo('admin@sentinel.ai', 'SentinelAdmin2026!')}
            className="px-2.5 py-1 rounded-lg bg-slate-900/90 border border-slate-700 hover:border-cyan-400/60 text-slate-200 hover:text-[#00D4FF] font-mono text-[11px] transition-all cursor-pointer flex items-center gap-1"
          >
            <span>Admin</span>
            <span className="text-slate-500">(admin@sentinel.ai)</span>
          </button>
          <button
            type="button"
            onClick={() => handleFillDemo('analyst@sentinel.ai', 'SentinelUser2026!')}
            className="px-2.5 py-1 rounded-lg bg-slate-900/90 border border-slate-700 hover:border-violet-400/60 text-slate-200 hover:text-violet-300 font-mono text-[11px] transition-all cursor-pointer flex items-center gap-1"
          >
            <span>Analyst</span>
            <span className="text-slate-500">(analyst@sentinel.ai)</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* RIGHT SECTION: Premium Glassmorphism Login Card           */}
      {/* ========================================================= */}
      <div className="lg:col-span-6 xl:col-span-5">
        <div className="w-full rounded-2xl bg-[rgba(15,23,42,0.85)] border border-slate-800/90 hover:border-cyan-500/30 p-7 sm:p-9 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.65)] relative transition-all duration-300">
          {/* Subtle top edge cyan glow */}
          <div className="absolute top-0 left-10 right-10 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent pointer-events-none" />

          {/* Heading and Subtitle */}
          <div className="mb-6 space-y-1">
            <h2 className="text-2xl font-extrabold text-[#F8FAFC] tracking-tight">
              Welcome Back
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Sign in to access your SentinelAI dashboard.
            </p>
          </div>

          {/* Logout success notification banner */}
          {logoutNotification && !errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-emerald-200 text-xs flex items-center justify-between gap-2.5 animate-fadeIn">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-semibold">{logoutNotification}</span>
              </div>
              <button
                type="button"
                onClick={clearLogoutNotification}
                className="text-emerald-400/80 hover:text-emerald-200 p-0.5 rounded cursor-pointer"
                title="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Error alert */}
          {errorMessage && (
            <div className="mb-5 p-3 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs flex items-start gap-2.5 animate-fadeIn">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium leading-relaxed">{errorMessage}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#F8FAFC]">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@sentinel.ai"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#080B18]/90 border border-slate-700/80 rounded-xl text-sm text-[#F8FAFC] placeholder-slate-500 focus:outline-none focus:border-[#00D4FF] focus:ring-1 focus:ring-[#00D4FF] transition-all font-sans"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#F8FAFC]">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-11 py-2.5 bg-[#080B18]/90 border border-slate-700/80 rounded-xl text-sm text-[#F8FAFC] placeholder-slate-500 focus:outline-none focus:border-[#00D4FF] focus:ring-1 focus:ring-[#00D4FF] transition-all font-sans"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 transition-colors"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-[#00D4FF] focus:ring-[#00D4FF] focus:ring-offset-0 cursor-pointer"
                />
                <span className="text-[#94A3B8] hover:text-[#F8FAFC] font-medium transition-colors">
                  Remember Me
                </span>
              </label>

              <button
                type="button"
                onClick={onOpenForgotPassword}
                className="text-[#00D4FF] hover:underline font-medium transition-colors cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 rounded-xl font-bold text-sm text-[#080B18] bg-gradient-to-r from-[#00D4FF] via-cyan-400 to-[#2563EB] hover:opacity-95 active:scale-[0.99] transition-all duration-150 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,212,255,0.35)] disabled:opacity-50 disabled:pointer-events-none cursor-pointer mt-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </>
              )}
            </button>
          </form>

          {/* Create Account link */}
          <div className="mt-6 pt-5 border-t border-slate-800/80 text-center text-xs text-[#94A3B8]">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToSignup}
              className="font-bold text-[#00D4FF] hover:underline transition-colors ml-1 cursor-pointer"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
