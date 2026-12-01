import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Filter,
  Flame,
  Layers,
  Lock,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  Trash2,
  XCircle,
  ArrowLeft,
  ArrowRight
} from 'lucide-react';
import {
  CategoryType,
  Chapter,
  QuizPracticeMode,
  QuizQuestion,
  QuizSessionRecord,
  UserQuizProgress
} from '../../types';
import { GoogleMark } from '../auth/LoginPromptModal';
import type { SignedInUser } from '../../lib/authContext';

const CATEGORIES: CategoryType[] = [
  'Foundations',
  'Core Distributed Systems',
  'Storage & Data',
  'Real-World Scale Systems',
  'Advanced Infrastructure'
];

type DifficultyFilter = 'All' | 'Easy' | 'Medium' | 'Hard';

interface ActiveQuizState {
  mode: QuizPracticeMode;
  label: string;
  questions: QuizQuestion[];
  currentIdx: number;
  answers: Record<string, { selectedIndex: number; isCorrect: boolean }>;
  startedAtMs: number;
  isFinished: boolean;
  durationSec: number;
}

interface QuizSectionProps {
  chapters: Chapter[];
  questions: QuizQuestion[];
  user: SignedInUser | null;
  authReady: boolean;
  progress: UserQuizProgress;
  progressLoading: boolean;
  progressError: string | null;
  isSavingProgress: boolean;
  selectedCategory: string;
  selectedDifficulty: DifficultyFilter;
  onCategoryChange: (category: string) => void;
  onDifficultyChange: (difficulty: DifficultyFilter) => void;
  onRequireLogin: (reason?: string) => void;
  onRecordAnswer: (questionId: string, selectedIndex: number, isCorrect: boolean) => Promise<void>;
  onRecordSession: (session: QuizSessionRecord, masteredChapterId?: number) => Promise<void>;
  onResetProgress: () => Promise<void>;
  onOpenChapter: (chapterId: number) => void;
  onBackToManual: () => void;
}

const shuffleArray = <T,>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const difficultyBadgeClass = (difficulty: QuizQuestion['difficulty']) => {
  switch (difficulty) {
    case 'Easy':
      return 'badge-emerald';
    case 'Medium':
      return 'badge-cyan';
    case 'Hard':
      return 'badge-rose';
  }
};

