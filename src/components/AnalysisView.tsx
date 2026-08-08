'use client';

import React from 'react';
import { AIAnalysisResult } from '@/types';
import { Cpu, CheckCircle2, ShieldAlert, Sparkles, ListChecks, ArrowRight, UserCheck, Calendar } from 'lucide-react';

interface AnalysisViewProps {
  analysis: AIAnalysisResult;
  onGeneratePPT: () => void;
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({
  analysis,
  onGeneratePPT,
}) => {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl border border-indigo-500/30 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6 md:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">
                {analysis.category} Meeting
              </span>
              <span className="text-xs text-slate-400 font-mono">• {analysis.date}</span>
            </div>
            <h2 className="mt-3 text-2xl font-extrabold text-white md:text-3xl">
              {analysis.meetingTitle}
            </h2>
            <p className="mt-2 text-xs md:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {analysis.executiveSummary}
            </p>
          </div>

          <button
            onClick={onGeneratePPT}
            className="flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-indigo-500 px-7 py-4 text-sm font-bold text-white shadow-xl shadow-indigo-600/30 hover:from-violet-500 hover:to-indigo-400 transition-all transform hover:-translate-y-0.5 shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            <span>Generate Presentation</span>
            <ShieldAlert className="h-4 w-4 text-amber-300 ml-1" />
          </button>
        </div>
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Key Discussion Points */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Cpu className="h-5 w-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">Key Discussion Points</h3>
          </div>
          <ul className="space-y-2.5">
            {analysis.keyPoints.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Important Decisions */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Important Decisions Made</h3>
          </div>
          <div className="space-y-3">
            {analysis.decisions.map((dec) => (
              <div key={dec.id} className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
                <div className="text-xs font-bold text-emerald-300">{dec.topic}</div>
                <div className="mt-1 text-xs text-slate-200">{dec.decision}</div>
                {dec.rationale && (
                  <div className="mt-1 text-[11px] text-slate-400 italic">Rationale: {dec.rationale}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Items Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex items-center gap-2 mb-4">
          <ListChecks className="h-5 w-5 text-violet-400" />
          <h3 className="text-sm font-bold text-white">Action Items & Deliverables</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 rounded-l-xl">Task Description</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3 rounded-r-xl">Deadline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {analysis.actionItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-white">{item.task}</td>
                  <td className="px-4 py-3 text-slate-300 flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-indigo-400" />
                    <span>{item.owner}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.priority === 'High'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : item.priority === 'Medium'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}
                    >
                      {item.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-400 font-mono flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    <span>{item.deadline}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Next Steps */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <h3 className="text-sm font-bold text-white mb-3">Immediate Next Steps</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {analysis.nextSteps.map((step, i) => (
            <div key={i} className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 flex items-start gap-2.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold shrink-0">
                {i + 1}
              </span>
              <span className="text-xs text-slate-300 leading-relaxed">{step}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
