'use client';

import React from 'react';
import { Sparkles, Wallet, ShieldCheck, FileText } from 'lucide-react';
import { formatAlgoAddress } from '@/lib/algorand-wallet';

interface HeaderProps {
  walletAddress: string | null;
  onConnectWallet: () => void;
  onReset: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  walletAddress,
  onConnectWallet,
  onReset,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Logo */}
        <button
          onClick={onReset}
          className="flex items-center gap-3 transition-opacity hover:opacity-90 focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-500 shadow-lg shadow-indigo-500/30">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight text-white">
                MeetMind<span className="text-indigo-400">AI</span>
              </span>
              <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold tracking-wide text-indigo-300 border border-indigo-500/30">
                AI Meeting Intelligence
              </span>
            </div>
            <p className="text-xs text-slate-400">Voice-to-Slide Generator</p>
          </div>
        </button>

        {/* Navigation & Wallet Action */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden md:flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Secure Verification Enabled</span>
          </div>

          <button
            onClick={onConnectWallet}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all shadow-sm ${
              walletAddress
                ? 'border border-indigo-500/40 bg-slate-900 text-indigo-300 hover:bg-slate-800'
                : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500 shadow-indigo-600/20'
            }`}
          >
            <Wallet className="h-4 w-4" />
            {walletAddress ? (
              <span>{formatAlgoAddress(walletAddress)}</span>
            ) : (
              <span>Connect Wallet</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
