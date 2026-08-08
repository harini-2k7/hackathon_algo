'use client';

import React, { useState } from 'react';
import { MeetingTranscript } from '@/types';
import { FileText, User, Clock, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';

interface TranscriptionViewProps {
  transcript: MeetingTranscript;
  onProceedToAnalysis: () => void;
  isAnalyzing: boolean;
}

export const TranscriptionView: React.FC<TranscriptionViewProps> = ({
  transcript,
  onProceedToAnalysis,
  isAnalyzing,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Speech-to-Text Transcript</h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/20">
                  <CheckCircle2 className="h-3 w-3" /> Transcribed
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {transcript.segments.length} Speakers Identified • {transcript.wordCount} Words • {transcript.durationFormatted}
              </p>
            </div>
          </div>

          <button
            onClick={onProceedToAnalysis}
            disabled={isAnalyzing}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:from-violet-500 hover:to-indigo-500 transition-all disabled:opacity-50"
          >
            {isAnalyzing ? 'Analyzing Meeting...' : 'Analyze Meeting with AI'}
          </button>
        </div>

        {/* Transcript Segments List */}
        <div className="mt-4 space-y-3 max-h-[340px] overflow-y-auto pr-2 custom-scrollbar">
          {(isExpanded ? transcript.segments : transcript.segments.slice(0, 4)).map((seg) => (
            <div
              key={seg.id}
              className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3.5 hover:border-slate-700 transition-all"
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <User className="h-3.5 w-3.5 text-indigo-400" />
                  <span className="text-xs font-bold text-indigo-300">{seg.speaker}</span>
                </div>
                <div className="flex items-center gap-1 text-[11px] font-mono text-slate-400">
                  <Clock className="h-3 w-3" />
                  <span>{seg.timestamp}</span>
                </div>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{seg.text}</p>
            </div>
          ))}
        </div>

        {transcript.segments.length > 4 && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="mt-3 flex items-center justify-center gap-1 w-full text-xs font-semibold text-indigo-400 hover:text-indigo-300 py-1 transition-colors"
          >
            <span>{isExpanded ? 'Show Less' : `View All ${transcript.segments.length} Segments`}</span>
            {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>
    </div>
  );
};
