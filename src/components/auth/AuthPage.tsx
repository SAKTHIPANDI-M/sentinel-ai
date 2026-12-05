import React, { useState } from 'react';
import { AuthBackground } from './AuthBackground';
import { LoginView } from './LoginView';
import { SignupView } from './SignupView';
import { ForgotPasswordModal } from './ForgotPasswordModal';

export const AuthPage: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [isForgotOpen, setIsForgotOpen] = useState(false);

  return (
    <div className="min-h-screen w-full relative flex items-center justify-center overflow-x-hidden bg-[#080B18]">
      {/* Abstract Digital Intelligence Canvas & Glow Background */}
      <AuthBackground />

      {/* Main Form Views */}
      <div className="w-full relative z-10 py-6 sm:py-12">
        {mode === 'login' ? (
          <LoginView
            onSwitchToSignup={() => setMode('signup')}
            onOpenForgotPassword={() => setIsForgotOpen(true)}
          />
        ) : (
          <SignupView onSwitchToLogin={() => setMode('login')} />
        )}
      </div>

      {/* Password Recovery Modal */}
      <ForgotPasswordModal
        isOpen={isForgotOpen}
        onClose={() => setIsForgotOpen(false)}
        onSwitchToLogin={() => {
          setIsForgotOpen(false);
          setMode('login');
        }}
      />
    </div>
  );
};
