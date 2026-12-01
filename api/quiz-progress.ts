import { getSessionUser } from './lib/auth';
import { getUserQuizProgress, updateUserQuizProgress, type QuizProgressUpdateInput } from './lib/mongodb';
import type { ApiRequest, ApiResponse, ServerEnvironment } from './lib/auth';

const sendJson = (response: ApiResponse, statusCode: number, payload: unknown) => {
  response.statusCode = statusCode;
  response.setHeader('Content-Type', 'application/json');
  response.setHeader('Cache-Control', 'no-store');
  response.end(JSON.stringify(payload));
};

const VALID_QUIZ_MODES = new Set(['full', 'category', 'chapter', 'missed', 'difficulty']);

const parseRequestBody = (rawBody: unknown): unknown => {
  if (typeof rawBody === 'string') {
    try {
      return JSON.parse(rawBody);
    } catch {
      return null;
    }
  }
  return rawBody;
};

const isValidUpdateBody = (body: unknown): body is QuizProgressUpdateInput => {
  if (!body || typeof body !== 'object') return false;
  const candidate = body as Record<string, unknown>;
  const hasAnswer = candidate.answer !== undefined;
  const hasSession = candidate.session !== undefined;
  const hasMastered = candidate.masteredChapters !== undefined;
  const hasReset = candidate.reset === true;

  if (!hasAnswer && !hasSession && !hasMastered && !hasReset) return false;

  if (hasAnswer) {
    if (!candidate.answer || typeof candidate.answer !== 'object') return false;
    const ans = candidate.answer as Record<string, unknown>;
    if (
      typeof ans.questionId !== 'string' ||
      typeof ans.selectedIndex !== 'number' ||
      typeof ans.isCorrect !== 'boolean'
    ) {
      return false;
    }
  }

  if (hasSession) {
    if (!candidate.session || typeof candidate.session !== 'object') return false;
    const sess = candidate.session as Record<string, unknown>;
    if (
      typeof sess.mode !== 'string' ||
      !VALID_QUIZ_MODES.has(sess.mode) ||
      typeof sess.label !== 'string' ||
      typeof sess.totalQuestions !== 'number' ||
      typeof sess.correctCount !== 'number'
    ) {
      return false;
    }
  }

  if (hasMastered && !Array.isArray(candidate.masteredChapters)) {
    return false;
  }

  return true;
};

/** Reads or updates per-user quiz progress & chapter mastery in MongoDB. */
export default async function handler(request: ApiRequest, response: ApiResponse, environment: ServerEnvironment = process.env) {
  if (request.method !== 'GET' && request.method !== 'POST') {
    response.setHeader('Allow', 'GET, POST');
    sendJson(response, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const user = await getSessionUser(request.headers.cookie, environment);
    if (!user) {
      sendJson(response, 401, { error: 'Sign in required to access saved quiz progress.' });
      return;
    }

    if (request.method === 'GET') {
      const progress = await getUserQuizProgress(user.id, environment);
      sendJson(response, 200, progress);
      return;
    }

    const parsedBody = parseRequestBody(request.body);
    if (!isValidUpdateBody(parsedBody)) {
      sendJson(response, 400, { error: 'Invalid quiz progress update payload.' });
      return;
    }

    const updated = await updateUserQuizProgress(user.id, parsedBody, environment);
    sendJson(response, 200, updated);
  } catch (error) {
    console.error('Quiz progress API error:', error);
    sendJson(response, 500, {
      error: error instanceof Error ? error.message : 'Unable to process quiz progress.'
    });
  }
}
