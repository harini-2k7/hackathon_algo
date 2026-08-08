'use client';

import React, { useState } from 'react';
import { AIAnalysisResult, SlideContent } from '@/types';
import { Presentation, ChevronLeft, ChevronRight, Download, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

interface SlidePreviewProps {
  analysis: AIAnalysisResult;
  onDownloadPPT: () => void;
  txId?: string;
}

export const SlidePreview: React.FC<SlidePreviewProps> = ({
  analysis,
  onDownloadPPT,
  txId,
}) => {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  const activeSlide = analysis.slides[activeSlideIndex] || analysis.slides[0];

  const handleDownload = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });
    onDownloadPPT();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              x402 Verified
            </span>
            {txId && (
              <span className="text-[10px] font-mono text-slate-400 truncate max-w-[200px]">
                Tx: {txId.substring(0, 16)}...
              </span>
            )}
          </div>
          <h2 className="mt-2 text-2xl font-extrabold text-white">
            Generated Presentation Preview
          </h2>
          <p className="text-xs text-slate-400">
            7 Professional Presentation Slides Ready for Download (.pptx)
          </p>
        </div>

        <button
          onClick={handleDownload}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-600 px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-indigo-500 transition-all transform hover:-translate-y-0.5"
        >
          <Download className="h-4 w-4" />
          <span>Download PowerPoint (.pptx)</span>
        </button>
      </div>

      {/* Main Interactive Slide Display */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Left Miniature Cards Sidebar */}
        <div className="lg:col-span-1 space-y-2.5 max-h-[500px] overflow-y-auto pr-1 custom-scrollbar">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Slide Deck Overview
          </div>
          {analysis.slides.map((slide, idx) => (
            <button
              key={slide.slideNumber}
              onClick={() => setActiveSlideIndex(idx)}
              className={`w-full text-left rounded-xl border p-3 transition-all flex items-center justify-between ${
                activeSlideIndex === idx
                  ? 'border-indigo-500 bg-slate-900 shadow-md ring-1 ring-indigo-500'
                  : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900/40'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-bold ${
                    activeSlideIndex === idx
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {slide.slideNumber}
                </span>
                <div className="truncate">
                  <div className="text-xs font-bold text-slate-200 truncate">{slide.title}</div>
                  <div className="text-[10px] text-slate-400 uppercase">{slide.type}</div>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Right Active Slide Renderer Canvas */}
        <div className="lg:col-span-3">
          <div className="relative aspect-[16/9] w-full rounded-2xl border border-slate-700 bg-slate-900 p-6 md:p-8 shadow-2xl flex flex-col justify-between overflow-hidden">
            {/* Top Bar Accent */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-violet-600 via-indigo-500 to-cyan-400" />

            {/* Slide Header */}
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-[10px] font-bold text-indigo-300 uppercase tracking-wider border border-indigo-500/20">
                  Slide {activeSlide.slideNumber} of 7
                </span>
                <span className="text-[10px] text-slate-400 font-mono">MeetMind AI Deck</span>
              </div>

              <h3 className="mt-4 text-xl sm:text-2xl font-extrabold text-white">
                {activeSlide.title}
              </h3>
              {activeSlide.subtitle && (
                <p className="mt-1 text-xs text-indigo-300 font-medium">{activeSlide.subtitle}</p>
              )}
            </div>

            {/* Slide Content Body */}
            <div className="my-4 flex-1">
              {activeSlide.type === 'actions' && activeSlide.tableData ? (
                <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/80 p-3">
                  <table className="w-full text-left text-[11px] text-slate-300">
                    <thead className="bg-indigo-900/40 text-indigo-200 font-bold">
                      <tr>
                        {activeSlide.tableData.headers.map((h, i) => (
                          <th key={i} className="p-2">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {activeSlide.tableData.rows.map((r, i) => (
                        <tr key={i}>
                          {r.map((c, j) => (
                            <td key={j} className="p-2">{c}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 h-full overflow-y-auto custom-scrollbar">
                  <ul className="space-y-2">
                    {activeSlide.bulletPoints.map((pt, i) => (
                      <li key={i} className="text-xs sm:text-sm text-slate-200 leading-relaxed flex items-start gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 mt-2 shrink-0" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Slide Footer */}
            <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-[10px] text-slate-400">
              <span>{analysis.meetingTitle}</span>
              <span>Generated by MeetMind AI</span>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="mt-4 flex items-center justify-between">
            <button
              onClick={() => setActiveSlideIndex(Math.max(0, activeSlideIndex - 1))}
              disabled={activeSlideIndex === 0}
              className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-40 transition-all"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous Slide</span>
            </button>

            <span className="text-xs font-mono text-slate-400">
              {activeSlideIndex + 1} / 7
            </span>

            <button
              onClick={() => setActiveSlideIndex(Math.min(6, activeSlideIndex + 1))}
              disabled={activeSlideIndex === 6}
              className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-40 transition-all"
            >
              <span>Next Slide</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
