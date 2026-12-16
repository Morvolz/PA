import { CheckCircle2, RotateCcw } from 'lucide-react';

export type AppSection = 'questions' | 'lab' | 'quiz';

interface HeaderProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  masteredCount: number;
  totalCount: number;
  onNextUnmastered: () => void;
  onResetProgress: () => void;
}

export function Header({
  activeSection,
  onSelectSection,
  masteredCount,
  totalCount,
  onNextUnmastered,
  onResetProgress,
}: HeaderProps) {
  const navItems: { id: AppSection; label: string; mobileLabel: string }[] = [
    { id: 'questions', label: `Вопросы 1–${totalCount}`, mobileLabel: 'Билеты' },
    { id: 'lab', label: 'Интерактивная лаборатория', mobileLabel: 'Лаба' },
    { id: 'quiz', label: 'Тренажёр зачёта', mobileLabel: 'Тест' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:gap-8">
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={() => onSelectSection('questions')}
            className="text-left text-base sm:text-lg font-bold tracking-tight text-slate-900 hover:text-sky-700 whitespace-nowrap"
          >
            Теория чисел
          </button>
        </div>

        <nav aria-label="Основная навигация" className="flex items-center gap-1 sm:gap-2">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 rounded-md px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="xl:hidden">{item.mobileLabel}</span>
                <span className="hidden xl:inline">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden md:flex shrink-0 items-center gap-3">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700 tabular-nums">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <span>
              Изучено {masteredCount} / {totalCount}
            </span>
          </div>
          {masteredCount > 0 && (
            <button
              type="button"
              onClick={onResetProgress}
              title="Сбросить отметки изучения"
              aria-label="Сбросить прогресс изучения"
              className="rounded-md border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onNextUnmastered}
            className="whitespace-nowrap shrink-0 rounded-md bg-sky-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-sky-700 transition-colors"
          >
            {masteredCount === totalCount ? 'К тренажёру' : 'Следующий вопрос'}
          </button>
        </div>
      </div>
    </header>
  );
}
