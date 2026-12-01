import React, { useEffect, useRef, useState } from 'react';
import { QuizQuestion, QuizSessionRecord } from '../../types';
import confetti from 'canvas-confetti';
import { CheckCircle2, XCircle, Award, ArrowRight, RotateCcw, Sparkles, X } from 'lucide-react';

interface Props {
  questions: QuizQuestion[];
  chapterId: number;
  chapterTitle: string;
  onClose: () => void;
  onMastered?: () => void;
  onRecordAnswer?: (questionId: string, selectedIndex: number, isCorrect: boolean) => Promise<void>;
  onRecordSession?: (session: QuizSessionRecord, masteredChapterId?: number) => Promise<void>;
}

export const QuizModal: React.FC<Props> = ({
  questions,
  chapterId,
  chapterTitle,
  onClose,
  onMastered,
  onRecordAnswer,
  onRecordSession
}) => {
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const startedAtRef = useRef<number | null>(null);

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  if (questions.length === 0) {
    return (
      <div className="modal-overlay">
        <div className="glass-panel" style={{ padding: '30px', maxWidth: '450px', textAlign: 'center' }}>
          <h3>No Quizzes Yet</h3>
          <p style={{ marginTop: '10px' }}>Quizzes for this specific chapter are coming soon!</p>
          <button className="btn btn-primary" onClick={onClose} style={{ marginTop: '20px' }}>Close</button>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIdx];

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    const isCorrect = idx === currentQ.correctIndex;
    setSelectedOpt(idx);
    setIsAnswered(true);

    if (isCorrect) {
      setScore(prev => prev + 1);
    }

    if (onRecordAnswer) {
      void onRecordAnswer(currentQ.id, idx, isCorrect);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOpt(null);
      setIsAnswered(false);
    } else {
      const totalQuestions = questions.length;
      const scorePercent = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
      const startedAt = startedAtRef.current ?? Date.now();
      const durationSec = Math.max(1, Math.floor((Date.now() - startedAt) / 1000));
      const passedMastery = scorePercent >= 75;

      setIsFinished(true);
      if (scorePercent >= 70) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }

      if (onRecordSession) {
        void onRecordSession(
          {
            id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            mode: 'chapter',
            label: chapterTitle,
            totalQuestions,
            correctCount: score,
            scorePercent,
            durationSec,
            chapterIds: [chapterId],
            completedAt: new Date().toISOString()
          },
          passedMastery ? chapterId : undefined
        );
      } else if (passedMastery && onMastered) {
        onMastered();
      }
    }
  };

  const handleRestart = () => {
    startedAtRef.current = Date.now();
    setCurrentIdx(0);
    setSelectedOpt(null);
    setIsAnswered(false);
    setScore(0);
    setIsFinished(false);
  };

  return (
    <div className="modal-overlay">
      <div className="workbench-panel quiz-modal-card">
        <button
          onClick={onClose}
          className="btn btn-ghost btn-icon btn-sm"
          style={{ position: 'absolute', top: '14px', right: '14px' }}
          title="Close quiz"
          aria-label="Close quiz"
        >
          <X size={16} />
        </button>

        {!isFinished ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Header */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span className="badge badge-indigo">
                  Question {currentIdx + 1} of {questions.length}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Score: {score}/{questions.length}
                </span>
              </div>
              <h3 style={{ fontSize: '16px', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                {currentQ.question}
              </h3>
            </div>

            {/* Options */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedOpt === idx;
                const isCorrect = idx === currentQ.correctIndex;
                let bg = 'var(--bg-surface)';
                let border = '1px solid var(--border-glass)';
                let text = 'var(--text-primary)';

                if (isAnswered) {
                  if (isCorrect) {
                    bg = 'rgba(16, 185, 129, 0.14)';
                    border = '1px solid var(--signal-emerald)';
                    text = 'var(--signal-emerald)';
                  } else if (isSelected) {
                    bg = 'rgba(244, 63, 94, 0.14)';
                    border = '1px solid var(--signal-rose)';
                    text = 'var(--signal-rose)';
                  } else {
                    text = 'var(--text-muted)';
                  }
                }

                return (
                  <div
                    key={idx}
                    onClick={() => handleSelectOption(idx)}
                    style={{
                      padding: '12px 16px',
                      borderRadius: 'var(--radius-md)',
                      background: bg,
                      border: border,
                      color: text,
                      fontSize: '13px',
                      cursor: isAnswered ? 'default' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <span>{opt}</span>
                    {isAnswered && isCorrect && <CheckCircle2 size={16} color="var(--signal-emerald)" />}
                    {isAnswered && isSelected && !isCorrect && <XCircle size={16} color="var(--signal-rose)" />}
                  </div>
                );
              })}
            </div>

            {/* Explanation & Next */}
            {isAnswered && (
              <div style={{ background: 'rgba(99, 102, 241, 0.08)', borderLeft: '3px solid var(--accent-indigo)', padding: '12px 16px', borderRadius: '0 8px 8px 0', fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                <strong>Explanation:</strong> {currentQ.explanation}
              </div>
            )}

            {isAnswered && (
              <button className="btn btn-primary" onClick={handleNext} style={{ alignSelf: 'flex-end' }}>
                {currentIdx + 1 < questions.length ? 'Next Question' : 'View Results'} <ArrowRight size={16} />
              </button>
            )}
          </div>
        ) : (
          /* Results Stage */
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', padding: '20px 0' }}>
            <Award size={64} color="var(--accent-amber)" />
            <h2 style={{ fontSize: '24px', color: 'var(--text-primary)' }}>Knowledge Check Completed!</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              You scored <strong style={{ color: 'var(--accent-emerald)', fontSize: '18px' }}>{score} / {questions.length}</strong> on <em>{chapterTitle}</em>!
            </p>

            <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
              <button className="btn btn-secondary" onClick={handleRestart}>
                <RotateCcw size={16} /> Retake Quiz
              </button>
              <button className="btn btn-primary" onClick={onClose}>
                <Sparkles size={16} /> Continue Learning
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
