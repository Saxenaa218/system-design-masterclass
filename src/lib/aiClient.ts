import type { SelectionContext } from '../components/ai/ContextualAI';

export interface AIChatMessage {
  role: 'assistant' | 'user';
  body: string;
}

export type AIRequestIntent = 'explain_selection' | 'answer_question';

export const streamTutorAnswer = async ({
  selection,
  context,
  messages,
  intent,
  signal,
  onDelta
}: {
  selection: string;
  context: SelectionContext;
  messages: AIChatMessage[];
  intent: AIRequestIntent;
  signal?: AbortSignal;
  onDelta: (delta: string) => void;
}) => {
  const response = await fetch('/api/ask-ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ selection, context, messages, intent }),
    signal
  });

  if (!response.ok || !response.body) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(typeof payload.error === 'string' ? payload.error : 'Unable to start the AI response.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  const consumeEvent = (rawEvent: string) => {
    const data = rawEvent
      .split('\n')
      .filter(line => line.startsWith('data:'))
      .map(line => line.slice(5).trimStart())
      .join('\n');
    if (!data || data === '[DONE]') return;

    const event = JSON.parse(data) as { type?: string; delta?: string; error?: { message?: string } };
    if (event.type === 'response.output_text.delta' && typeof event.delta === 'string') onDelta(event.delta);
    if (event.type === 'error') throw new Error(event.error?.message || 'OpenRouter stopped the response.');
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true }).replace(/\r/g, '');

    let eventBoundary = buffer.indexOf('\n\n');
    while (eventBoundary !== -1) {
      consumeEvent(buffer.slice(0, eventBoundary));
      buffer = buffer.slice(eventBoundary + 2);
      eventBoundary = buffer.indexOf('\n\n');
    }
  }

  if (buffer.trim()) consumeEvent(buffer);
};
