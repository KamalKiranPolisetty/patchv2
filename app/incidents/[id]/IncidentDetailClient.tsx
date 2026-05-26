'use client';

import { useState, useRef, useEffect } from 'react';

interface ConversationMsg {
  id: number;
  incident_id: number;
  role: string;
  content: string;
  timestamp: string;
}

interface Feedback {
  id: number;
  incident_id: number;
  rating: number;
  comments: string;
}

interface Props {
  incidentId: number;
  initialConversations: ConversationMsg[];
  status: string;
  existingFeedback: Feedback | null;
}

export default function IncidentDetailClient({ incidentId, initialConversations, status, existingFeedback }: Props) {
  const [conversations, setConversations] = useState<ConversationMsg[]>(initialConversations);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackComments, setFeedbackComments] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(!!existingFeedback);
  const [showFeedback, setShowFeedback] = useState(status === 'resolved' && !existingFeedback);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversations]);

  async function handleSend() {
    const text = message.trim();
    if (!text || loading) return;

    setLoading(true);
    setError('');
    setMessage('');

    const optimisticMsg: ConversationMsg = {
      id: Date.now(),
      incident_id: incidentId,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    setConversations(prev => [...prev, optimisticMsg]);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, incidentId }),
      });
      const data = await res.json();
      if (res.ok) {
        const assistantMsg: ConversationMsg = {
          id: Date.now() + 1,
          incident_id: incidentId,
          role: 'assistant',
          content: data.answer,
          timestamp: new Date().toISOString(),
        };
        setConversations(prev => [...prev, assistantMsg]);
      } else {
        setError(data.error || 'Failed to send message');
        setConversations(prev => prev.filter(m => m.id !== optimisticMsg.id));
      }
    } catch {
      setError('Failed to send message');
      setConversations(prev => prev.filter(m => m.id !== optimisticMsg.id));
    } finally {
      setLoading(false);
    }
  }

  async function handleFeedbackSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (feedbackRating === 0) return;

    const res = await fetch(`/api/incidents/${incidentId}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating: feedbackRating, comments: feedbackComments }),
    });

    if (res.ok) {
      setFeedbackSubmitted(true);
      setShowFeedback(false);
    }
  }

  return (
    <div data-testid="incident-detail-client">
      {/* Feedback prompt */}
      {showFeedback && !feedbackSubmitted && (
        <div data-testid="feedback-form-section" className="bg-indigo-50 rounded-xl border border-indigo-200 p-5 mb-4">
          <h2 className="font-semibold text-indigo-800 mb-3">How did we do?</h2>
          <form data-testid="feedback-form" onSubmit={handleFeedbackSubmit} className="space-y-3">
            <div>
              <p className="text-sm text-slate-600 mb-2">Rating</p>
              <div className="flex gap-2" data-testid="feedback-rating-stars">
                {[1, 2, 3, 4, 5].map(n => (
                  <button
                    key={n}
                    type="button"
                    data-testid={`feedback-star-${n}`}
                    onClick={() => setFeedbackRating(n)}
                    className={`text-2xl transition-transform hover:scale-110 ${n <= feedbackRating ? 'text-amber-400' : 'text-slate-300'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <textarea
              data-testid="feedback-comments-input"
              value={feedbackComments}
              onChange={e => setFeedbackComments(e.target.value)}
              placeholder="Any additional comments?"
              rows={3}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                data-testid="feedback-submit-btn"
                disabled={feedbackRating === 0}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Submit Feedback
              </button>
              <button
                type="button"
                data-testid="feedback-skip-btn"
                onClick={() => setShowFeedback(false)}
                className="text-slate-500 hover:text-slate-700 text-sm px-3 py-2"
              >
                Skip
              </button>
            </div>
          </form>
        </div>
      )}

      {feedbackSubmitted && (
        <div data-testid="feedback-submitted-msg" className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4 text-green-700 text-sm">
          Thank you for your feedback!
        </div>
      )}

      {/* Conversation */}
      <div data-testid="conversation-view" className="bg-white rounded-xl border border-slate-200 p-5 mb-4 max-h-96 overflow-y-auto">
        <h2 className="font-semibold text-slate-700 mb-4 text-sm uppercase tracking-wide">Conversation</h2>
        {conversations.length === 0 ? (
          <p data-testid="conversation-empty" className="text-slate-400 text-sm">No messages yet</p>
        ) : (
          <div className="space-y-4" data-testid="conversation-messages">
            {conversations.map(msg => (
              <div
                key={msg.id}
                data-testid={`message-${msg.role}`}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[75%] rounded-xl px-4 py-2.5 text-sm ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-800'
                }`}>
                  <p>{msg.content}</p>
                  <p className={`text-xs mt-1 ${msg.role === 'user' ? 'text-indigo-200' : 'text-slate-400'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Chat input */}
      {status !== 'resolved' ? (
        <div data-testid="incident-chat-input-section" className="bg-white rounded-xl border border-slate-200 p-4">
          {error && <p data-testid="incident-chat-error" className="text-red-500 text-sm mb-2">{error}</p>}
          <div className="flex gap-2">
            <input
              data-testid="incident-chat-input"
              type="text"
              value={message}
              onChange={e => setMessage(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder="Continue the conversation..."
              disabled={loading}
              className="flex-1 border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
            />
            <button
              data-testid="incident-chat-send-btn"
              onClick={handleSend}
              disabled={loading || !message.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              {loading ? 'Sending...' : 'Send'}
            </button>
          </div>
        </div>
      ) : (
        <div data-testid="incident-resolved-msg" className="text-center text-slate-400 text-sm py-4">
          This incident has been resolved. Chat is disabled.
        </div>
      )}
    </div>
  );
}
