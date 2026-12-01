import { QuizSessionRecord, UserQuizProgress } from '../types';

export interface QuizProgressApiResponse {
  quizProgress: UserQuizProgress;
  masteredChapters: number[];
}

export const EMPTY_QUIZ_PROGRESS: UserQuizProgress = {
  questionProgress: {},
  sessions: []
};

export class QuizProgressApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'QuizProgressApiError';
    this.status = status;
  }
}

export const fetchUserQuizProgress = async (signal?: AbortSignal): Promise<QuizProgressApiResponse> => {
  const response = await fetch('/api/quiz-progress', {
    method: 'GET',
    signal
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new QuizProgressApiError(err?.error || 'Failed to load quiz progress.', response.status);
  }
  return response.json();
};

const postQuizProgressUpdate = async (body: Record<string, unknown>): Promise<QuizProgressApiResponse> => {
  const response = await fetch('/api/quiz-progress', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new QuizProgressApiError(err?.error || 'Failed to save quiz progress.', response.status);
  }
  return response.json();
};

export const recordQuizAnswer = (answer: {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
}) => postQuizProgressUpdate({ answer });

export const recordQuizSession = (session: QuizSessionRecord, masteredChapters?: number[]) =>
  postQuizProgressUpdate(masteredChapters ? { session, masteredChapters } : { session });

export const syncMasteredChapters = (masteredChapters: number[]) =>
  postQuizProgressUpdate({ masteredChapters });

export const resetUserQuizProgress = () =>
  postQuizProgressUpdate({ reset: true });
