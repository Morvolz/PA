import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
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
import { guideHash, type TicketAnchor } from '../utils/guideLocation';
import { FormulaBlock } from './FormulaBlock';
import { StudyAnswerBody, StudyIntuition, StudyParagraphs, StudySummaryPoint, StudyText } from './StudyReading';

interface QuestionGuideProps {
  selectedId: number;
  review: boolean;
  onSelectView: (review: boolean) => void;
  onSelectId: (id: number, anchor?: TicketAnchor) => void;
  masteredIds: number[];
  onToggleMastered: (id: number) => void;
  onOpenLab: (tab: LabTabId, preset?: Record<string, number | string>) => void;
  onOpenQuizForTicket: (questionId: number) => void;
}

export function QuestionGuide({
  selectedId,
  review,
  onSelectView,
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
  const [reviewModule, setReviewModule] = useState<string | null>(null);
  const mobilePicker = useRef<HTMLButtonElement>(null);
  const ticketIndex = useRef<HTMLElement>(null);
  const ticketList = useRef<HTMLDivElement>(null);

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
  const ticketHash = (id: number, anchor?: TicketAnchor) => guideHash({ section: 'questions', id, anchor });
  const activeReviewModule = reviewModule ?? currentQuestion.moduleId;
  const reviewQuestions = activeReviewModule === 'all'
    ? filteredQuestions
    : filteredQuestions.filter((item) => item.moduleId === activeReviewModule);

  useEffect(() => {
    if (mobileListOpen) ticketIndex.current?.focus({ preventScroll: true });
  }, [mobileListOpen]);

  useEffect(() => {
    const list = ticketList.current;
    const active = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list?.clientHeight || !active) return;
    if (active.offsetTop < list.scrollTop) list.scrollTop = active.offsetTop;
    if (active.offsetTop + active.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = active.offsetTop + active.offsetHeight - list.clientHeight;
    }
  }, [selectedId, mobileListOpen, review, filteredQuestions]);

  function followTicket(event: MouseEvent<HTMLAnchorElement>, id: number, anchor?: TicketAnchor) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    if (anchor === 'prerequisites') setPrereqOpen(true);
    setMobileListOpen(false);
    onSelectId(id, anchor);
  }

  return (
    <div id={guideHash({ section: 'questions', id: currentQuestion.id, review }).slice(1)} className="study-root mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6 lg:py-8">
      <div className="sticky top-14 z-20 -mx-4 mb-2 bg-slate-50 px-4 py-2 sm:top-16 lg:hidden">
        <button
          ref={mobilePicker}
          type="button"
          onClick={() => setMobileListOpen((v) => !v)}
          aria-expanded={mobileListOpen}
          aria-controls="ticket-index"
          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 text-left text-sm font-semibold text-slate-900"
        >
          <span className="min-w-0 truncate">
            Билет {currentQuestion.id} / {totalCount} · {currentQuestion.shortTitle}
          </span>
          {mobileListOpen ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onSelectView(false)}
          aria-pressed={!review}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
            !review
              ? 'bg-slate-900 text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Полный разбор билета
        </button>
        <button
          type="button"
          onClick={() => {
            if (!review) setReviewModule(null);
            onSelectView(true);
          }}
          aria-pressed={review}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
            review
              ? 'bg-sky-700 text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Zap className="h-4 w-4" aria-hidden="true" />
          Шпаргалка перед зачётом
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(16rem,19rem)_minmax(0,1fr)] lg:items-start xl:gap-9">
        {/* Left Navigation Rail */}
        <aside
          id="ticket-index"
          ref={ticketIndex}
          tabIndex={-1}
          className={`${
            mobileListOpen ? 'block' : 'hidden'
          } fixed inset-x-4 top-[7.25rem] z-20 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg sm:top-[7.75rem] lg:sticky lg:inset-x-auto lg:top-20 lg:z-auto lg:block lg:shadow-none`}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && mobileListOpen) {
              setMobileListOpen(false);
              mobilePicker.current?.focus();
            }
          }}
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

          <div ref={ticketList} className="relative max-h-[calc(100dvh-17rem)] divide-y divide-slate-100 overflow-y-auto overscroll-contain lg:max-h-[calc(100dvh-19rem)]">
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
                          <a
                            href={ticketHash(item.id)}
                            onClick={(event) => followTicket(event, item.id)}
                            aria-current={active && !review ? 'page' : undefined}
                            className={`flex w-full items-start gap-3 px-4 py-2.5 text-left text-sm transition-colors ${
                              active && !review
                                ? 'bg-sky-50 text-sky-950 font-semibold'
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs font-mono tabular-nums ${
                                done
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                  : active && !review
                                    ? 'border-sky-600 bg-white text-sky-700'
                                    : 'border-slate-300 bg-white text-slate-500'
                              }`}
                            >
                              {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : item.id}
                            </span>
                            <span className="leading-snug">{item.shortTitle}</span>
                          </a>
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
        {review ? (
          <section className="min-w-0 space-y-4">
            <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
              <h1 tabIndex={-1} className="text-xl font-bold text-slate-900">
                Шпаргалка перед зачётом
              </h1>
              <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
                <label className="w-full text-sm font-medium text-slate-700 sm:w-auto">
                  Раздел курса
                  <select
                    value={activeReviewModule}
                    onChange={(event) => setReviewModule(event.target.value)}
                    className="mt-1 block min-h-11 w-full rounded-md border border-slate-300 bg-white px-2.5 text-slate-900 sm:max-w-sm"
                  >
                    {MODULES.map((module) => <option key={module.id} value={module.id}>{module.title}</option>)}
                    <option value="all">Все разделы</option>
                  </select>
                </label>
                <span className="text-sm text-slate-600" role="status">Показано: {reviewQuestions.length} / {totalCount}</span>
              </div>
            </div>

            {reviewQuestions.length === 0 && (
              <p className="rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-600">
                В этом разделе нет вопросов по текущему фильтру.
              </p>
            )}

            {reviewQuestions.map((item) => {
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
                      <a
                        href={ticketHash(item.id)}
                        onClick={(event) => followTicket(event, item.id)}
                        className="inline-flex items-center gap-1 rounded bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        Полный разбор
                      </a>
                    </div>
                  </div>

                  <h2 className="whitespace-pre-line text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    <StudyText text={item.question} />
                  </h2>

                  <FormulaBlock formula={item.keyFormula} />

                  <ul className="study-prose list-disc space-y-3 pl-5 text-slate-800">
                    {item.quickSummary.map((point) => (
                      <li key={point}><StudySummaryPoint text={point} /></li>
                    ))}
                  </ul>

                  {item.traps.length > 0 && (
                    <div className="rounded border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-xs sm:text-sm text-amber-950">
                      <span className="font-bold">Ловушка: </span>
                      <StudyParagraphs text={item.traps[0]} />
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        ) : (
          <section className="min-w-0 rounded-lg border border-slate-200 bg-white">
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

              <h1 tabIndex={-1} className="mt-3 max-w-[42ch] whitespace-pre-line text-xl font-bold leading-snug tracking-tight text-slate-900 sm:text-[1.75rem]">
                <StudyText text={currentQuestion.question} />
              </h1>

              <div className="mt-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <h2 className="text-sm font-semibold text-slate-900">Главное</h2>
                  <button
                    type="button"
                    onClick={() => onOpenQuizForTicket(currentQuestion.id)}
                    className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-sky-800 hover:underline"
                  >
                    <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Проверить себя в тесте</span>
                  </button>
                </div>

                <FormulaBlock formula={currentQuestion.keyFormula} />

                <details key={currentQuestion.id} className="pt-1 text-slate-800">
                  <summary className="w-fit cursor-pointer py-2 text-sm font-semibold text-sky-900">
                    Краткая форма ответа
                  </summary>
                  <ul className="study-prose list-disc space-y-3 pb-2 pl-5">
                    {currentQuestion.quickSummary.map((point) => (
                      <li key={point}><StudySummaryPoint text={point} /></li>
                    ))}
                  </ul>
                </details>
              </div>

              <nav aria-label="В этом билете" className="mt-4 border-t border-slate-100 pt-4">
                <h2 className="text-sm font-semibold text-slate-900">В этом билете</h2>
                <ul className="mt-1 grid gap-x-5 text-sm sm:grid-cols-2">
                  {currentQuestion.prerequisites.length > 0 && (
                    <li>
                      <a className="study-outline-link" href={ticketHash(currentQuestion.id, 'prerequisites')} onClick={(event) => followTicket(event, currentQuestion.id, 'prerequisites')}>
                        Что нужно знать
                      </a>
                    </li>
                  )}
                  {currentQuestion.sections.map((entry, index) => {
                    const anchor: TicketAnchor = `section-${index + 1}`;
                    return (
                      <li key={entry.title}>
                        <a className="study-outline-link" href={ticketHash(currentQuestion.id, anchor)} onClick={(event) => followTicket(event, currentQuestion.id, anchor)}>
                          <span><StudyText text={entry.title} /></span>
                        </a>
                      </li>
                    );
                  })}
                  {currentQuestion.traps.length > 0 && (
                    <li>
                      <a className="study-outline-link" href={ticketHash(currentQuestion.id, 'traps')} onClick={(event) => followTicket(event, currentQuestion.id, 'traps')}>
                        Ловушки на зачёте
                      </a>
                    </li>
                  )}
                </ul>
              </nav>
            </div>

            {/* Prerequisite Theory Lead-in */}
            {currentQuestion.prerequisites.length > 0 && (
              <div className="border-b border-slate-200 px-5 py-4 sm:px-7">
                <h2 id={`ticket-${currentQuestion.id}-prerequisites`} tabIndex={-1} className="study-anchor">
                  <button
                    type="button"
                    onClick={() => setPrereqOpen((v) => !v)}
                    aria-expanded={prereqOpen}
                    className="flex min-h-11 w-full items-center justify-between gap-2 text-left"
                  >
                    <span className="inline-flex items-center gap-2 text-base font-semibold text-slate-900">
                      <Layers className="h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
                      Что нужно знать ({currentQuestion.prerequisites.length})
                    </span>
                    {prereqOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                    )}
                  </button>
                </h2>

                {prereqOpen && (
                  <div className="mt-3 grid grid-cols-1 divide-y divide-slate-200">
                    {currentQuestion.prerequisites.map((pre) => {
                      const related = EXAM_QUESTIONS.find((item) => item.id === pre.relatedQuestionId);
                      const relatedLink = related && (
                        <a
                          href={ticketHash(related.id)}
                          onClick={(event) => followTicket(event, related.id)}
                          className="study-outline-link inline-flex items-center gap-1 font-medium"
                        >
                          Билет №{related.id} · {related.shortTitle}
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      );

                      return (
                        <article key={pre.term} className="study-prose min-w-0 space-y-3 pb-4 pt-4 first:pt-0">
                          <h3 className="text-base font-semibold leading-snug text-slate-950 sm:text-lg"><StudyText text={pre.term} /></h3>
                          <div className="text-slate-800"><StudyParagraphs text={pre.summary} /></div>
                          <div className="border-l-2 border-slate-300 pl-3 text-slate-700">
                            <p className="font-semibold text-slate-900">На пальцах</p>
                            <StudyParagraphs text={pre.intuition} />
                          </div>
                          {relatedLink && <p className="text-sm">{relatedLink}</p>}
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Detailed Dual-Layer Answer Sections */}
            <div className="divide-y divide-slate-100 p-5 sm:p-7 space-y-6">
              {currentQuestion.sections.map((sec, idx) => (
                <div key={sec.title} className={idx > 0 ? 'pt-6' : ''}>
                  <h2 id={`ticket-${currentQuestion.id}-section-${idx + 1}`} tabIndex={-1} className="study-anchor max-w-[48ch] text-lg font-semibold leading-snug text-slate-900 sm:text-xl">
                    <StudyText text={sec.title} />
                  </h2>

                  <div className="study-prose mt-3 text-slate-800"><StudyAnswerBody body={sec.body} /></div>

                  {sec.formula && <div className="mt-4"><FormulaBlock formula={sec.formula} /></div>}

                  <div className="mt-4 rounded-md border-l-2 border-emerald-400 bg-emerald-50/60 px-4 py-3">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-emerald-950">
                      <Lightbulb className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                      <span>На пальцах</span>
                    </div>
                    <div className="study-prose mt-1 text-slate-800"><StudyIntuition text={sec.intuitive} /></div>
                  </div>

                </div>
              ))}

              {currentQuestion.traps.length > 0 && (
                <div className="pt-6">
                  <div className="rounded-md border-l-2 border-amber-400 bg-amber-50/70 p-4 sm:p-5">
                    <h2 id={`ticket-${currentQuestion.id}-traps`} tabIndex={-1} className="study-anchor flex items-center gap-2 text-sm font-semibold text-amber-950">
                      <AlertTriangle className="h-4 w-4 text-amber-700" aria-hidden="true" />
                      <span>Ловушка на зачёте · на что смотрит преподаватель</span>
                    </h2>
                    <ul className="study-prose mt-2.5 list-disc space-y-2 pl-5 text-amber-950">
                      {currentQuestion.traps.map((trap) => (
                        <li key={trap}><StudyParagraphs text={trap} /></li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-5 py-4 sm:px-7">
              <div className="flex flex-wrap items-center gap-2">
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
