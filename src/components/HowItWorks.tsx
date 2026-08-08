'use client';

import React from 'react';
import { Upload, FileAudio, Cpu, ShieldAlert, Presentation, MessageSquare, Download, ArrowRight } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const steps = [
    { number: '01', title: 'Upload Audio', desc: 'MP3, WAV, or M4A meeting recording', icon: Upload, color: 'from-violet-500 to-indigo-500' },
    { number: '02', title: 'Transcription', desc: 'Accurate speech-to-text conversion with speaker identification', icon: FileAudio, color: 'from-indigo-500 to-blue-500' },
    { number: '03', title: 'Meeting Analysis', desc: 'AI extracts decisions & action items', icon: Cpu, color: 'from-blue-500 to-cyan-500' },
    { number: '04', title: 'Secure Access', desc: 'Payment verification before premium content generation', icon: ShieldAlert, color: 'from-cyan-500 to-emerald-500' },
    { number: '05', title: 'Presentation Creation', desc: '7 structured PowerPoint slides', icon: Presentation, color: 'from-emerald-500 to-teal-500' },
    { number: '06', title: 'AI Meeting Chat', desc: 'Transcript-grounded Q&A assistant', icon: MessageSquare, color: 'from-teal-500 to-purple-500' },
    { number: '07', title: 'Download PPT', desc: 'Instant export of .pptx file', icon: Download, color: 'from-purple-500 to-violet-500' },
  ];

  return (
    <section className="py-16 bg-slate-950/60 border-y border-slate-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-xs font-extrabold uppercase tracking-widest text-indigo-400">How It Works</h2>
          <p className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">How MeetMind AI Works</p>
          <p className="mt-3 text-sm text-slate-400 max-w-2xl mx-auto">
            Upload a meeting recording and automatically generate transcripts, insights, and presentation-ready slides in a few simple steps.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="relative rounded-2xl border border-slate-800 bg-slate-900/80 p-4 flex flex-col justify-between hover:border-slate-700 transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-500 font-mono">{step.number}</span>
                    <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr ${step.color} text-white shadow-md`}>
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h3 className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors">{step.title}</h3>
                  <p className="mt-1 text-[11px] text-slate-400 leading-snug">{step.desc}</p>
                </div>

                {idx < steps.length - 1 && (
                  <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10">
                    <ArrowRight className="h-3.5 w-3.5 text-slate-600" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
