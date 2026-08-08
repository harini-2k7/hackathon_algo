'use client';

import React from 'react';
import { Upload, Shield, Cpu, Presentation, MessageSquareText, FileAudio } from 'lucide-react';

interface HeroSectionProps {
  onStartUpload: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartUpload,
}) => {
  return (
    <section className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24">
      {/* Glow effects */}
      <div className="pointer-events-none absolute left-1/2 top-0 -z-10 -translate-x-1/2 blur-3xl opacity-30">
        <div className="h-[300px] w-[600px] bg-gradient-to-tr from-violet-600 via-indigo-600 to-cyan-400 rounded-full" />
      </div>

      <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-300 backdrop-blur-md mb-6">
          <Shield className="h-3.5 w-3.5 text-indigo-400" />
          <span>Secure • Privacy First • Pay-as-you-Go</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl md:text-7xl">
          MeetMind <span className="bg-gradient-to-r from-violet-400 via-indigo-300 to-cyan-400 bg-clip-text text-transparent">AI</span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-lg font-medium text-slate-300 sm:text-xl md:text-2xl">
          Transform Meeting Conversations Into Presentation-Ready Slides
        </p>

        <p className="mx-auto mt-3 max-w-xl text-sm text-slate-400 sm:text-base">
  Upload meeting recordings to automatically generate accurate transcripts, intelligent summaries, key decisions, action items, and presentation-ready PowerPoint slides. A secure pay-as-you-go platform built for modern meetings.
</p>

        {/* CTA Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={onStartUpload}
            className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-indigo-500 px-8 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 hover:from-violet-500 hover:to-indigo-400 transition-all transform hover:-translate-y-0.5"
          >
            <Upload className="h-4 w-4" />
            <span>Upload Recording</span>
          </button>
        </div>

        {/* Feature Highlights Grid */}
        <div className="mt-16 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-left backdrop-blur-sm">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400 mb-3">
              <Cpu className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-white">
Speech-to-Text
</h3>

<p className="mt-1 text-xs text-slate-400">
Accurate transcription with speaker identification.
</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-left backdrop-blur-sm">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400 mb-3">
              <Presentation className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-white">7-Slide PPT Generator</h3>
            <p className="mt-1 text-xs text-slate-400">Automatically creates professional presentation slides.</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-left backdrop-blur-sm">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400 mb-3">
              <Shield className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-white">Secure Payments</h3>
            <p className="mt-1 text-xs text-slate-400">Built-in pay-as-you-go access with secure transaction verification..</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-left backdrop-blur-sm">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 mb-3">
              <MessageSquareText className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-white">Grounded AI Chat</h3>
            <p className="mt-1 text-xs text-slate-400">Ask questions using strictly transcript context.</p>
          </div>
        </div>
      </div>
    </section>
  );
};
