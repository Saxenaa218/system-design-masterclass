import { MongoClient, ObjectId } from 'mongodb';
import type { AuthenticatedUser, ServerEnvironment } from './auth';

export interface StoredQuestionProgress {
  attempts: number;
  correctCount: number;
  lastSelectedIndex: number;
  isCorrect: boolean;
  mastered: boolean;
  lastAnsweredAt: string;
}

export interface StoredQuizSession {
  id: string;
  mode: 'full' | 'category' | 'chapter' | 'missed' | 'difficulty';
  label: string;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  durationSec?: number;
  chapterIds: number[];
  completedAt: string;
}

export interface StoredQuizProgress {
  questionProgress: Record<string, StoredQuestionProgress>;
  sessions: StoredQuizSession[];
  updatedAt?: string;
}

export interface QuizProgressPayload {
  quizProgress: StoredQuizProgress;
  masteredChapters: number[];
}

export interface QuizProgressUpdateInput {
  answer?: {
    questionId: string;
    selectedIndex: number;
    isCorrect: boolean;
  };
  session?: StoredQuizSession;
  masteredChapters?: number[];
  reset?: boolean;
}

interface UserDocument {
  _id: ObjectId;
  googleId: string;
  email: string;
  name: string;
  picture?: string;
  createdAt: Date;
  lastLoginAt: Date;
  quizProgress?: StoredQuizProgress;
  masteredChapters?: number[];
}

declare global {
  // This cache lets a warm serverless invocation reuse the driver's connection pool.
  var __systemDesignMongoClientPromise: Promise<MongoClient> | undefined;
  var __systemDesignMongoIndexesPromise: Promise<void> | undefined;
}

const getUsers = async (environment: ServerEnvironment) => {
  const uri = environment.MONGODB_URI;
  if (!uri) throw new Error('MongoDB is not configured. Add MONGODB_URI to your environment.');

  if (!globalThis.__systemDesignMongoClientPromise) {
    globalThis.__systemDesignMongoClientPromise = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5_000
    }).connect();
  }

  const client = await globalThis.__systemDesignMongoClientPromise;
  const users = client.db(environment.MONGODB_DB || 'system_design').collection<UserDocument>(
    environment.MONGODB_USERS_COLLECTION || 'users'
  );

  if (!globalThis.__systemDesignMongoIndexesPromise) {
    globalThis.__systemDesignMongoIndexesPromise = users.createIndex({ googleId: 1 }, { unique: true }).then(() => undefined);
  }
  await globalThis.__systemDesignMongoIndexesPromise;
  return users;
};

export const upsertGoogleUser = async (
  profile: { googleId: string; email: string; name: string; picture?: string },
  environment: ServerEnvironment
): Promise<AuthenticatedUser> => {
  const users = await getUsers(environment);
  const now = new Date();
  await users.updateOne(
    { googleId: profile.googleId },
    {
      $set: { email: profile.email, name: profile.name, ...(profile.picture ? { picture: profile.picture } : {}), lastLoginAt: now },
      $setOnInsert: { createdAt: now }
    },
    { upsert: true }
  );

  const user = await users.findOne({ googleId: profile.googleId });
  if (!user) throw new Error('Unable to load the signed-in user.');

  return {
    id: user._id.toHexString(),
    email: user.email,
    name: user.name,
    ...(user.picture ? { picture: user.picture } : {})
  };
};

const emptyQuizProgress = (): StoredQuizProgress => ({
  questionProgress: {},
  sessions: [],
  updatedAt: new Date().toISOString()
});

const QUESTION_ID_PATTERN = /^[a-zA-Z0-9_-]{1,40}$/;

/** Reads a user's saved quiz progress and mastered chapters from MongoDB. */
export const getUserQuizProgress = async (
  userId: string,
  environment: ServerEnvironment
): Promise<QuizProgressPayload> => {
  if (!ObjectId.isValid(userId)) {
    throw new Error('Invalid user session.');
  }

  const users = await getUsers(environment);
  const doc = await users.findOne(
    { _id: new ObjectId(userId) },
    { projection: { quizProgress: 1, masteredChapters: 1 } }
  );

  if (!doc) {
    throw new Error('User record not found.');
  }

  return {
    quizProgress: {
      questionProgress: doc.quizProgress?.questionProgress ?? {},
      sessions: Array.isArray(doc.quizProgress?.sessions) ? doc.quizProgress.sessions : [],
      updatedAt: doc.quizProgress?.updatedAt
    },
    masteredChapters: Array.isArray(doc.masteredChapters) ? doc.masteredChapters : []
  };
};

