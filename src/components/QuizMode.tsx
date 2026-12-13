import { useMemo, useState } from 'react';
import { AlertTriangle, BookOpen, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_ITEMS } from '../data/quiz';
import { EXAM_QUESTIONS } from '../data/questions';

interface QuizModeProps {
  answers: Record<number, number>;
  onSelectAnswer: (quizId: number, optionIdx: number) => void;
  onResetQuiz: () => void;
  onJumpToQuestion: (questionId: number) => void;
  filterQuestionId: number | null;
  onChangeFilterQuestionId: (questionId: number | null) => void;
}

export function QuizMode({
  answers,
  onSelectAnswer,
  onResetQuiz,
  onJumpToQuestion,
  filterQuestionId,
  onChangeFilterQuestionId,
}: QuizModeProps) {
  const [onlyTraps, setOnlyTraps] = useState(false);

  const visibleItems = useMemo(() => {
    return QUIZ_ITEMS.filter((item) => {
      if (onlyTraps && !item.isTrap) return false;
      if (filterQuestionId !== null && item.questionId !== filterQuestionId) return false;
      return true;
    });
  }, [onlyTraps, filterQuestionId]);

  const answeredCount = visibleItems.filter((item) => answers[item.id] !== undefined).length;
  const correctCount = visibleItems.filter(
    (item) => answers[item.id] === item.correctIndex
  ).length;
  const trapCount = QUIZ_ITEMS.filter((q) => q.isTrap).length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Тренажёр устного зачёта ({QUIZ_ITEMS.length} задач по {EXAM_QUESTIONS.length} билетам)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            По 2–4 проверочных вопроса и задачи на каждый билет: отработка формулировок, расчётов, контрпримеров и ловушек.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-800 tabular-nums">
            Верно: <span className="font-bold text-emerald-700">{correctCount}</span> · Отвечено:{' '}
            {answeredCount} / {visibleItems.length}
          </div>
          {Object.keys(answers).length > 0 && (
            <button
              type="button"
              onClick={onResetQuiz}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Сбросить
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setOnlyTraps(false);
              onChangeFilterQuestionId(null);
            }}
            className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
              !onlyTraps && filterQuestionId === null
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Все задачи ({QUIZ_ITEMS.length})
          </button>
          <button
            type="button"
            onClick={() => setOnlyTraps((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
              onlyTraps
                ? 'bg-amber-600 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            Только ловушки ({trapCount})
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="quiz-ticket-filter" className="text-xs font-semibold text-slate-600">
            Фильтр по билету:
          </label>
          <select
            id="quiz-ticket-filter"
            value={filterQuestionId ?? ''}
            onChange={(e) => {
              const v = e.target.value;
              onChangeFilterQuestionId(v ? Number(v) : null);
            }}
            className="max-w-xs rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-sky-500 focus:outline-none"
          >
            <option value="">Все билеты (1–{EXAM_QUESTIONS.length})</option>
            {EXAM_QUESTIONS.map((q) => {
              const countForQ = QUIZ_ITEMS.filter((item) => item.questionId === q.id).length;
              return (
                <option key={q.id} value={q.id}>
                  Билет №{q.id}: {q.shortTitle} ({countForQ} зад.)
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center space-y-3">
          <p className="text-sm text-slate-600">
            По сочетанию фильтров задач не найдено (например, в этом билете нет задач с пометкой «Ловушка»).
          </p>
          <button
            type="button"
            onClick={() => {
              setOnlyTraps(false);
              onChangeFilterQuestionId(null);
            }}
            className="rounded-md bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Показать все задачи
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleItems.map((item) => {
            const chosen = answers[item.id];
            const hasAnswered = chosen !== undefined;
            const isCorrect = chosen === item.correctIndex;

            return (
              <article
                key={item.id}
                className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <span className="font-mono font-semibold text-sky-700">
                      Задача {item.id} · к билету №{item.questionId}
                    </span>
                    {item.isTrap && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          Ловушка
                        </span>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onJumpToQuestion(item.questionId)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-900"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Открыть билет №{item.questionId}
                  </button>
                </div>

                <h2 className="text-base font-semibold text-slate-900 leading-snug">
                  {item.prompt}
                </h2>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {item.options.map((opt, idx) => {
                    const isThisSelected = chosen === idx;
                    const isThisCorrect = idx === item.correctIndex;

                    let btnClass =
                      'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-sky-400 hover:bg-sky-50/50';
                    if (hasAnswered) {
                      if (isThisCorrect) {
                        btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-medium';
                      } else if (isThisSelected && !isThisCorrect) {
                        btnClass = 'border-rose-400 bg-rose-50 text-rose-950';
                      } else {
                        btnClass = 'border-slate-200 bg-white text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onSelectAnswer(item.id, idx)}
                        className={`flex items-start gap-2.5 rounded-md border p-3 text-left text-sm transition-colors ${btnClass}`}
                      >
                        <span className="mt-0.5 font-mono text-xs font-semibold text-slate-400">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        <span className="leading-snug">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {hasAnswered && (
                  <div
                    className={`rounded-md border p-3.5 text-sm ${
                      isCorrect
                        ? 'border-emerald-200 bg-emerald-50/60 text-emerald-950'
                        : 'border-rose-200 bg-rose-50/60 text-rose-950'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider">
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                          <span>Верно</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-rose-700" aria-hidden="true" />
                          <span>Разбор ошибки</span>
                        </>
                      )}
                    </div>
                    <p className="mt-1.5 leading-relaxed">{item.explanation}</p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
