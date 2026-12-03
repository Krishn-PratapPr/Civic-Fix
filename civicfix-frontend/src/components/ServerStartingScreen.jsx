import React from 'react';
import { Shield, Loader2 } from 'lucide-react';

const ServerStartingScreen = () => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-app)] text-[var(--text-primary)] p-6">
      <div className="max-w-md w-full civic-card p-8 text-center flex flex-col items-center">
        {/* Brand Icon */}
        <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[var(--brand-primary)] mb-5">
          <Shield className="w-6 h-6" />
        </div>

        {/* Title */}
        <h2 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">
          Connecting to CivicFix
        </h2>

        {/* Message */}
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed mt-2 mb-6">
          The backend service is waking up. Please allow up to 50 seconds for the initial boot.
        </p>

        {/* Clean Progress Pill */}
        <div className="w-full bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg px-4 py-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5 text-[var(--text-primary)] font-medium">
            <Loader2 className="w-4 h-4 text-[var(--brand-primary)] animate-spin shrink-0" />
            <span>Initializing application server...</span>
          </div>
          <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
            Secure
          </span>
        </div>

        {/* Subtext */}
        <p className="text-xs text-[var(--text-secondary)] mt-5">
          Your workspace will open automatically once the health check succeeds.
        </p>
      </div>
    </div>
  );
};

export default ServerStartingScreen;