/** Updates a user's saved quiz progress (answer, completed session, reset, and/or chapter mastery). */
export const updateUserQuizProgress = async (
  userId: string,
  input: QuizProgressUpdateInput,
  environment: ServerEnvironment
): Promise<QuizProgressPayload> => {
  if (!ObjectId.isValid(userId)) {
    throw new Error('Invalid user session.');
  }

  const users = await getUsers(environment);
  const objectId = new ObjectId(userId);
  const existing = await users.findOne(
    { _id: objectId },
    { projection: { quizProgress: 1, masteredChapters: 1 } }
  );

  if (!existing) {
    throw new Error('User record not found.');
  }

  const nowIso = new Date().toISOString();
  const nextProgress: StoredQuizProgress = input.reset
    ? emptyQuizProgress()
    : {
        questionProgress: { ...(existing.quizProgress?.questionProgress ?? {}) },
        sessions: Array.isArray(existing.quizProgress?.sessions) ? [...existing.quizProgress.sessions] : [],
        updatedAt: nowIso
      };

  if (input.answer) {
    const { questionId, selectedIndex, isCorrect } = input.answer;
    if (!QUESTION_ID_PATTERN.test(questionId)) {
      throw new Error('Invalid question ID.');
    }
    const prev = nextProgress.questionProgress[questionId];
    nextProgress.questionProgress[questionId] = {
      attempts: (prev?.attempts ?? 0) + 1,
      correctCount: (prev?.correctCount ?? 0) + (isCorrect ? 1 : 0),
      lastSelectedIndex: Number.isInteger(selectedIndex) ? selectedIndex : 0,
      isCorrect: Boolean(isCorrect),
      mastered: Boolean(isCorrect),
      lastAnsweredAt: nowIso
    };
    nextProgress.updatedAt = nowIso;
  }

  if (input.session) {
    const s = input.session;
    const sanitizedSession: StoredQuizSession = {
      id: typeof s.id === 'string' && s.id.length > 0 ? s.id.slice(0, 64) : `sess-${Date.now()}`,
      mode: s.mode,
      label: typeof s.label === 'string' ? s.label.slice(0, 120) : 'Practice Quiz',
      totalQuestions: Math.max(0, Math.min(500, Number(s.totalQuestions) || 0)),
      correctCount: Math.max(0, Math.min(500, Number(s.correctCount) || 0)),
      scorePercent: Math.max(0, Math.min(100, Math.round(Number(s.scorePercent) || 0))),
      ...(typeof s.durationSec === 'number' && Number.isFinite(s.durationSec)
        ? { durationSec: Math.max(0, Math.round(s.durationSec)) }
        : {}),
      chapterIds: Array.isArray(s.chapterIds)
        ? s.chapterIds.filter((id): id is number => typeof id === 'number' && Number.isInteger(id)).slice(0, 50)
        : [],
      completedAt: typeof s.completedAt === 'string' ? s.completedAt : nowIso
    };

    nextProgress.sessions = [
      sanitizedSession,
      ...nextProgress.sessions.filter(item => item.id !== sanitizedSession.id)
    ].slice(0, 50);
    nextProgress.updatedAt = nowIso;
  }

  const nextMasteredChapters = Array.isArray(input.masteredChapters)
    ? Array.from(new Set(input.masteredChapters.filter((id): id is number => typeof id === 'number' && Number.isInteger(id) && id > 0)))
    : (Array.isArray(existing.masteredChapters) ? existing.masteredChapters : []);

  await users.updateOne(
    { _id: objectId },
    {
      $set: {
        quizProgress: nextProgress,
        masteredChapters: nextMasteredChapters
      }
    }
  );

  return {
    quizProgress: nextProgress,
    masteredChapters: nextMasteredChapters
  };
};
