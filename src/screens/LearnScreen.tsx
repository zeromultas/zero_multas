import React from 'react';
import { ArrowLeft, PlayCircle, CheckCircle2, BookOpen, ChevronRight } from 'lucide-react';
import { LESSONS_LIST, type LessonItem } from '../data/lessons';

export const LearnListScreen: React.FC<{
  onOpenLesson: (lessonId: string) => void;
}> = ({ onOpenLesson }) => {
  return (
    <div className="space-y-4 animate-fade-in">
      <div>
        <h1 className="font-display font-extrabold text-xl text-[#0B2A4A]">Aprenda</h1>
        <p className="text-xs text-[#5B7183] mt-0.5">
          Aulas curtas e guias completos passo a passo em linguagem simples. Funciona mesmo offline.
        </p>
      </div>

      <div className="space-y-2.5">
        {LESSONS_LIST.map((lesson) => (
          <button
            key={lesson.id}
            type="button"
            onClick={() => onOpenLesson(lesson.id)}
            className="w-full zm-card p-4 text-left hover:border-[#1479D1] transition flex items-start gap-3.5"
          >
            <div className="w-10 h-10 rounded-xl bg-[#DCEEFF] text-[#1479D1] font-display font-extrabold text-sm flex items-center justify-center shrink-0">
              {String(lesson.number).padStart(2, '0')}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-sm text-[#0B2A4A] leading-snug">
                  {lesson.title}
                </h2>
                <ChevronRight className="w-4 h-4 text-[#5B7183] shrink-0" />
              </div>
              <p className="text-xs text-[#5B7183] mt-1 line-clamp-2">{lesson.summary}</p>
              <div className="mt-2 inline-flex items-center gap-3 text-[11px] font-semibold text-[#1479D1]">
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5" /> Guia em texto
                </span>
                <span className="text-[#5B7183]">• {lesson.duration}</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export const LessonDetailScreen: React.FC<{
  lesson: LessonItem;
  onBack: () => void;
  onSelectLesson: (id: string) => void;
}> = ({ lesson, onBack, onSelectLesson }) => {
  const nextLesson = LESSONS_LIST.find((l) => l.number === lesson.number + 1);

  return (
    <div className="space-y-4 animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2A4A] px-2.5 py-1.5 -ml-2 rounded-xl hover:bg-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Todas as aulas
      </button>

      <div>
        <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#DCEEFF] text-[#1479D1]">
          Aula {lesson.number} de {LESSONS_LIST.length} • {lesson.duration}
        </span>
        <h1 className="font-display font-extrabold text-xl text-[#0B2A4A] mt-1.5">
          {lesson.title}
        </h1>
        <p className="text-sm text-[#5B7183] mt-1">{lesson.summary}</p>
      </div>

      {/* Ready video slot */}
      <div className="zm-card p-5 bg-gradient-to-br from-[#0B2A4A] to-[#1479D1] text-white border-0 flex flex-col items-center justify-center text-center gap-2 min-h-[160px]">
        <div className="w-12 h-12 rounded-full bg-white/15 flex items-center justify-center">
          <PlayCircle className="w-7 h-7 text-white" />
        </div>
        <p className="font-display font-bold text-sm">Vídeo desta aula em breve</p>
        <p className="text-xs text-sky-100/90 max-w-xs">
          Enquanto os vídeos são adicionados, você já tem abaixo o passo a passo completo em texto para aplicar agora.
        </p>
      </div>

      {/* Step-by-step text sections */}
      <div className="space-y-3">
        {lesson.sections.map((sec) => (
          <div key={sec.heading} className="zm-card p-4 space-y-1.5">
            <h2 className="font-display font-bold text-sm text-[#0B2A4A]">{sec.heading}</h2>
            <p className="text-sm text-[#172B3A] leading-relaxed">{sec.body}</p>
          </div>
        ))}
      </div>

      {/* Interactive checklist */}
      <div className="zm-card p-4 space-y-2.5 bg-[#F7FBFF]">
        <h2 className="font-display font-bold text-sm text-[#0B2A4A] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#159947]" />
          Checklist prático desta aula
        </h2>
        <ul className="space-y-2 text-xs text-[#172B3A]">
          {lesson.checklist.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <input type="checkbox" className="w-4 h-4 mt-0.5 accent-[#1479D1] shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {nextLesson && (
        <button
          type="button"
          onClick={() => onSelectLesson(nextLesson.id)}
          className="w-full zm-btn-primary text-sm"
        >
          Próxima aula: {nextLesson.number}. {nextLesson.title}
        </button>
      )}
    </div>
  );
};
