'use client';

import React from 'react';
import { MEETING_CATEGORIES } from '@/lib/constants';
import { MeetingCategory } from '@/types';
import { Briefcase, Kanban, Users, Lightbulb, CheckCircle2, ChevronRight } from 'lucide-react';

interface MeetingTypeSelectorProps {
  selectedCategory: MeetingCategory;
  onSelectCategory: (category: MeetingCategory) => void;
  onContinue: () => void;
}

const ICON_MAP = {
  Briefcase: Briefcase,
  Kanban: Kanban,
  Users: Users,
  Lightbulb: Lightbulb,
  CheckCircle: CheckCircle2,
};

export const MeetingTypeSelector: React.FC<MeetingTypeSelectorProps> = ({
  selectedCategory,
  onSelectCategory,
  onContinue,
}) => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="text-center mb-8">
        <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-300">
          STEP 1 OF 3
        </span>
        <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
          Select Meeting Category
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          The selected meeting category shapes the AI structure, slide themes, and key detail extraction rules.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {MEETING_CATEGORIES.map((cat) => {
          const IconComponent = ICON_MAP[cat.icon as keyof typeof ICON_MAP] || Briefcase;
          const isSelected = selectedCategory === cat.id;

          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`relative text-left rounded-2xl border p-5 transition-all duration-200 focus:outline-none flex flex-col justify-between ${
                isSelected
                  ? 'border-indigo-500 bg-slate-900/90 shadow-lg shadow-indigo-500/20 ring-1 ring-indigo-500'
                  : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                      isSelected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    <IconComponent className="h-5 w-5" />
                  </div>
                  {isSelected && (
                    <div className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
                  )}
                </div>

                <h3 className="text-base font-bold text-white">{cat.title}</h3>
                <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                  {cat.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80">
                <div className="text-[11px] font-semibold text-slate-400">Focus Areas:</div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {cat.focusAreas.slice(0, 3).map((area, i) => (
                    <span
                      key={i}
                      className="rounded-md bg-slate-800/80 px-2 py-0.5 text-[10px] text-slate-300"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Action CTA */}
      <div className="mt-8 flex justify-center">
        <button
          onClick={onContinue}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 hover:from-violet-500 hover:to-indigo-500 transition-all"
        >
          <span>Next: Audio Upload</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
