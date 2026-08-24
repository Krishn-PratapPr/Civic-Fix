import React from 'react';
import { Server, ShieldCheck, RefreshCw } from 'lucide-react';

const ServerStartingScreen = () => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900 text-slate-100 p-6">
      <div className="max-w-md w-full bg-slate-800/80 border border-slate-700/60 rounded-2xl p-8 shadow-2xl backdrop-blur-md text-center flex flex-col items-center">
        {/* Animated Icon Header */}
        <div className="relative mb-6 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-indigo-500/20 blur-xl animate-pulse"></div>
          <div className="relative w-20 h-20 rounded-2xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Server className="w-10 h-10 animate-bounce" />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-2xl font-bold text-white mb-3 tracking-tight">
          Starting Backend Service
        </h2>

        {/* Message */}
        <p className="text-slate-300 text-sm leading-relaxed mb-6 font-medium">
          Connecting to secure server... Please allow up to 50 seconds for the initial boot.
        </p>

        {/* Status indicator & Spinner */}
        <div className="w-full bg-slate-900/60 border border-slate-700/50 rounded-xl p-4 flex items-center justify-between space-x-3 text-xs text-slate-400">
          <div className="flex items-center space-x-2">
            <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin" />
            <span className="font-semibold text-slate-200">Server spin-up in progress</span>
          </div>
          <div className="flex items-center space-x-1 text-emerald-400 font-medium">
            <ShieldCheck className="w-4 h-4" />
            <span>CivicFix Shield</span>
          </div>
        </div>

        {/* Subtext info */}
        <p className="text-xs text-slate-500 mt-6">
          Thank you for your patience. Your session will launch automatically once the server is ready.
        </p>
      </div>
    </div>
  );
};

export default ServerStartingScreen;
