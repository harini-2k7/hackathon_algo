'use client';

import React, { useState, useRef } from 'react';
import { Upload, AlertTriangle, CheckCircle2, RefreshCw, KeyRound } from 'lucide-react';
import { validateAudioFile } from '@/lib/audio-validator';
import { AudioValidationResult, MeetingCategory } from '@/types';

interface AudioUploaderProps {
  category: MeetingCategory;
  onAudioValidated: (file: File, validation: AudioValidationResult) => void;
}

export const AudioUploader: React.FC<AudioUploaderProps> = ({
  category,
  onAudioValidated,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<AudioValidationResult | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = async (file: File) => {
    setSelectedFileName(file.name);
    setIsValidating(true);
    setValidationResult(null);

    const result = await validateAudioFile(file);
    setIsValidating(false);
    setValidationResult(result);

    if (result.isValid) {
      onAudioValidated(file, result);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="text-center mb-6">
        <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
          STEP 1 OF 3
        </span>
        <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
          Upload Meeting Recording
        </h2>
        <p className="mt-1.5 text-sm text-slate-400">
          Selected Category:{' '}
          <span className="font-bold text-indigo-400 capitalize">{category} Meeting</span>
        </p>
      </div>

      {/* Drag & Drop Card */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-all duration-200 ${
          isDragging
            ? 'border-indigo-500 bg-indigo-500/10 scale-[1.01]'
            : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900/90'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".mp3,.wav,.m4a,audio/mpeg,audio/wav,audio/m4a"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 mb-4 shadow-inner">
          <Upload className="h-7 w-7" />
        </div>

        <h3 className="text-base font-bold text-white">
          Drag and drop meeting audio here
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          or <span className="text-indigo-400 font-semibold underline underline-offset-2">browse files</span> from your computer
        </p>

        {/* Upload Specs Info */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-400">
          <span className="rounded-full bg-slate-800/80 px-2.5 py-1">
            Formats: <strong className="text-slate-300">MP3, WAV, M4A</strong>
          </span>
          <span className="rounded-full bg-slate-800/80 px-2.5 py-1">
            Max Size: <strong className="text-slate-300">50 MB</strong>
          </span>
          <span className="rounded-full bg-slate-800/80 px-2.5 py-1">
            Duration: <strong className="text-slate-300">30s – 60 min</strong>
          </span>
        </div>
      </div>

      {/* Validation Loading State */}
      {isValidating && (
        <div className="mt-6 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-4 flex items-center gap-3">
          <RefreshCw className="h-5 w-5 animate-spin text-indigo-400" />
          <div>
            <div className="text-xs font-bold text-white">Analyzing Audio Content...</div>
            <div className="text-[11px] text-slate-400">Validating audio quality and preparing it for transcription.</div>
          </div>
        </div>
      )}

      {/* Rejected Audio Validation Banner */}
      {validationResult && !validationResult.isValid && (
        <div className="mt-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-rose-300">Audio Validation Rejected</h4>
              <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                {validationResult.errorMessage}
              </p>
              <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-400">
                <span>Detected Content:</span>
                <span className="font-semibold capitalize text-rose-400">{validationResult.contentType}</span>
                <span>• File Size: {validationResult.fileSizeMB} MB</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Validated Audio Banner */}
      {validationResult && validationResult.isValid && (
        <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            <div>
              <div className="text-xs font-bold text-white">Audio Validated Successfully</div>
              <div className="text-[11px] text-slate-400">
                {selectedFileName} ({validationResult.durationSeconds}s • {validationResult.fileSizeMB} MB)
              </div>
            </div>
          </div>
          <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
            Speech Confirmed ({Math.round(validationResult.confidence * 100)}%)
          </span>
        </div>
      )}

      {/* Required Setup Notice */}
      <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5 text-xs text-slate-400">
          <KeyRound className="h-4 w-4 text-indigo-400" />
          <span>Your audio is securely processed and automatically removed after analysis.</span>
        </div>
      </div>
    </div>
  );
};
