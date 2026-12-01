import React, { startTransition, useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Bot, ChevronRight, CornerDownLeft, FileText, GitBranch, Lightbulb, LoaderCircle, MessageSquareText, ShieldAlert, Sparkles, X } from 'lucide-react';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '../ui/sheet';
import { AIRequestIntent, streamTutorAnswer } from '../../lib/aiClient';

export interface SelectionContext {
  chapter: string;
  tab: string;
  section: string;
}

interface AskAISelectionProps {
  context: SelectionContext;
  onAsk: (selection: string, context: SelectionContext) => void;
}

interface AskAIChatDrawerProps {
  request: { selection: string; context: SelectionContext } | null;
  onOpenChange: (open: boolean) => void;
}

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  body: string;
  isStreaming?: boolean;
}

const getSelectionContext = (range: Range, fallback: SelectionContext): SelectionContext => {
  const node = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
    ? range.commonAncestorContainer as Element
    : range.commonAncestorContainer.parentElement;
  const section = node?.closest<HTMLElement>('[data-ai-section]')?.dataset.aiSection;

  return { ...fallback, section: section || fallback.section };
};

const previewSelection = (text: string, maximum = 72) => (
  text.length > maximum ? `${text.slice(0, maximum - 1).trimEnd()}…` : text
);

const EXPLANATION_FOLLOW_UPS = [
  { label: 'Tiny example', prompt: 'Give one tiny concrete example using this exact selected passage.', icon: Lightbulb },
  { label: 'Show the flow', prompt: 'Show the relationship as one compact arrow diagram, then explain it in two sentences.', icon: GitBranch },
  { label: 'What fails?', prompt: 'What is the most likely failure mode or trade-off implied by this passage?', icon: ShieldAlert }
];

const MarkdownAnswer = React.memo(({ children }: { children: string }) => (
  <div className="ai-markdown">
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        a: ({ href, children: linkChildren }) => <a href={href} target="_blank" rel="noreferrer">{linkChildren}</a>,
        pre: ({ children: preChildren }) => <pre>{preChildren}</pre>
      }}
    >
      {children}
    </ReactMarkdown>
  </div>
));
MarkdownAnswer.displayName = 'MarkdownAnswer';

export const AskAISelection: React.FC<AskAISelectionProps> = ({ context, onAsk }) => {
  const [selection, setSelection] = useState<{ text: string; context: SelectionContext; x: number; y: number } | null>(null);

  const clearSelectionAction = useCallback(() => setSelection(null), []);

  useEffect(() => {
    const captureSelection = () => {
      const nativeSelection = window.getSelection();
      if (!nativeSelection || nativeSelection.isCollapsed || nativeSelection.rangeCount === 0) {
        clearSelectionAction();
        return;
      }

      const text = nativeSelection.toString().replace(/\s+/g, ' ').trim();
      if (text.length < 2 || nativeSelection.anchorNode?.parentElement?.closest('[data-ai-ignore]')) {
        clearSelectionAction();
        return;
      }

      const range = nativeSelection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (!rect.width && !rect.height) return;

      setSelection({
        text,
        context: getSelectionContext(range, context),
        x: Math.max(12, Math.min(rect.left, window.innerWidth - 326)),
        y: Math.max(12, Math.min(rect.bottom + 10, window.innerHeight - 76))
      });
    };

    const hideOnScroll = () => clearSelectionAction();
    const clearCollapsedSelection = () => {
      if (window.getSelection()?.isCollapsed) clearSelectionAction();
    };

    document.addEventListener('mouseup', captureSelection);
    document.addEventListener('selectionchange', clearCollapsedSelection);
    window.addEventListener('scroll', hideOnScroll, true);
    window.addEventListener('resize', hideOnScroll);

    return () => {
      document.removeEventListener('mouseup', captureSelection);
      document.removeEventListener('selectionchange', clearCollapsedSelection);
      window.removeEventListener('scroll', hideOnScroll, true);
      window.removeEventListener('resize', hideOnScroll);
    };
  }, [clearSelectionAction, context]);

  if (!selection) return null;

  return (
    <button
      type="button"
      className="ask-ai-selection-action"
      style={{ left: `${selection.x}px`, top: `${selection.y}px` }}
      aria-label={`Explain selected text: ${selection.text}`}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => {
        onAsk(selection.text, selection.context);
        window.getSelection()?.removeAllRanges();
        clearSelectionAction();
      }}
    >
      <span className="ask-ai-selection-label"><Sparkles size={15} /> Explain</span>
      <span className="ask-ai-selection-quote">“{previewSelection(selection.text)}”</span>
    </button>
  );
};

