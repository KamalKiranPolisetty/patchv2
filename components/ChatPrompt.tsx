'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';

interface ChatPromptProps {
  tileType?: string;
  incidentId?: number;
}

export default function ChatPrompt({ tileType, incidentId }: ChatPromptProps) {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  async function handleSend() {
    const text = message.trim();
    if (!text || loading) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, tileType, incidentId }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to send message');
      } else {
        setMessage('');
        router.push(`/incidents/${data.incidentId}`);
      }
    } catch {
      setError('Failed to send message');
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div data-testid="chat-prompt" className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-lg p-4 z-40">
      <div className="max-w-3xl mx-auto">
        {error && (
          <p data-testid="chat-error" className="text-red-500 text-sm mb-2">{error}</p>
        )}
        <div className="flex gap-2">
          <input
            ref={inputRef}
            data-testid="chat-input"
            type="text"
            value={message}
            onChange={e => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={tileType ? `Ask about ${tileType} issues...` : 'Describe your issue...'}
            disabled={loading}
            className="flex-1 border border-slate-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:opacity-50"
          />
          <button
            data-testid="chat-send-btn"
            onClick={handleSend}
            disabled={loading || !message.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            {loading ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
}
