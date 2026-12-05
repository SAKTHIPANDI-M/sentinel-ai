import React, { useState } from 'react';
import { X, Mail, AlertCircle, CheckCircle2, ArrowRight, ShieldAlert, KeyRound } from 'lucide-react';
import { api } from '../../api';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToLogin: () => void;
}

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  isOpen,
  onClose,
  onSwitchToLogin,
}) => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'warning' | 'error';
    title: string;
    description: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      const res = await api.forgotPassword(email.trim());
      setStatusMessage({
        type: 'success',
        title: 'Recovery Instructions Dispatched',
        description: res.message || 'If an account exists for this address, a reset link has been dispatched.',
      });
    } catch (err: any) {
      // In accordance with user spec:
      // "If email delivery is not configured, clearly report that password recovery is not yet enabled. Do not display a fake successful reset."
      setStatusMessage({
        type: 'warning',
        title: 'Email Delivery Not Configured',
        description:
          err.message ||
          'Password recovery email delivery is currently not configured on this server (missing SMTP provider). Please contact the SentinelAI Administrator at admin@sentinel.ai.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-md rounded-2xl bg-[#0F172A] border border-slate-800 p-6 sm:p-7 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <KeyRound className="w-5 h-5 text-[#00D4FF]" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#F8FAFC]">Password Recovery</h3>
            <p className="text-xs text-[#94A3B8]">SentinelAI Credential Self-Service</p>
          </div>
        </div>

        {statusMessage ? (
          <div className="space-y-4 my-2">
            <div
              className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-200'
                  : statusMessage.type === 'warning'
                  ? 'bg-amber-950/40 border-amber-800/60 text-amber-200'
                  : 'bg-rose-950/40 border-rose-800/60 text-rose-200'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                {statusMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-400" />
                )}
                <span>{statusMessage.title}</span>
              </div>
              <p className="text-[#94A3B8] leading-relaxed">{statusMessage.description}</p>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchToLogin();
                }}
                className="w-full py-2.5 px-4 rounded-xl font-bold text-xs text-[#080B18] bg-[#00D4FF] hover:bg-cyan-300 transition-colors text-center"
              >
                Return to Sign In
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              Enter your registered corporate or analyst email address to receive password recovery instructions.
            </p>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#F8FAFC]">Email Address</label>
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
                  className="w-full pl-10 pr-4 py-2.5 bg-[#080B18]/90 border border-slate-700/80 rounded-xl text-sm text-[#F8FAFC] placeholder-slate-500 focus:outline-none focus:border-[#00D4FF] focus:ring-1 focus:ring-[#00D4FF] transition-all"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="py-2.5 px-5 rounded-xl font-bold text-xs text-[#080B18] bg-gradient-to-r from-[#00D4FF] to-blue-500 hover:opacity-95 transition-all flex items-center gap-1.5 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <span>Send Reset Link</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