const buildInitialSelectedMessage = (request: NonNullable<AskAIChatDrawerProps['request']>): ChatMessage => ({
  id: 'initial-selection',
  role: 'user',
  body: `Explain this selected passage:\n\n“${request.selection}”\n\nCurrent page context: ${request.context.chapter} → ${request.context.tab} → ${request.context.section}`
});

const ContextualAIChatSession: React.FC<{ request: NonNullable<AskAIChatDrawerProps['request']> }> = ({ request }) => {
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    buildInitialSelectedMessage(request),
    { id: 'initial-answer', role: 'assistant', body: '', isStreaming: true }
  ]);
  const [isSending, setIsSending] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const streamTextRef = useRef('');
  const streamFrameRef = useRef<number | null>(null);
  const activeControllerRef = useRef<AbortController | null>(null);
  const nextIdRef = useRef(0);

  const scrollToLatest = useCallback(() => {
    const chatScroll = chatScrollRef.current;
    if (chatScroll) chatScroll.scrollTop = chatScroll.scrollHeight;
  }, []);

  const flushStreamText = useCallback((messageId: string) => {
    if (streamFrameRef.current !== null) {
      window.cancelAnimationFrame(streamFrameRef.current);
      streamFrameRef.current = null;
    }

    const body = streamTextRef.current;
    startTransition(() => {
      setMessages(previous => previous.map(item => item.id === messageId ? { ...item, body } : item));
    });
    requestAnimationFrame(scrollToLatest);
  }, [scrollToLatest]);

  const queueStreamDelta = useCallback((messageId: string, delta: string) => {
    streamTextRef.current += delta;
    if (streamFrameRef.current !== null) return;

    streamFrameRef.current = window.requestAnimationFrame(() => {
      streamFrameRef.current = null;
      const body = streamTextRef.current;
      startTransition(() => {
        setMessages(previous => previous.map(item => item.id === messageId ? { ...item, body } : item));
      });
      scrollToLatest();
    });
  }, [scrollToLatest]);

  const streamReply = useCallback(async (
    activeRequest: NonNullable<AskAIChatDrawerProps['request']>,
    conversation: ChatMessage[],
    pendingId: string,
    intent: AIRequestIntent,
    controller: AbortController
  ) => {
    streamTextRef.current = '';
    setIsSending(true);

    try {
      await streamTutorAnswer({
        selection: activeRequest.selection,
        context: activeRequest.context,
        messages: conversation.map(({ role, body }) => ({ role, body })),
        intent,
        signal: controller.signal,
        onDelta: (delta) => queueStreamDelta(pendingId, delta)
      });
      flushStreamText(pendingId);
      setMessages(previous => previous.map(item => item.id === pendingId ? { ...item, isStreaming: false } : item));
    } catch (error) {
      if (controller.signal.aborted) return;
      const body = error instanceof Error ? error.message : 'Unable to reach OpenRouter.';
      setMessages(previous => previous.map(item => item.id === pendingId ? { ...item, body, isStreaming: false } : item));
    } finally {
      if (activeControllerRef.current === controller) {
        activeControllerRef.current = null;
        setIsSending(false);
      }
    }
  }, [flushStreamText, queueStreamDelta]);

  useEffect(() => {
    const selectedMessage = buildInitialSelectedMessage(request);
    const controller = new AbortController();
    activeControllerRef.current = controller;
    requestAnimationFrame(scrollToLatest);

    const timer = window.setTimeout(() => {
      void streamReply(request, [selectedMessage], 'initial-answer', 'explain_selection', controller);
    }, 900);
    const focusTimer = window.setTimeout(() => textareaRef.current?.focus(), 180);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(focusTimer);
      if (streamFrameRef.current !== null) window.cancelAnimationFrame(streamFrameRef.current);
      streamFrameRef.current = null;
      controller.abort();
    };
  }, [request, scrollToLatest, streamReply]);

  const sendMessage = useCallback(async (messageOverride?: string) => {
    const message = (messageOverride || draft).trim();
    if (!message || isSending) return;

    nextIdRef.current += 1;
    const turnId = nextIdRef.current;
    const userMessage: ChatMessage = { id: `user-${turnId}`, role: 'user', body: message };
    const pendingMessage: ChatMessage = { id: `pending-${turnId}`, role: 'assistant', body: '', isStreaming: true };
    const conversation = [...messages, userMessage];
    const controller = new AbortController();

    setMessages([...conversation, pendingMessage]);
    if (!messageOverride) setDraft('');
    activeControllerRef.current = controller;
    requestAnimationFrame(scrollToLatest);
    void streamReply(request, conversation, pendingMessage.id, 'answer_question', controller);
  }, [draft, isSending, messages, request, scrollToLatest, streamReply]);

  return (
    <>
      <div className="ai-context-strip">
        <FileText size={15} />
        <div>
          <div className="ai-context-title">{request.context.chapter}</div>
          <div className="ai-context-detail">{request.context.tab} <ChevronRight size={12} /> {request.context.section}</div>
        </div>
      </div>

      <div ref={chatScrollRef} className="ai-chat-scroll" data-ai-ignore>
        <div className="ai-chat-thread">
          {messages.map((message, index) => (
            <React.Fragment key={message.id}>
              <div className={`ai-message ai-message-${message.role}`}>
                <div className="ai-message-icon">
                  {message.role === 'assistant' ? <Bot size={15} /> : <MessageSquareText size={15} />}
                </div>
                <div className={`ai-message-bubble${message.isStreaming ? ' ai-message-streaming' : ''}`}>
                  {message.body
                    ? message.role === 'assistant' ? <MarkdownAnswer>{message.body}</MarkdownAnswer> : message.body
                    : message.isStreaming && <span className="ai-thinking">Reading your selected context<span className="ai-thinking-dots" aria-hidden="true">…</span></span>}
                  {message.isStreaming && message.body && <span className="ai-stream-cursor" aria-hidden="true" />}
                </div>
              </div>
              {message.role === 'assistant' && !message.isStreaming && index === messages.length - 1 && message.body && (
                <div className="ai-follow-ups" aria-label="Explore this explanation further">
                  <span>Explore</span>
                  {EXPLANATION_FOLLOW_UPS.map(({ label, prompt, icon: Icon }) => (
                    <button key={label} type="button" onClick={() => sendMessage(prompt)} disabled={isSending}>
                      <Icon size={13} /> {label}
                    </button>
                  ))}
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="ai-composer" data-ai-ignore>
        <label htmlFor="ai-question" className="ai-composer-label">Your question</label>
        <textarea
          ref={textareaRef}
          id="ai-question"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              sendMessage();
            }
          }}
          placeholder="Ask for an explanation, trade-off, or example…"
          rows={3}
        />
        <div className="ai-composer-footer">
          <span>Enter to send · Shift + Enter for a new line</span>
          <button type="button" className="btn btn-primary ai-send-button" onClick={() => void sendMessage()} disabled={!draft.trim() || isSending}>
            {isSending ? <>Sending <LoaderCircle className="ai-spinner" size={15} /></> : <>Send <CornerDownLeft size={15} /></>}
          </button>
        </div>
      </div>
    </>
  );
};

export const ContextualAIChatDrawer: React.FC<AskAIChatDrawerProps> = ({ request, onOpenChange }) => (
  <Sheet open={Boolean(request)} onOpenChange={onOpenChange}>
    <SheetContent className="ai-chat-sheet" aria-describedby="ai-chat-description">
      <div className="ai-chat-header">
        <div>
          <div className="ai-eyebrow"><Sparkles size={14} /> Contextual AI</div>
          <SheetTitle className="ai-chat-title">Explain this passage</SheetTitle>
          <SheetDescription id="ai-chat-description" className="ai-chat-description">
            Your conversation is grounded in the section you selected.
          </SheetDescription>
        </div>
        <SheetClose className="ai-sheet-close" aria-label="Close explanation panel"><X size={18} /></SheetClose>
      </div>

      {request && (
        <ContextualAIChatSession
          key={`${request.context.chapter}::${request.context.tab}::${request.context.section}::${request.selection}`}
          request={request}
        />
      )}
    </SheetContent>
  </Sheet>
);
