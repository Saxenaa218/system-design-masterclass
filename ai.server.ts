import { AI_TUTOR_INSTRUCTIONS, AI_TUTOR_LIMITS } from './ai.config';

export interface AIRequestContext {
  chapter: string;
  tab: string;
  section: string;
}

export interface AIRequestMessage {
  role: 'assistant' | 'user';
  body: string;
}

export interface AITutorRequest {
  selection: string;
  context: AIRequestContext;
  messages: AIRequestMessage[];
  intent: 'explain_selection' | 'answer_question';
}

const compact = (value: string, maximum: number) => value.replace(/\s+/g, ' ').trim().slice(0, maximum);

export const parseTutorRequest = (value: unknown): AITutorRequest | null => {
  if (!value || typeof value !== 'object') return null;
  const payload = value as Partial<AITutorRequest>;
  const context = payload.context;

  if (
    typeof payload.selection !== 'string' ||
    !context ||
    typeof context.chapter !== 'string' ||
    typeof context.tab !== 'string' ||
    typeof context.section !== 'string' ||
    !Array.isArray(payload.messages)
  ) return null;

  const messages = payload.messages
    .filter((message): message is AIRequestMessage => (
      typeof message?.body === 'string' &&
      (message.role === 'assistant' || message.role === 'user')
    ))
    .slice(-AI_TUTOR_LIMITS.maxConversationMessages)
    .map(message => ({ role: message.role, body: compact(message.body, AI_TUTOR_LIMITS.maxMessageCharacters) }))
    .filter(message => message.body.length > 0);

  const selection = compact(payload.selection, AI_TUTOR_LIMITS.maxSelectionCharacters);
  if (!selection || !messages.length) return null;

  return {
    selection,
    context: {
      chapter: compact(context.chapter, 300),
      tab: compact(context.tab, 300),
      section: compact(context.section, 300)
    },
    messages,
    intent: payload.intent === 'explain_selection' ? 'explain_selection' : 'answer_question'
  };
};

const requestOpenRouter = async (
  request: AITutorRequest,
  environment: Record<string, string | undefined>,
  stream: boolean
) => {
  const apiKey = environment.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error('OpenRouter is not configured. Add OPENROUTER_API_KEY to .env.local and restart the dev server.');
  }

  const transcript = request.messages
    .map(message => `${message.role === 'assistant' ? 'Tutor' : 'Learner'}: ${message.body}`)
    .join('\n\n');
  const prompt = `
Learning context
- Chapter: ${request.context.chapter}
- Tab: ${request.context.tab}
- Section: ${request.context.section}

Selected passage
"""
${request.selection}
"""

Conversation so far
${transcript}

Task for this response
${request.intent === 'explain_selection'
  ? 'Explain the quoted selected passage as precisely as possible in the supplied chapter, tab, and section context. Refer directly to the passage’s specific wording or terms, then explain its role and one concrete design consequence. Do not ask a follow-up question before answering.'
  : 'Answer the learner’s latest question using the selected passage and learning context.'}
`;

  const response = await fetch('https://openrouter.ai/api/v1/responses', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'X-Title': 'System Design Field Manual',
      ...(environment.OPENROUTER_SITE_URL ? { 'HTTP-Referer': environment.OPENROUTER_SITE_URL } : {})
    },
    body: JSON.stringify({
      model: environment.OPENROUTER_MODEL || 'deepseek/deepseek-v4-flash',
      instructions: AI_TUTOR_INSTRUCTIONS,
      input: prompt,
      max_output_tokens: AI_TUTOR_LIMITS.maxOutputTokens,
      stream
    })
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null) as { error?: { message?: string } } | null;
    throw new Error(payload?.error?.message || 'OpenRouter could not complete this request.');
  }

  return response;
};

export const createTutorStream = async (request: AITutorRequest, environment: Record<string, string | undefined> = process.env) => {
  const response = await requestOpenRouter(request, environment, true);
  if (!response.body) throw new Error('OpenRouter did not return a response stream.');
  return response.body;
};

export const createTutorResponse = async (request: AITutorRequest, environment: Record<string, string | undefined> = process.env) => {
  const response = await requestOpenRouter(request, environment, false);

  const payload = await response.json().catch(() => null) as {
    output_text?: string;
    output?: Array<{ content?: Array<{ type?: string; text?: string }> }>;
    error?: { message?: string };
  } | null;
  const answer = payload?.output_text?.trim() || payload?.output
    ?.flatMap(item => item.content || [])
    .filter(item => item.type === 'output_text' && typeof item.text === 'string')
    .map(item => item.text?.trim())
    .filter(Boolean)
    .join('\n\n');
  if (!answer) throw new Error('OpenRouter returned an empty response. Please try again.');

  return answer;
};
