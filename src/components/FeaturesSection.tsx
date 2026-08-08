'use client';

import React from 'react';
import { Mic, Cpu, Presentation, MessageSquare, Shield, Eye } from 'lucide-react';

export const FeaturesSection: React.FC = () => {
  const features = [
    {
      icon: Mic,
      title: 'Speech-to-Text',
      desc: 'Accurate speech recognition with speaker identification and intelligent transcription.',
      color: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
    },
    {
      icon: Cpu,
      title: 'Meeting Analysis',
      desc: 'Automatically extracts summaries, decisions, action items, and key discussion points.',
      color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
    },
    {
      icon: Presentation,
      title: 'PowerPoint Generation',
      desc: 'Automatically creates professional presentation slides ready for download.',
      color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    },
    {
      icon: Shield,
      title: 'Secure Pay-as-you-Go',
      desc: 'Secure payment-enabled access for premium presentation generation and advanced features.',
      color: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    },
    {
      icon: Eye,
      title: 'Presentation Preview',
      desc: 'Review every generated slide before downloading the presentation',
      color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      icon: MessageSquare,
      title: 'Meeting Assistant',
      desc: 'Ask questions and explore insights directly from your meeting transcript.',
      color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    },
  ];

  return (
    <section className="py-16 bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-indigo-400">Platform Features</h2>
          <p className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">Built for Smarter Meetings</p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 hover:border-slate-700 transition-all group"
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl border ${f.color} mb-4`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors">{f.title}</h3>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
