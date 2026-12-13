import { useEffect, useState } from 'react';
import { EXAM_QUESTIONS, type LabTabId } from './data/questions';
import { Header, type AppSection } from './components/Header';
import { QuestionGuide } from './components/QuestionGuide';
import { SolverLab } from './components/SolverLab';
import { QuizMode } from './components/QuizMode';

const STORAGE_MASTERED = 'nt_exam_mastered_v1';
const STORAGE_QUIZ = 'nt_exam_quiz_v3';

export default function App() {
  const [section, setSection] = useState<AppSection>('questions');
  const [selectedQuestionId, setSelectedQuestionId] = useState<number>(1);
  const [labTab, setLabTab] = useState<LabTabId>('linear');
  const [labPreset, setLabPreset] = useState<Record<string, number | string> | undefined>(undefined);
  const [quizFilterQuestionId, setQuizFilterQuestionId] = useState<number | null>(null);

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
      setSelectedQuestionId(next.id);
      setSection('questions');
    } else {
      setSection('quiz');
    }
  };

  const handleOpenLab = (tab: LabTabId, preset?: Record<string, number | string>) => {
    setLabTab(tab);
    setLabPreset(preset ? { ...preset, _ts: Date.now() } : undefined);
    setSection('lab');
  };

  const handleJumpToQuestion = (questionId: number) => {
    setSelectedQuestionId(questionId);
    setSection('questions');
  };

  const handleOpenQuizForTicket = (questionId: number) => {
    setQuizFilterQuestionId(questionId);
    setSection('quiz');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        activeSection={section}
        onSelectSection={setSection}
        masteredCount={masteredIds.length}
        totalCount={EXAM_QUESTIONS.length}
        onNextUnmastered={handleNextUnmastered}
        onResetProgress={() => setMasteredIds([])}
      />

      <main>
        {section === 'questions' && (
          <QuestionGuide
            selectedId={selectedQuestionId}
            onSelectId={setSelectedQuestionId}
            masteredIds={masteredIds}
            onToggleMastered={handleToggleMastered}
            onOpenLab={handleOpenLab}
            onOpenQuizForTicket={handleOpenQuizForTicket}
          />
        )}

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
