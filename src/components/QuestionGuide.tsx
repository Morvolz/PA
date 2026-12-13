import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  Layers,
  Lightbulb,
  Search,
  Zap,
} from 'lucide-react';
import { EXAM_QUESTIONS, MODULES, type ExamQuestion, type LabTabId } from '../data/questions';

interface QuestionGuideProps {
  selectedId: number;
  onSelectId: (id: number) => void;
  masteredIds: number[];
  onToggleMastered: (id: number) => void;
  onOpenLab: (tab: LabTabId, preset?: Record<string, number | string>) => void;
  onOpenQuizForTicket: (questionId: number) => void;
}

type GuideViewMode = 'full' | 'cram';

export function QuestionGuide({
  selectedId,
  onSelectId,
  masteredIds,
  onToggleMastered,
  onOpenLab,
  onOpenQuizForTicket,
}: QuestionGuideProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const [mobileListOpen, setMobileListOpen] = useState(false);
  const [prereqOpen, setPrereqOpen] = useState(true);
  const [viewMode, setViewMode] = useState<GuideViewMode>('full');

  const totalCount = EXAM_QUESTIONS.length;

  const currentQuestion: ExamQuestion = useMemo(
    () => EXAM_QUESTIONS.find((q) => q.id === selectedId) ?? EXAM_QUESTIONS[0],
    [selectedId]
  );

  const filteredQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return EXAM_QUESTIONS.filter((item) => {
      if (onlyUnmastered && masteredIds.includes(item.id)) return false;
      if (!qLower) return true;
      return (
        item.question.toLowerCase().includes(qLower) ||
        item.shortTitle.toLowerCase().includes(qLower) ||
        item.keyFormula.toLowerCase().includes(qLower) ||
        item.quickSummary.some((line) => line.toLowerCase().includes(qLower)) ||
        String(item.id) === qLower
      );
    });
  }, [searchQuery, onlyUnmastered, masteredIds]);

  const isMastered = masteredIds.includes(currentQuestion.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6 lg:py-8">
      {/* Top View Mode Bar + Mobile Switcher */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="lg:hidden w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setMobileListOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900"
          >
            <span>
              Билет {currentQuestion.id} / {totalCount} · {currentQuestion.shortTitle}
            </span>
            {mobileListOpen ? (
              <ChevronUp className="h-4 w-4 text-slate-500" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('full')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
              viewMode === 'full'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Полный разбор билета
          </button>
          <button
            type="button"
            onClick={() => setViewMode('cram')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
              viewMode === 'cram'
                ? 'bg-sky-700 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Zap className="h-4 w-4" aria-hidden="true" />
            Шпаргалка перед зачётом ({filteredQuestions.length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Navigation Rail */}
        <aside
          className={`${
            mobileListOpen ? 'block' : 'hidden'
          } lg:block lg:col-span-4 rounded-lg border border-slate-200 bg-white`}
        >
          <div className="border-b border-slate-200 p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-sm font-semibold text-slate-900">
                Билеты к зачёту (1–{totalCount})
              </h2>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {masteredIds.length} из {totalCount}
              </span>
            </div>

            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <label htmlFor="question-search" className="sr-only">
                Поиск по вопросам
              </label>
              <input
                id="question-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Найти тему, RSA, код, формулу..."
                className="w-full rounded-md border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyUnmastered(false)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  !onlyUnmastered
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Все вопросы
              </button>
              <button
                type="button"
                onClick={() => setOnlyUnmastered(true)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  onlyUnmastered
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Ещё не изучены ({totalCount - masteredIds.length})
              </button>
            </div>
          </div>

          <div className="max-h-[420px] lg:max-h-[calc(100vh-18rem)] overflow-y-auto divide-y divide-slate-100">
            {MODULES.map((mod) => {
              const items = filteredQuestions.filter((q) => q.moduleId === mod.id);
              if (items.length === 0) return null;
              return (
                <div key={mod.id} className="py-2">
                  <div className="px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {mod.title} · {mod.range}
                  </div>
                  <ul>
                    {items.map((item) => {
                      const active = item.id === currentQuestion.id;
                      const done = masteredIds.includes(item.id);
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectId(item.id);
                              setMobileListOpen(false);
                              if (viewMode === 'cram') {
                                setViewMode('full');
                              }
                            }}
                            className={`flex w-full items-start gap-3 px-4 py-2.5 text-left text-sm transition-colors ${
                              active && viewMode === 'full'
                                ? 'bg-sky-50 text-sky-950 font-semibold'
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs font-mono tabular-nums ${
                                done
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                  : active && viewMode === 'full'
                                    ? 'border-sky-600 bg-white text-sky-700'
                                    : 'border-slate-300 bg-white text-slate-500'
                              }`}
                            >
                              {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : item.id}
                            </span>
                            <span className="leading-snug">{item.shortTitle}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
            {filteredQuestions.length === 0 && (
              <div className="p-6 text-center text-sm text-slate-500">
                По текущему фильтру вопросов нет.
              </div>
            )}
          </div>
        </aside>

        {/* Main Exam Answer Workspace */}
        {viewMode === 'cram' ? (
          <section className="lg:col-span-8 space-y-4">
            <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                    Шпаргалка перед зачётом · быстрый повтор всех билетов
                  </h1>
                  <p className="mt-0.5 text-sm text-slate-600">
                    Только суть каждого вопроса: главная формула, ключевые тезисы ответа и ловушки преподавателя.
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-sky-800">
                  Показано: {filteredQuestions.length} / {totalCount}
                </span>
              </div>
            </div>

            {filteredQuestions.map((item) => {
              const done = masteredIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  className="rounded-lg border border-slate-200 bg-white p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                      <span className="font-mono font-bold text-sky-700">Билет №{item.id}</span>
                      <span>·</span>
                      <span>{item.moduleTitle}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleMastered(item.id)}
                        className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-semibold transition-colors ${
                          done
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                        {done ? 'Изучено' : 'Отметить'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenQuizForTicket(item.id)}
                        className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <CheckSquare className="h-3 w-3" aria-hidden="true" />
                        Тест
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectId(item.id);
                          setViewMode('full');
                        }}
                        className="inline-flex items-center gap-1 rounded bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        Полный разбор
                      </button>
                    </div>
                  </div>

                  <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    {item.question}
                  </h2>

                  <div className="rounded border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 font-mono text-xs sm:text-sm font-semibold text-slate-900 break-words">
                    {item.keyFormula}
                  </div>

                  <ul className="space-y-1.5 text-sm leading-relaxed text-slate-800">
                    {item.quickSummary.map((point) => (
                      <li key={point} className="flex gap-2">
                        <span className="font-mono font-bold text-sky-700">•</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  {item.traps.length > 0 && (
                    <div className="rounded border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-xs sm:text-sm text-amber-950">
                      <span className="font-bold">Ловушка: </span>
                      {item.traps[0]}
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        ) : (
          <section className="lg:col-span-8 rounded-lg border border-slate-200 bg-white">
            <div className="border-b border-slate-200 p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                  <span className="font-mono font-semibold text-sky-700">
                    Вопрос {currentQuestion.id} / {totalCount}
                  </span>
                  <span>·</span>
                  <span>{currentQuestion.moduleTitle}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 text-slate-600">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    {currentQuestion.textbookRef}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleMastered(currentQuestion.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isMastered
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  {isMastered ? 'Изучено' : 'Отметить изученным'}
                </button>
              </div>

              <h1 className="mt-3 text-xl sm:text-2xl font-bold leading-snug text-slate-900">
                {currentQuestion.question}
              </h1>

              {/* Enlarged Quick Summary / Pre-Exam Review Card */}
              <div className="mt-5 rounded-lg border border-sky-200 bg-sky-50/75 p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-900">
                    <Zap className="h-4 w-4 text-sky-700" aria-hidden="true" />
                    <span>Краткая форма ответа · повторить перед зачётом</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenQuizForTicket(currentQuestion.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sky-800 hover:text-sky-950"
                  >
                    <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Проверить себя в тесте</span>
                  </button>
                </div>

                <div className="rounded-md border border-sky-200 bg-white px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 break-words">
                  {currentQuestion.keyFormula}
                </div>

                <ul className="space-y-2 text-sm leading-relaxed text-slate-800">
                  {currentQuestion.quickSummary.map((point) => (
                    <li key={point} className="flex gap-2.5">
                      <span className="mt-0.5 font-mono font-bold text-sky-700">→</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Prerequisite Theory Lead-in */}
            {currentQuestion.prerequisites.length > 0 && (
              <div className="border-b border-slate-200 bg-slate-50/60 px-5 py-4 sm:px-7">
                <button
                  type="button"
                  onClick={() => setPrereqOpen((v) => !v)}
                  aria-expanded={prereqOpen}
                  className="flex w-full items-center justify-between gap-2 text-left"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                    <Layers className="h-4 w-4 text-sky-700" aria-hidden="true" />
                    <span>
                      Подводка к теории · что нужно знать до этого вопроса (
                      {currentQuestion.prerequisites.length})
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <span>{prereqOpen ? 'Свернуть' : 'Развернуть'}</span>
                    {prereqOpen ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {prereqOpen && (
                  <div className="mt-3 grid grid-cols-1 gap-3">
                    {currentQuestion.prerequisites.map((pre) => (
                      <div
                        key={pre.term}
                        className="rounded-md border border-slate-200 bg-white p-3.5 sm:p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h2 className="text-sm font-semibold text-slate-900">{pre.term}</h2>
                          {pre.relatedQuestionId !== undefined && (
                            <button
                              type="button"
                              onClick={() => onSelectId(pre.relatedQuestionId!)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-900"
                            >
                              <span>Повторить вопрос №{pre.relatedQuestionId}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                        <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-700">
                          {pre.summary}
                        </p>
                        <p className="mt-2 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm leading-relaxed text-slate-800">
                          <span className="font-semibold text-slate-900">На пальцах: </span>
                          {pre.intuition}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Detailed Dual-Layer Answer Sections */}
            <div className="divide-y divide-slate-100 p-5 sm:p-7 space-y-6">
              {currentQuestion.sections.map((sec, idx) => (
                <div key={sec.title} className={idx > 0 ? 'pt-6' : ''}>
                  <h3 className="text-base sm:text-lg font-semibold text-slate-900">{sec.title}</h3>

                  <div className="mt-2.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Формально (как отвечать на зачёте)
                    </div>
                    <p className="mt-1 whitespace-pre-line text-sm sm:text-[15px] leading-relaxed text-slate-800">
                      {sec.body}
                    </p>
                  </div>

                  <div className="mt-3 rounded-md border border-emerald-200 bg-emerald-50/50 px-4 py-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-900">
                      <Lightbulb className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                      <span>На пальцах (смысл и интуиция)</span>
                    </div>
                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-800">
                      {sec.intuitive}
                    </p>
                  </div>

                  {sec.formula && (
                    <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-md border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-sm text-slate-900">
                      {sec.formula}
                    </pre>
                  )}
                </div>
              ))}

              {currentQuestion.traps.length > 0 && (
                <div className="pt-6">
                  <div className="rounded-md border border-amber-300 bg-amber-50/70 p-4 sm:p-5">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900">
                      <AlertTriangle className="h-4 w-4 text-amber-700" aria-hidden="true" />
                      <span>Ловушка на зачёте · на что смотрит преподаватель</span>
                    </div>
                    <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-amber-950">
                      {currentQuestion.traps.map((trap) => (
                        <li key={trap} className="flex gap-2">
                          <span className="font-mono text-amber-700">•</span>
                          <span>{trap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-5 py-4 sm:px-7">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentQuestion.id <= 1}
                  onClick={() => onSelectId(currentQuestion.id - 1)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Предыдущий
                </button>
                <button
                  type="button"
                  disabled={currentQuestion.id >= totalCount}
                  onClick={() => onSelectId(currentQuestion.id + 1)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none"
                >
                  Следующий
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenQuizForTicket(currentQuestion.id)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 transition-colors"
                >
                  <CheckSquare className="h-4 w-4 text-sky-700" aria-hidden="true" />
                  Тест по билету №{currentQuestion.id}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenLab(currentQuestion.labLink.tab, currentQuestion.labLink.preset)
                  }
                  className="inline-flex items-center gap-2 rounded-md bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 transition-colors"
                >
                  <FlaskConical className="h-4 w-4" aria-hidden="true" />
                  {currentQuestion.labLink.label}
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
