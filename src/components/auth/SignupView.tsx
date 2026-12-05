import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Check,
  X,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SignupViewProps {
  onSwitchToLogin: () => void;
}

export const SignupView: React.FC<SignupViewProps> = ({ onSwitchToLogin }) => {
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Real-time password strength evaluation
  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, label: 'None', color: 'bg-slate-700' };
    let score = 0;
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-rose-500' };
    if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500' };
    if (score === 3 || score === 4) return { score: 3, label: 'Good', color: 'bg-cyan-400' };
    return { score: 4, label: 'Strong', color: 'bg-emerald-400' };
  }, [password]);

  const passwordsMatch = useMemo(() => {
    if (!confirmPassword) return true;
    return password === confirmPassword;
  }, [password, confirmPassword]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify your confirmation password.');
      return;
    }

    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    if (!agreeTerms) {
      setErrorMessage('You must accept the SentinelAI Terms of Service and Privacy Policy.');
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      await register(fullName.trim(), email.trim(), password, confirmPassword);
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed. Please check your inputs.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative z-10 w-full max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      {/* ========================================================= */}
      {/* LEFT SECTION: Platform Brand & Value Proposition         */}
      {/* ========================================================= */}
      <div className="lg:col-span-6 xl:col-span-7 flex flex-col space-y-6">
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
              Enterprise AI Model Assurance
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#F8FAFC] tracking-tight leading-[1.15]">
            Join the Next Generation of{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00D4FF] via-[#2563EB] to-[#8B5CF6]">
              Reliable AI
            </span>
          </h1>
          <p className="text-base sm:text-lg font-semibold text-[#00D4FF] italic tracking-wide">
            &ldquo;Detect Drift. Reveal Hidden Failures. Protect AI Reliability.&rdquo;
          </p>
          <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed max-w-xl">
            Gain immediate access to automated silent subgroup disparity radar, continuous drift analytics, and Gemini-powered root cause diagnostics.
          </p>
        </div>

        {/* Feature List */}
        <div className="space-y-3 pt-2">
          <div className="flex items-start gap-3 p-3 rounded-xl bg-[#0F172A]/50 border border-slate-800/60">
            <ShieldCheck className="w-5 h-5 text-[#00D4FF] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-[#F8FAFC]">Standard Analyst Role by Default</h4>
              <p className="text-[11px] text-[#94A3B8]">
                New registrations are granted secure Analyst permissions to inspect models, upload datasets, and run what-if simulations.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-[#0F172A]/50 border border-slate-800/60">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-[#F8FAFC]">Enterprise-Grade Security</h4>
              <p className="text-[11px] text-[#94A3B8]">
                Bcrypt password hashing (12 rounds), HttpOnly cookie sessions, and zero plaintext credential storage.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* RIGHT SECTION: Signup Glassmorphism Form Card             */}
      {/* ========================================================= */}
      <div className="lg:col-span-6 xl:col-span-5">
        <div className="w-full rounded-2xl bg-[rgba(15,23,42,0.85)] border border-slate-800/90 hover:border-cyan-500/30 p-7 sm:p-9 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.65)] relative transition-all duration-300">
          <div className="absolute top-0 left-10 right-10 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent pointer-events-none" />

          <div className="mb-5 space-y-1">
            <h2 className="text-2xl font-extrabold text-[#F8FAFC] tracking-tight">
              Create Your Account
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Register to start monitoring your production AI models.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-4 p-3 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs flex items-start gap-2.5 animate-fadeIn">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium leading-relaxed">{errorMessage}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Full Name */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#F8FAFC]">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Dr. Maya Patel"
                  className="w-full pl-10 pr-4 py-2 bg-[#080B18]/90 border border-slate-700/80 rounded-xl text-sm text-[#F8FAFC] placeholder-slate-500 focus:outline-none focus:border-[#00D4FF] focus:ring-1 focus:ring-[#00D4FF] transition-all font-sans"
                />
              </div>
            </div>

            {/* Email Address */}
            <div className="space-y-1">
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
                  placeholder="maya.patel@sentinel.ai"
                  className="w-full pl-10 pr-4 py-2 bg-[#080B18]/90 border border-slate-700/80 rounded-xl text-sm text-[#F8FAFC] placeholder-slate-500 focus:outline-none focus:border-[#00D4FF] focus:ring-1 focus:ring-[#00D4FF] transition-all font-sans"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-[#F8FAFC]">
                  Password
                </label>
                {password && (
                  <span className={`text-[10px] font-bold ${passwordStrength.color.replace('bg-', 'text-')}`}>
                    Strength: {passwordStrength.label}
                  </span>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  className="w-full pl-10 pr-11 py-2 bg-[#080B18]/90 border border-slate-700/80 rounded-xl text-sm text-[#F8FAFC] placeholder-slate-500 focus:outline-none focus:border-[#00D4FF] focus:ring-1 focus:ring-[#00D4FF] transition-all font-sans"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Password Strength Meter Bars */}
              {password && (
                <div className="pt-1 space-y-1">
                  <div className="grid grid-cols-4 gap-1.5 h-1">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-full rounded-full transition-colors duration-200 ${
                          passwordStrength.score >= step ? passwordStrength.color : 'bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-[#94A3B8] pt-0.5">
                    <span className={`flex items-center gap-1 ${password.length >= 8 ? 'text-emerald-400 font-semibold' : ''}`}>
                      {password.length >= 8 ? <Check className="w-3 h-3" /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-600 inline-block" />}
                      8+ chars
                    </span>
                    <span className={`flex items-center gap-1 ${/\d/.test(password) || /[^A-Za-z0-9]/.test(password) ? 'text-emerald-400 font-semibold' : ''}`}>
                      {/\d/.test(password) || /[^A-Za-z0-9]/.test(password) ? <Check className="w-3 h-3" /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-600 inline-block" />}
                      Number/Symbol
                    </span>
                    <span className={`flex items-center gap-1 ${/[A-Z]/.test(password) ? 'text-emerald-400 font-semibold' : ''}`}>
                      {/[A-Z]/.test(password) ? <Check className="w-3 h-3" /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-600 inline-block" />}
                      Uppercase
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-[#F8FAFC]">
                  Confirm Password
                </label>
                {confirmPassword && (
                  <span className={`text-[10px] font-semibold flex items-center gap-1 ${passwordsMatch ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {passwordsMatch ? (
                      <>
                        <Check className="w-3 h-3" /> Passwords match
                      </>
                    ) : (
                      <>
                        <X className="w-3 h-3" /> Do not match
                      </>
                    )}
                  </span>
                )}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className={`w-full pl-10 pr-11 py-2 bg-[#080B18]/90 border rounded-xl text-sm text-[#F8FAFC] placeholder-slate-500 focus:outline-none focus:ring-1 transition-all font-sans ${
                    confirmPassword && !passwordsMatch
                      ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500'
                      : 'border-slate-700/80 focus:border-[#00D4FF] focus:ring-[#00D4FF]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-200 transition-colors"
                  tabIndex={-1}
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Terms and conditions checkbox */}
            <div className="pt-1">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  required
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-slate-700 bg-slate-900 text-[#00D4FF] focus:ring-[#00D4FF] focus:ring-offset-0 cursor-pointer"
                />
                <span className="text-xs text-[#94A3B8] leading-tight">
                  I agree to the{' '}
                  <span className="text-[#00D4FF] hover:underline">SentinelAI Terms of Service</span> and{' '}
                  <span className="text-[#00D4FF] hover:underline">AI Safety Protocol</span>.
                </span>
              </label>
            </div>

            {/* Create Account Button */}
            <button
              type="submit"
              disabled={isSubmitting || (Boolean(confirmPassword) && !passwordsMatch)}
              className="w-full py-2.5 px-4 rounded-xl font-bold text-sm text-[#080B18] bg-gradient-to-r from-[#00D4FF] via-cyan-400 to-[#2563EB] hover:opacity-95 active:scale-[0.99] transition-all duration-150 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,212,255,0.35)] disabled:opacity-50 disabled:pointer-events-none cursor-pointer mt-3"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </>
              )}
            </button>
          </form>

          {/* Back to Login */}
          <div className="mt-5 pt-4 border-t border-slate-800/80 text-center text-xs text-[#94A3B8]">
            Already have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="font-bold text-[#00D4FF] hover:underline transition-colors ml-1 cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
