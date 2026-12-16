import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { EXAM_QUESTIONS, type LabTabId } from './data/questions';
import { Header, type AppSection } from './components/Header';
import { QuestionGuide } from './components/QuestionGuide';
import { SolverLab } from './components/SolverLab';
import { QuizMode } from './components/QuizMode';
import { guideHash, readGuideLocation, type GuideLocation, type TicketAnchor } from './utils/guideLocation';

const STORAGE_MASTERED = 'nt_exam_mastered_v1';
const STORAGE_QUIZ = 'nt_exam_quiz_v3';

type TicketLocation = Extract<GuideLocation, { section: 'questions' }>;

export default function App() {
  const [page, setPage] = useState<{ location: GuideLocation; scrollY?: number; moveFocus?: boolean }>(() => ({
    location: readGuideLocation(window.location.hash),
  }));
  const { location } = page;
  const { section } = location;
  const [lastTicket, setLastTicket] = useState<TicketLocation>(section === 'questions' ? location : { section: 'questions', id: 1 });
  const ticket = section === 'questions' ? location : lastTicket;
  const entryKey = useRef<string>(history.state?.guideKey ?? Math.random().toString(36));
  const activeHash = useRef(window.location.hash);
  const scrollPositions = useRef(new Map<string, number>());
  const [labTab, setLabTab] = useState<LabTabId>('linear');
  const [labPreset, setLabPreset] = useState<Record<string, number | string> | undefined>(undefined);
  const [quizFilterQuestionId, setQuizFilterQuestionId] = useState<number | null>(null);

  useEffect(() => {
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    history.replaceState({ ...history.state, guideKey: entryKey.current }, '');
    const rememberScroll = () => scrollPositions.current.set(entryKey.current, window.scrollY);
    const restorePage = () => {
      const { hash } = window.location;
      const nextKey = history.state?.guideKey;
      if (hash === activeHash.current && nextKey === entryKey.current) return;
      rememberScroll();
      entryKey.current = nextKey ?? Math.random().toString(36);
      activeHash.current = hash;
      if (!nextKey) history.replaceState({ ...history.state, guideKey: entryKey.current }, '');
      const location = readGuideLocation(hash);
      if (location.section === 'questions') setLastTicket(location);
      setPage({ location, scrollY: scrollPositions.current.get(entryKey.current) });
    };
    window.addEventListener('popstate', restorePage);
    window.addEventListener('hashchange', restorePage);
    return () => {
      window.removeEventListener('popstate', restorePage);
      window.removeEventListener('hashchange', restorePage);
      history.scrollRestoration = previousRestoration;
    };
  }, []);

  useLayoutEffect(() => {
    if (page.scrollY !== undefined) {
      window.scrollTo(0, page.scrollY);
      return;
    }
    const { location } = page;
    const destination = document.getElementById(guideHash(location).slice(1));
    const isAnchor = location.section === 'questions' && location.anchor;
    if (page.moveFocus) {
      const heading = isAnchor ? destination : destination?.querySelector<HTMLElement>('h1');
      heading?.focus({ preventScroll: true });
    }
    if (destination && isAnchor) {
      destination.scrollIntoView({ block: 'start' });
    } else {
      window.scrollTo(0, 0);
    }
  }, [page]);

  const navigate = (location: GuideLocation) => {
    const hash = guideHash(location);
    if (hash !== window.location.hash) {
      scrollPositions.current.set(entryKey.current, window.scrollY);
      entryKey.current = Math.random().toString(36);
      history.pushState({ guideKey: entryKey.current }, '', hash);
      activeHash.current = hash;
    }
    if (location.section === 'questions') setLastTicket(location);
    setPage({ location, moveFocus: true });
  };

  const handleSelectSection = (section: AppSection) => {
    if (section !== location.section) {
      navigate(section === 'questions' ? lastTicket : { section });
    }
  };

  const [masteredIds, setMasteredIds] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_MASTERED);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number') : [];
    } catch {
      return [];
    }
  });

  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_QUIZ);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MASTERED, JSON.stringify(masteredIds));
    } catch {
      // ignore storage quota errors
    }
  }, [masteredIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_QUIZ, JSON.stringify(quizAnswers));
    } catch {
      // ignore storage quota errors
    }
  }, [quizAnswers]);

  const handleToggleMastered = (id: number) => {
    setMasteredIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleNextUnmastered = () => {
    const next = EXAM_QUESTIONS.find((q) => !masteredIds.includes(q.id));
    if (next) {
      navigate({ section: 'questions', id: next.id });
    } else {
      navigate({ section: 'quiz' });
    }
  };

  const handleOpenLab = (tab: LabTabId, preset?: Record<string, number | string>) => {
    setLabTab(tab);
    setLabPreset(preset ? { ...preset, _ts: Date.now() } : undefined);
    navigate({ section: 'lab' });
  };

  const handleJumpToQuestion = (id: number, anchor?: TicketAnchor) => {
    navigate({ section: 'questions', id, anchor });
  };

  const handleOpenQuizForTicket = (questionId: number) => {
    setQuizFilterQuestionId(questionId);
    navigate({ section: 'quiz' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        activeSection={section}
        onSelectSection={handleSelectSection}
        masteredCount={masteredIds.length}
        totalCount={EXAM_QUESTIONS.length}
        onNextUnmastered={handleNextUnmastered}
        onResetProgress={() => setMasteredIds([])}
      />

      <main>
        <div hidden={section !== 'questions'}>
          <QuestionGuide
            selectedId={ticket.id}
            review={ticket.review === true}
            onSelectView={(review) => navigate({ section: 'questions', id: ticket.id, review })}
            onSelectId={handleJumpToQuestion}
            masteredIds={masteredIds}
            onToggleMastered={handleToggleMastered}
            onOpenLab={handleOpenLab}
            onOpenQuizForTicket={handleOpenQuizForTicket}
          />
        </div>

        {section === 'lab' && (
          <SolverLab
            activeTab={labTab}
            onSelectTab={(tab) => {
              setLabTab(tab);
              setLabPreset(undefined);
            }}
            preset={labPreset}
          />
        )}

        {section === 'quiz' && (
          <QuizMode
            answers={quizAnswers}
            onSelectAnswer={(qId, optIdx) =>
              setQuizAnswers((prev) => ({ ...prev, [qId]: optIdx }))
            }
            onResetQuiz={() => setQuizAnswers({})}
            onJumpToQuestion={handleJumpToQuestion}
            filterQuestionId={quizFilterQuestionId}
            onChangeFilterQuestionId={setQuizFilterQuestionId}
          />
        )}
      </main>
    </div>
  );
}