export const QuizSection: React.FC<QuizSectionProps> = ({
  chapters,
  questions,
  user,
  authReady,
  progress,
  progressLoading,
  progressError,
  isSavingProgress,
  selectedCategory,
  selectedDifficulty,
  onCategoryChange,
  onDifficultyChange,
  onRequireLogin,
  onRecordAnswer,
  onRecordSession,
  onResetProgress,
  onOpenChapter,
  onBackToManual
}) => {
  const [chapterSearch, setChapterSearch] = useState('');
  const [questionCountLimit, setQuestionCountLimit] = useState<number | 'all'>(15);
  const [shuffleOrder, setShuffleOrder] = useState<boolean>(true);
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizState | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const chapterMap = useMemo(() => {
    const map = new Map<number, Chapter>();
    chapters.forEach(ch => map.set(ch.id, ch));
    return map;
  }, [chapters]);

  // Overall Stats derived from user's saved progress
  const stats = useMemo(() => {
    const entries = Object.values(progress.questionProgress);
    const totalQuestions = questions.length;
    const masteredCount = questions.filter(q => progress.questionProgress[q.id]?.mastered).length;
    const attemptedCount = entries.length;
    const totalAttempts = entries.reduce((sum, e) => sum + e.attempts, 0);
    const totalCorrect = entries.reduce((sum, e) => sum + e.correctCount, 0);
    const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

    const chaptersCovered = chapters.filter(ch => {
      const chQuestions = questions.filter(q => q.chapterId === ch.id);
      return chQuestions.some(q => progress.questionProgress[q.id]?.mastered);
    }).length;

    const missedQuestions = questions.filter(q => {
      const p = progress.questionProgress[q.id];
      return p && !p.mastered;
    });

    const unmasteredQuestions = questions.filter(q => !progress.questionProgress[q.id]?.mastered);

    return {
      totalQuestions,
      masteredCount,
      masteredPercent: totalQuestions > 0 ? Math.round((masteredCount / totalQuestions) * 100) : 0,
      attemptedCount,
      accuracy,
      chaptersCovered,
      missedCount: missedQuestions.length,
      unmasteredCount: unmasteredQuestions.length,
      sessionsCount: progress.sessions.length
    };
  }, [chapters, progress, questions]);

  // Category-level mastery summary
  const categoryStats = useMemo(() => {
    return CATEGORIES.map(cat => {
      const catChapters = chapters.filter(c => c.category === cat);
      const catChapterIds = new Set(catChapters.map(c => c.id));
      const catQuestions = questions.filter(q => catChapterIds.has(q.chapterId));
      const mastered = catQuestions.filter(q => progress.questionProgress[q.id]?.mastered).length;
      return {
        category: cat,
        chapterCount: catChapters.length,
        questionCount: catQuestions.length,
        mastered,
        percent: catQuestions.length > 0 ? Math.round((mastered / catQuestions.length) * 100) : 0
      };
    });
  }, [chapters, progress.questionProgress, questions]);

  // Filtered Chapters for the 28-chapter matrix
  const filteredChapters = useMemo(() => {
    return chapters.filter(ch => {
      const matchesCat = selectedCategory === 'All' || ch.category === selectedCategory;
      const q = chapterSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        ch.title.toLowerCase().includes(q) ||
        ch.number.includes(q) ||
        ch.summary.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [chapters, chapterSearch, selectedCategory]);

  // Live timer while quiz is active
  useEffect(() => {
    if (!activeQuiz || activeQuiz.isFinished) return;
    const timer = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - activeQuiz.startedAtMs) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeQuiz]);

  const startQuizSession = (
    mode: QuizPracticeMode,
    label: string,
    pool: QuizQuestion[],
    applyLimit = true,
    respectDifficultyFilter = true
  ) => {
    if (!user) {
      onRequireLogin(`Sign in with Google to start "${label}" and save your quiz progress to your account.`);
      return;
    }

    const filteredByDifficulty =
      !respectDifficultyFilter || selectedDifficulty === 'All'
        ? pool
        : pool.filter(q => q.difficulty === selectedDifficulty);

    const source = filteredByDifficulty.length > 0 ? filteredByDifficulty : pool;
    if (source.length === 0) return;

    const ordered = shuffleOrder ? shuffleArray(source) : [...source];
    const finalQuestions =
      applyLimit && questionCountLimit !== 'all' ? ordered.slice(0, questionCountLimit) : ordered;

    setElapsedSec(0);
    setActiveQuiz({
      mode,
      label,
      questions: finalQuestions,
      currentIdx: 0,
      answers: {},
      startedAtMs: Date.now(),
      isFinished: false,
      durationSec: 0
    });
  };

  const handleStart28ChapterBlitz = () => {
    if (!user) {
      onRequireLogin('Sign in with Google to start the 28-Chapter Blitz and save your progress.');
      return;
    }

    const picked = chapters
      .map(ch => {
        const chPool = questions.filter(q => q.chapterId === ch.id);
        if (chPool.length === 0) return null;
        const diffPool =
          selectedDifficulty === 'All'
            ? chPool
            : chPool.filter(q => q.difficulty === selectedDifficulty);
        const candidates = diffPool.length > 0 ? diffPool : chPool;

        // Prefer missed, then unattempted, then remaining
        const unmastered = candidates.filter(q => !progress.questionProgress[q.id]?.mastered);
        const preferred = unmastered.length > 0 ? unmastered : candidates;
        const idx = shuffleOrder ? Math.floor(Math.random() * preferred.length) : 0;
        return preferred[idx];
      })
      .filter((q): q is QuizQuestion => q !== null);

    const ordered = shuffleOrder ? shuffleArray(picked) : picked;
    setElapsedSec(0);
    setActiveQuiz({
      mode: 'full',
      label: `28-Chapter Blitz (${ordered.length}Q)`,
      questions: ordered,
      currentIdx: 0,
      answers: {},
      startedAtMs: Date.now(),
      isFinished: false,
      durationSec: 0
    });
  };

  const handleStartFullMock = (countOverride?: number | 'all') => {
    const filteredByCat =
      selectedCategory === 'All'
        ? questions
        : questions.filter(q => chapterMap.get(q.chapterId)?.category === selectedCategory);

    if (!user) {
      onRequireLogin('Sign in with Google to practice the full system design quiz and save your progress.');
      return;
    }

    const filteredByDiff =
      selectedDifficulty === 'All'
        ? filteredByCat
        : filteredByCat.filter(q => q.difficulty === selectedDifficulty);

    const source = filteredByDiff.length > 0 ? filteredByDiff : filteredByCat;
    const ordered = shuffleOrder ? shuffleArray(source) : [...source];
    const limit = countOverride ?? questionCountLimit;
    const finalQuestions = limit === 'all' ? ordered : ordered.slice(0, limit);

    const labelParts = [
      selectedCategory === 'All' ? 'Full Curriculum' : selectedCategory,
      selectedDifficulty !== 'All' ? selectedDifficulty : null,
      `${finalQuestions.length}Q`
    ].filter(Boolean);

    setElapsedSec(0);
    setActiveQuiz({
      mode: selectedCategory === 'All' ? 'full' : 'category',
      label: labelParts.join(' · '),
      questions: finalQuestions,
      currentIdx: 0,
      answers: {},
      startedAtMs: Date.now(),
      isFinished: false,
      durationSec: 0
    });
  };

  const handleStartSmartReview = () => {
    const missedFirst = questions.filter(q => {
      const p = progress.questionProgress[q.id];
      return p && !p.mastered;
    });
    const unattempted = questions.filter(q => !progress.questionProgress[q.id]);
    const pool = missedFirst.length > 0 ? [...missedFirst, ...unattempted] : unattempted;
    const fallbackPool = pool.length > 0 ? pool : questions;

    startQuizSession(
      'missed',
      missedFirst.length > 0 ? 'Weak Spots & Unmastered Drill' : 'Unanswered Topics Drill',
      fallbackPool,
      true,
      false
    );
  };

  const handleStartChapterQuiz = (chapter: Chapter) => {
    const pool = questions.filter(q => q.chapterId === chapter.id);
    startQuizSession('chapter', `Ch ${chapter.number}: ${chapter.title}`, pool, false, false);
  };

  const currentQuestion = activeQuiz ? activeQuiz.questions[activeQuiz.currentIdx] : null;
  const currentAnswer = activeQuiz && currentQuestion ? activeQuiz.answers[currentQuestion.id] : undefined;

  const handleSelectOption = useCallback((optionIndex: number) => {
    if (!activeQuiz || !currentQuestion || currentAnswer) return;
    const isCorrect = optionIndex === currentQuestion.correctIndex;

    setActiveQuiz(prev => {
      if (!prev) return null;
      return {
        ...prev,
        answers: {
          ...prev.answers,
          [currentQuestion.id]: { selectedIndex: optionIndex, isCorrect }
        }
      };
    });

    void onRecordAnswer(currentQuestion.id, optionIndex, isCorrect);
  }, [activeQuiz, currentAnswer, currentQuestion, onRecordAnswer]);

  const handleNextOrFinish = useCallback(() => {
    if (!activeQuiz) return;

    if (activeQuiz.currentIdx + 1 < activeQuiz.questions.length) {
      setActiveQuiz(prev => (prev ? { ...prev, currentIdx: prev.currentIdx + 1 } : null));
      return;
    }

    const durationSec = Math.max(1, Math.floor((Date.now() - activeQuiz.startedAtMs) / 1000));
    const totalQuestions = activeQuiz.questions.length;
    const correctCount = activeQuiz.questions.filter(q => activeQuiz.answers[q.id]?.isCorrect).length;
    const scorePercent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const chapterIds = Array.from(new Set(activeQuiz.questions.map(q => q.chapterId)));

    const session: QuizSessionRecord = {
      id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mode: activeQuiz.mode,
      label: activeQuiz.label,
      totalQuestions,
      correctCount,
      scorePercent,
      durationSec,
      chapterIds,
      completedAt: new Date().toISOString()
    };

    const masteredChapterId =
      activeQuiz.mode === 'chapter' && chapterIds.length === 1 && scorePercent >= 75
        ? chapterIds[0]
        : undefined;

    setActiveQuiz(prev => (prev ? { ...prev, isFinished: true, durationSec } : null));

    if (scorePercent >= 70) {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 }
      });
    }

    void onRecordSession(session, masteredChapterId);
  }, [activeQuiz, onRecordSession]);

  const keyHandlerRef = useRef<(event: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    keyHandlerRef.current = (event: KeyboardEvent) => {
      if (!activeQuiz || activeQuiz.isFinished || !currentQuestion) return;
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (!currentAnswer && ['1', '2', '3', '4'].includes(event.key)) {
        const idx = Number(event.key) - 1;
        if (idx < currentQuestion.options.length) {
          handleSelectOption(idx);
        }
      } else if (currentAnswer && event.key === 'Enter') {
        event.preventDefault();
        handleNextOrFinish();
      }
    };
  });

  // Keyboard shortcuts (1-4 to pick option, Enter for next)
  const isQuizActive = Boolean(activeQuiz && !activeQuiz.isFinished);
  useEffect(() => {
    if (!isQuizActive) return;
    const onKeyDown = (event: KeyboardEvent) => keyHandlerRef.current(event);
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isQuizActive]);

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${mins}:${rem.toString().padStart(2, '0')}`;
  };

  // =========================================================================
  // ACTIVE QUIZ RUNNER & RESULTS VIEW
  // =========================================================================
  if (activeQuiz && currentQuestion) {
    const answeredCount = Object.keys(activeQuiz.answers).length;
    const correctSoFar = activeQuiz.questions.filter(q => activeQuiz.answers[q.id]?.isCorrect).length;
    const currentChapter = chapterMap.get(currentQuestion.chapterId);

    if (activeQuiz.isFinished) {
      const scorePercent = Math.round((correctSoFar / activeQuiz.questions.length) * 100);
      const missedInRun = activeQuiz.questions.filter(q => !activeQuiz.answers[q.id]?.isCorrect);

      return (
        <div className="flex-1 h-full overflow-y-auto bg-space">
          <div className="max-w-[980px] mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col gap-6">
            <div className="bg-card border border-border-active p-6 sm:p-8 flex flex-col items-center text-center gap-4">
              <div className="w-14 h-14 border border-border-active bg-surface flex items-center justify-center text-cyan">
                <Award size={30} />
              </div>
              <div className="font-mono text-[11px] uppercase tracking-widest text-cyan font-bold">
                Session Complete · {activeQuiz.label}
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-text-primary leading-none">
                {correctSoFar} / {activeQuiz.questions.length} Correct ({scorePercent}%)
              </h2>
              <p className="text-sm text-text-secondary max-w-xl">
                {scorePercent >= 80
                  ? 'Strong architectural command. Your mastered questions and session score are saved to your account.'
                  : 'Good run! Review the explanations below and retry missed topics to lock in mastery.'}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2 font-mono text-xs text-text-muted">
                <span className="px-3 py-1.5 bg-surface border border-border-glass">
                  TIME: {formatDuration(activeQuiz.durationSec)}
                </span>
                <span className="px-3 py-1.5 bg-surface border border-border-glass">
                  SAVED TO ACCOUNT
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                {missedInRun.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-accent cursor-pointer"
                    onClick={() =>
                      startQuizSession(
                        'missed',
                        `Retry Missed (${missedInRun.length}Q)`,
                        missedInRun,
                        false,
                        false
                      )
                    }
                  >
                    <RotateCcw size={15} /> Retry {missedInRun.length} Missed
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-primary cursor-pointer"
                  onClick={() =>
                    startQuizSession(activeQuiz.mode, activeQuiz.label, activeQuiz.questions, false, false)
                  }
                >
                  <Play size={15} /> Practice Again
                </button>
                <button
                  type="button"
                  className="btn btn-secondary cursor-pointer"
                  onClick={() => setActiveQuiz(null)}
                >
                  <ArrowLeft size={15} /> Back to Quiz Hub
                </button>
              </div>
            </div>

            {/* Detailed Question-by-Question Review */}
            <div className="flex flex-col gap-3">
              <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-text-muted">
                Detailed Question Review ({activeQuiz.questions.length})
              </h3>
              {activeQuiz.questions.map((q, idx) => {
                const ans = activeQuiz.answers[q.id];
                const ch = chapterMap.get(q.chapterId);
                const isCorrect = ans?.isCorrect;
                return (
                  <div
                    key={q.id}
                    className={`bg-card border p-4 sm:p-5 flex flex-col gap-2.5 ${
                      isCorrect ? 'border-emerald/40' : 'border-rose/50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-text-muted">
                          Q{idx + 1}
                        </span>
                        {ch && (
                          <button
                            type="button"
                            onClick={() => onOpenChapter(ch.id)}
                            className="font-mono text-[11px] text-cyan hover:underline cursor-pointer bg-transparent border-0 p-0"
                          >
                            Ch {ch.number}: {ch.title}
                          </button>
                        )}
                        <span className={`badge ${difficultyBadgeClass(q.difficulty)}`}>
                          {q.difficulty}
                        </span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase ${
                          isCorrect ? 'text-emerald' : 'text-rose'
                        }`}
                      >
                        {isCorrect ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                        {isCorrect ? 'Correct' : 'Missed'}
                      </span>
                    </div>

                    <div className="text-sm font-semibold text-text-primary leading-snug">
                      {q.question}
                    </div>

                    {!isCorrect && ans && (
                      <div className="text-xs text-rose font-mono">
                        Your answer: {q.options[ans.selectedIndex]}
                      </div>
                    )}
                    <div className="text-xs text-emerald font-mono">
                      Correct answer: {q.options[q.correctIndex]}
                    </div>
                    <div className="text-xs text-text-secondary bg-surface border-l-2 border-cyan px-3 py-2 leading-relaxed">
                      {q.explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    const progressPct = Math.round(((activeQuiz.currentIdx + (currentAnswer ? 1 : 0)) / activeQuiz.questions.length) * 100);

    return (
      <div className="flex-1 h-full overflow-y-auto bg-space">
        <div className="max-w-[880px] mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col gap-5">
          {/* Top Runner Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border-subtle">
            <button
              type="button"
              className="btn btn-secondary btn-sm cursor-pointer"
              onClick={() => setActiveQuiz(null)}
            >
              <ArrowLeft size={14} /> Exit Quiz
            </button>

            <div className="font-mono text-xs text-text-secondary truncate max-w-[360px]">
              {activeQuiz.label}
            </div>

            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-surface border border-border-glass text-text-secondary">
                <Clock size={13} className="text-cyan" />
                {formatDuration(elapsedSec)}
              </span>
              <span className="px-2.5 py-1 bg-surface border border-border-glass text-text-primary font-bold">
                Score: {correctSoFar}/{answeredCount || activeQuiz.questions.length}
              </span>
            </div>
          </div>

          {/* Progress Bar + Question Dots */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between font-mono text-[11px] text-text-muted">
              <span>
                QUESTION {activeQuiz.currentIdx + 1} OF {activeQuiz.questions.length}
              </span>
              <span>{isSavingProgress ? 'SAVING...' : progressError ? 'SAVE ERROR' : 'SYNCED TO ACCOUNT'}</span>
            </div>
            <div className="w-full h-1.5 bg-surface border border-border-subtle overflow-hidden">
              <div
                className="h-full bg-cyan transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {progressError && (
            <div className="bg-rose/10 border border-rose/40 px-4 py-2.5 text-xs font-mono text-rose">
              {progressError}
            </div>
          )}

          {/* Question Card */}
          <div className="bg-card border border-border-glass p-5 sm:p-7 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {currentChapter && (
                  <span className="badge badge-indigo">
                    Ch {currentChapter.number}: {currentChapter.title}
                  </span>
                )}
                {currentQuestion.topic && (
                  <span className="badge badge-cyan">{currentQuestion.topic}</span>
                )}
                <span className={`badge ${difficultyBadgeClass(currentQuestion.difficulty)}`}>
                  {currentQuestion.difficulty}
                </span>
              </div>
              {progress.questionProgress[currentQuestion.id]?.mastered && (
                <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-emerald">
                  <CheckCircle2 size={13} /> Previously Mastered
                </span>
              )}
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-text-primary leading-snug">
              {currentQuestion.question}
            </h3>

            {/* Answer Options */}
            <div className="flex flex-col gap-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = currentAnswer?.selectedIndex === idx;
                const isCorrectOpt = idx === currentQuestion.correctIndex;

                let stateClasses =
                  'bg-surface border-border-glass text-text-primary hover:border-border-active hover:bg-card-hover cursor-pointer';
                if (currentAnswer) {
                  if (isCorrectOpt) {
                    stateClasses = 'bg-emerald/15 border-emerald text-emerald cursor-default';
                  } else if (isSelected) {
                    stateClasses = 'bg-rose/15 border-rose text-rose cursor-default';
                  } else {
                    stateClasses = 'bg-surface border-border-subtle text-text-muted opacity-70 cursor-default';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(currentAnswer)}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left px-4 py-3.5 border transition-colors flex items-center justify-between gap-3 ${stateClasses}`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="font-mono text-xs font-bold opacity-70 pt-0.5 shrink-0">
                        [{idx + 1}]
                      </span>
                      <span className="text-sm leading-relaxed">{opt}</span>
                    </div>
                    {currentAnswer && isCorrectOpt && (
                      <CheckCircle2 size={18} className="text-emerald shrink-0" />
                    )}
                    {currentAnswer && isSelected && !isCorrectOpt && (
                      <XCircle size={18} className="text-rose shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Explanation & Navigation */}
            {currentAnswer && (
              <div className="bg-surface border-l-4 border-cyan p-4 flex flex-col gap-2">
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan">
                  {currentAnswer.isCorrect ? 'Correct — Engineering Breakdown' : 'Explanation'}
                </div>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border-subtle">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-text-dim hidden sm:inline">
                  Keys 1–4 to answer · Enter for next
                </span>
                {currentChapter && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm cursor-pointer text-cyan"
                    onClick={() => onOpenChapter(currentChapter.id)}
                  >
                    <BookOpen size={13} /> Read Ch {currentChapter.number}
                  </button>
                )}
              </div>

              {currentAnswer && (
                <button
                  type="button"
                  className="btn btn-primary cursor-pointer"
                  onClick={handleNextOrFinish}
                >
                  {activeQuiz.currentIdx + 1 < activeQuiz.questions.length
                    ? 'Next Question'
                    : 'Finish & Save Results'}
                  <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // QUIZ HUB / CURRICULUM OVERVIEW
  // =========================================================================
  return (
    <div className="flex-1 h-full overflow-y-auto bg-space">
      <div className="max-w-[1220px] mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col gap-6">
        {/* Top Breadcrumb + Back */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            className="btn btn-secondary btn-sm cursor-pointer"
            onClick={onBackToManual}
          >
            <ArrowLeft size={14} /> Back to Study Manual
          </button>

          <div className="font-mono text-[11px] uppercase tracking-widest text-text-muted">
            {chapters.length} Modules · {questions.length} Interview Questions
          </div>
        </div>

        {/* Guest Sign-In Prompt Banner (for non-logged-in users) */}
        {authReady && !user && (
          <div className="bg-card border-2 border-border-active p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 bg-surface border border-border-active flex items-center justify-center text-cyan shrink-0">
                <Lock size={18} />
              </div>
              <div>
                <div className="font-mono text-[11px] font-bold uppercase tracking-widest text-cyan mb-1">
                  Sign in Required to Save Progress
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-text-primary leading-tight">
                  Log in to practice quizzes and save your mastery across all 28 chapters
                </h2>
                <p className="text-xs sm:text-sm text-text-secondary mt-1">
                  You will be redirected to Google login and returned directly to this exact Quiz Practice page once signed in.
                </p>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-primary cursor-pointer shrink-0"
              onClick={() => onRequireLogin()}
            >
              <GoogleMark className="w-[15px] h-[15px] shrink-0" />
              <span>Login to Start & Save</span>
            </button>
          </div>
        )}

        {progressError && (
          <div className="bg-rose/10 border border-rose/40 px-4 py-3 text-xs font-mono text-rose">
            {progressError}
          </div>
        )}

        {/* Hero & Quick Launchers */}
        <div className="bg-card border border-border-glass p-5 sm:p-7 flex flex-col gap-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex flex-col gap-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-cyan">
                <Target size={14} />
                <span>System Design Quiz Arena</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-text-primary leading-tight">
                Master All {chapters.length} System Design Topics
              </h2>
              <p className="text-sm text-text-secondary leading-relaxed">
                Practice across Foundations, Distributed Systems, Storage Engines, Real-World Scale Architectures, and High-Throughput Infrastructure. Every answer is graded with deep architectural explanations and synced to your account.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                className="btn btn-primary cursor-pointer"
                onClick={() => handleStartFullMock()}
              >
                <Play size={15} /> Start Practice Quiz
              </button>
              <button
                type="button"
                className="btn btn-accent cursor-pointer"
                onClick={handleStartSmartReview}
              >
                <Flame size={15} />
                {user && stats.missedCount > 0
                  ? `Review Missed (${stats.missedCount})`
                  : 'Drill Unmastered'}
              </button>
            </div>
          </div>

          {/* 4-Card User Progress Dashboard */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-border-subtle">
            <div className="bg-surface border border-border-glass p-3.5 sm:p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                Questions Mastered
              </div>
              <div className="font-mono text-xl sm:text-2xl font-bold text-text-primary mt-1">
                {progressLoading ? '—' : `${stats.masteredCount}/${stats.totalQuestions}`}
              </div>
              <div className="w-full h-1 bg-card mt-2 overflow-hidden">
                <div
                  className="h-full bg-emerald transition-all"
                  style={{ width: `${stats.masteredPercent}%` }}
                />
              </div>
            </div>

            <div className="bg-surface border border-border-glass p-3.5 sm:p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                Overall Accuracy
              </div>
              <div className="font-mono text-xl sm:text-2xl font-bold text-cyan mt-1">
                {progressLoading ? '—' : `${stats.accuracy}%`}
              </div>
              <div className="font-mono text-[11px] text-text-dim mt-1">
                {stats.attemptedCount} unique attempted
              </div>
            </div>

            <div className="bg-surface border border-border-glass p-3.5 sm:p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                Chapters Touched
              </div>
              <div className="font-mono text-xl sm:text-2xl font-bold text-text-primary mt-1">
                {progressLoading ? '—' : `${stats.chaptersCovered}/${chapters.length}`}
              </div>
              <div className="font-mono text-[11px] text-text-dim mt-1">
                {chapters.length > 0
                  ? `${Math.round((stats.chaptersCovered / chapters.length) * 100)}% of ${chapters.length} modules`
                  : 'All modules'}
              </div>
            </div>

            <div className="bg-surface border border-border-glass p-3.5 sm:p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                Completed Runs
              </div>
              <div className="font-mono text-xl sm:text-2xl font-bold text-emerald mt-1">
                {progressLoading ? '—' : stats.sessionsCount}
              </div>
              <div className="font-mono text-[11px] text-text-dim mt-1">
                {user ? 'Saved in MongoDB' : 'Sign in to track'}
              </div>
            </div>
          </div>
        </div>

        {/* Custom Quiz Builder Controls */}
        <div className="bg-card border border-border-glass p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-text-primary">
              <Filter size={14} className="text-cyan" />
              <span>Configure Custom Practice Run</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] text-text-muted mr-1">Length:</span>
              {([5, 15, 28, 'all'] as const).map(len => (
                <button
                  key={String(len)}
                  type="button"
                  onClick={() => setQuestionCountLimit(len)}
                  className={`btn btn-sm cursor-pointer ${
                    questionCountLimit === len ? 'btn-primary' : 'btn-secondary'
                  }`}
                >
                  {len === 'all' ? `All (${questions.length})` : `${len}Q`}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShuffleOrder(prev => !prev)}
                className={`btn btn-sm cursor-pointer ${
                  shuffleOrder ? 'btn-accent' : 'btn-secondary'
                }`}
                title="Toggle randomized question order"
              >
                <Sparkles size={13} /> {shuffleOrder ? 'Shuffled' : 'Ordered'}
              </button>
            </div>
          </div>

          {/* Difficulty & Category Filters */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t border-border-subtle">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[11px] text-text-muted mr-1">Difficulty:</span>
              {(['All', 'Easy', 'Medium', 'Hard'] as DifficultyFilter[]).map(diff => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => onDifficultyChange(diff)}
                  className={`btn btn-sm cursor-pointer ${
                    selectedDifficulty === diff ? 'btn-primary' : 'btn-secondary'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleStart28ChapterBlitz}
                className="btn btn-secondary btn-sm cursor-pointer"
                title="1 question from each of the 28 modules"
              >
                <Layers size={13} className="text-cyan" /> 28-Chapter Blitz
              </button>
              <button
                type="button"
                onClick={() => handleStartFullMock('all')}
                className="btn btn-secondary btn-sm cursor-pointer"
              >
                Full {questions.length}Q Marathon
              </button>
            </div>
          </div>
        </div>

        {/* Category Mastery Cards */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-text-muted">
              Practice by Track ({CATEGORIES.length} Domains)
            </h3>
            {selectedCategory !== 'All' && (
              <button
                type="button"
                onClick={() => onCategoryChange('All')}
                className="font-mono text-[11px] text-cyan hover:underline cursor-pointer bg-transparent border-0"
              >
                Show All Tracks
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {categoryStats.map(cs => {
              const isSelected = selectedCategory === cs.category;
              return (
                <div
                  key={cs.category}
                  className={`bg-card border p-4 flex flex-col justify-between gap-3 transition-colors ${
                    isSelected ? 'border-border-active' : 'border-border-glass'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-mono text-[10px] uppercase text-text-muted">
                        {cs.chapterCount} Chapters · {cs.questionCount}Q
                      </span>
                      <span className="font-mono text-xs font-bold text-cyan">
                        {cs.percent}%
                      </span>
                    </div>
                    <div className="text-sm font-bold text-text-primary leading-snug">
                      {cs.category}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="w-full h-1 bg-surface overflow-hidden">
                      <div
                        className="h-full bg-emerald transition-all"
                        style={{ width: `${cs.percent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onCategoryChange(isSelected ? 'All' : cs.category)}
                        className="font-mono text-[10px] uppercase tracking-wider text-text-secondary hover:text-text-primary cursor-pointer bg-transparent border-0 p-0"
                      >
                        {isSelected ? 'Filtered ✓' : 'Filter'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const catChapterIds = new Set(
                            chapters.filter(c => c.category === cs.category).map(c => c.id)
                          );
                          const pool = questions.filter(q => catChapterIds.has(q.chapterId));
                          startQuizSession('category', cs.category, pool, false);
                        }}
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase text-cyan hover:underline cursor-pointer bg-transparent border-0 p-0"
                      >
                        Practice <ChevronRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* All 28 Chapters Individual Practice Matrix */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-text-muted">
              All Modules Coverage ({filteredChapters.length} of {chapters.length})
            </h3>
            <div className="flex items-center gap-2 bg-input border border-border-glass px-3 py-1.5 w-full sm:w-[280px]">
              <Search size={14} className="text-text-muted shrink-0" />
              <input
                type="text"
                value={chapterSearch}
                onChange={e => setChapterSearch(e.target.value)}
                placeholder="Filter chapters..."
                className="bg-transparent border-0 outline-none text-xs text-text-primary w-full font-sans"
              />
              {chapterSearch && (
                <button
                  type="button"
                  onClick={() => setChapterSearch('')}
                  className="text-text-muted hover:text-text-primary text-xs cursor-pointer bg-transparent border-0"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredChapters.map(ch => {
              const chQuestions = questions.filter(q => q.chapterId === ch.id);
              const masteredInChapter = chQuestions.filter(
                q => progress.questionProgress[q.id]?.mastered
              ).length;
              const attemptedInChapter = chQuestions.filter(
                q => Boolean(progress.questionProgress[q.id])
              ).length;
              const isAllMastered =
                chQuestions.length > 0 && masteredInChapter === chQuestions.length;

              return (
                <div
                  key={ch.id}
                  className={`bg-card border p-4 flex flex-col justify-between gap-3 transition-colors hover:border-border-active ${
                    isAllMastered ? 'border-emerald/50' : 'border-border-glass'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-mono text-[11px] font-bold text-cyan">
                        CH {ch.number} · {ch.category}
                      </span>
                      <span
                        className={`font-mono text-[11px] font-bold ${
                          isAllMastered ? 'text-emerald' : 'text-text-muted'
                        }`}
                      >
                        {masteredInChapter}/{chQuestions.length} mastered
                      </span>
                    </div>
                    <div className="text-sm font-bold text-text-primary leading-snug mb-1">
                      {ch.title}
                    </div>
                    <div className="text-xs text-text-secondary line-clamp-2 leading-relaxed">
                      {ch.summary}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-border-subtle">
                    <span className="font-mono text-[10px] text-text-dim">
                      {attemptedInChapter > 0
                        ? `${attemptedInChapter}/${chQuestions.length} attempted`
                        : `${chQuestions.length} questions`}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenChapter(ch.id)}
                        className="btn btn-ghost btn-sm cursor-pointer"
                        title={`Read Chapter ${ch.number}`}
                      >
                        Notes
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartChapterQuiz(ch)}
                        className="btn btn-secondary btn-sm cursor-pointer"
                      >
                        <Play size={12} className="text-cyan" /> Practice
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Quiz Sessions & Reset */}
        {user && (
          <div className="bg-card border border-border-glass p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-text-muted">
                Recent Saved Quiz Runs ({progress.sessions.length})
              </h3>

              {stats.attemptedCount > 0 && (
                <div className="flex items-center gap-2">
                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="btn btn-ghost btn-sm text-rose cursor-pointer"
                    >
                      <Trash2 size={13} /> Reset Progress
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-rose">Clear all saved quiz stats?</span>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmReset(false);
                          void onResetProgress();
                        }}
                        className="btn btn-danger btn-sm cursor-pointer"
                      >
                        Confirm Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="btn btn-secondary btn-sm cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {progress.sessions.length === 0 ? (
              <div className="text-xs text-text-muted font-mono py-4 text-center border border-dashed border-border-subtle">
                No completed quiz runs saved yet. Start any quiz above to record your first run.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-border-subtle font-mono text-[10px] uppercase text-text-muted">
                      <th className="py-2 pr-4">Quiz</th>
                      <th className="py-2 pr-4">Mode</th>
                      <th className="py-2 pr-4">Score</th>
                      <th className="py-2 pr-4">Duration</th>
                      <th className="py-2">Completed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {progress.sessions.slice(0, 10).map(sess => (
                      <tr key={sess.id} className="border-b border-border-subtle/60">
                        <td className="py-2.5 pr-4 font-semibold text-text-primary">{sess.label}</td>
                        <td className="py-2.5 pr-4 font-mono uppercase text-[10px] text-text-muted">
                          {sess.mode}
                        </td>
                        <td className="py-2.5 pr-4 font-mono font-bold">
                          <span className={sess.scorePercent >= 75 ? 'text-emerald' : 'text-cyan'}>
                            {sess.correctCount}/{sess.totalQuestions} ({sess.scorePercent}%)
                          </span>
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-text-secondary">
                          {typeof sess.durationSec === 'number' ? formatDuration(sess.durationSec) : '—'}
                        </td>
                        <td className="py-2.5 font-mono text-text-dim">
                          {new Date(sess.completedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
