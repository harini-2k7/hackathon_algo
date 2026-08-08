'use client';

import React from 'react';
import { Sparkles, Shield, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-900 bg-slate-950 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-sm font-extrabold text-white">
            MeetMind<span className="text-indigo-400">AI</span>
          </span>
          <span className="text-xs text-slate-500">• Voice-to-Slide Deck Generator</span>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
  <Shield className="h-3.5 w-3.5 text-emerald-400" />
  <span>Secure</span>
  <span>• Automatic Audio Cleanup</span>
</div>

        <div className="text-xs text-slate-500 flex items-center gap-1">
          <span>Built for Teams & Professionals</span>
        </div>
      </div>
    </footer>
  );
};
