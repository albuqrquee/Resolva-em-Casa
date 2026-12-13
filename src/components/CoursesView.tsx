import React, { useState } from 'react';
import { CheckSquare, Square, GraduationCap } from 'lucide-react';
import { COURSE_MODULES } from '../data/courses';
import type { AccountLessonRecord } from '../lib/supabase/types';
import { MascotBubble } from './MascotBubble';

interface CoursesViewProps {
  lessons: Record<string, AccountLessonRecord>;
  onToggleLesson: (lessonId: string) => void;
}

export const CoursesView: React.FC<CoursesViewProps> = ({
  lessons,
  onToggleLesson,
}) => {
  const [activeModuleId, setActiveModuleId] = useState(COURSE_MODULES[0].id);

  const totalLessons = COURSE_MODULES.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedLessons = COURSE_MODULES.reduce(
    (acc, m) =>
      acc + m.lessons.filter((lesson) => Boolean(lessons[lesson.id]?.completed)).length,
    0
  );
  const totalPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const activeModule =
    COURSE_MODULES.find((m) => m.id === activeModuleId) ?? COURSE_MODULES[0];
  const moduleDoneCount = activeModule.lessons.filter((l) =>
    Boolean(lessons[l.id]?.completed)
  ).length;

  return (
    <div className="space-y-5">
      {/* Cabeçalho e progresso geral */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <GraduationCap className="h-6 w-6 text-[#EA580C]" aria-hidden="true" />
          <h1 className="font-display text-xl font-bold text-[#0D2342] dark:text-white">
            Trilhas de cursos
          </h1>
        </div>
        <span className="text-xs font-bold text-[#EA580C] tabular-nums whitespace-nowrap">
          {completedLessons}/{totalLessons} aulas · {totalPct}%
        </span>
      </div>

      {/* Barra de progresso */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#0D2342]">
        <div
          style={{ width: `${totalPct}%` }}
          className="h-full rounded-full bg-[#EA580C] transition-all duration-300"
        />
      </div>

      {/* Seletor dos 5 módulos */}
      <div
        role="tablist"
        aria-label="Módulos do curso"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {COURSE_MODULES.map((mod) => {
          const isSelected = mod.id === activeModule.id;
          const doneInMod = mod.lessons.filter((l) =>
            Boolean(lessons[l.id]?.completed)
          ).length;

          return (
            <button
              key={mod.id}
              role="tab"
              aria-selected={isSelected}
              type="button"
              onClick={() => setActiveModuleId(mod.id)}
              className={`shrink-0 min-h-[44px] rounded-xl border px-3.5 py-2 text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[#EA580C] bg-[#0D2342] text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] text-[#0D2342] dark:text-slate-200 hover:border-[#EA580C]/50'
              }`}
            >
              <span className="block text-[11px] font-bold text-[#F97316] whitespace-nowrap">
                Módulo {mod.moduleNumber} · {doneInMod}/{mod.lessons.length}
              </span>
              <span className="block text-xs font-bold whitespace-nowrap">
                {mod.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Mascote do módulo em balão laranja */}
      <MascotBubble
        pose={activeModule.pose}
        compact
        message={activeModule.mascotLine}
      />

      {/* Checklist das aulas do módulo selecionado */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D2342] p-4 sm:p-5 space-y-4">
        <div className="flex items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <p className="text-xs font-semibold text-[#EA580C]">
              Módulo {activeModule.moduleNumber}
            </p>
            <h2 className="font-display text-lg font-bold text-[#0D2342] dark:text-white">
              {activeModule.title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {activeModule.subtitle}
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-300 tabular-nums whitespace-nowrap">
            {moduleDoneCount}/{activeModule.lessons.length}
          </span>
        </div>

        <div className="space-y-2.5">
          {activeModule.lessons.map((lesson, idx) => {
            const done = Boolean(lessons[lesson.id]?.completed);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onToggleLesson(lesson.id)}
                className={`w-full min-h-[64px] flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                  done
                    ? 'border-[#EA580C]/40 bg-orange-50/60 dark:bg-[#EA580C]/10'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#08172E] hover:border-[#0D2342]/40 dark:hover:border-slate-500'
                }`}
              >
                <div className="pt-0.5 shrink-0">
                  {done ? (
                    <CheckSquare className="h-5 w-5 text-[#EA580C]" aria-hidden="true" />
                  ) : (
                    <Square className="h-5 w-5 text-slate-400" aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3
                      className={`text-sm font-bold ${
                        done
                          ? 'text-[#EA580C] dark:text-orange-300'
                          : 'text-[#0D2342] dark:text-white'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}. {lesson.title}
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {lesson.summary}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Checklist: {lesson.checklistNote}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
