import React, { useState, useRef, useEffect } from 'react';
import { sendChatMessage } from '../services/api';

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: 'bot', text: "Hi! I'm the TRUE DROP assistant. Ask me about eligibility, blood types, or how to donate." }
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, open]);

  const send = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;
    setMessages((prev) => [...prev, { from: 'user', text }]);
    setInput('');
    setSending(true);
    try {
      const res = await sendChatMessage(text);
      setMessages((prev) => [...prev, { from: 'bot', text: res.data.reply }]);
    } catch (err) {
      setMessages((prev) => [...prev, { from: 'bot', text: 'Sorry, I had trouble responding. Please try again.' }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-3 w-80 h-96 bg-white rounded-xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden">
          <div className="bg-brand-600 text-white px-4 py-3 font-semibold flex items-center justify-between">
            <span>TRUE DROP Assistant</span>
            <button onClick={() => setOpen(false)} className="text-white/80 hover:text-white">✕</button>
          </div>
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2 bg-gray-50">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                  m.from === 'bot' ? 'bg-white border border-gray-100 text-gray-700' : 'bg-brand-600 text-white ml-auto'
                }`}
              >
                {m.text}
              </div>
            ))}
            {sending && <div className="text-xs text-gray-400 px-1">Assistant is typing…</div>}
          </div>
          <form onSubmit={send} className="p-2 border-t border-gray-100 flex gap-2">
            <input
              className="input"
              placeholder="Ask a question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button className="btn-primary text-sm" type="submit" disabled={sending}>
              Send
            </button>
          </form>
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        className="h-14 w-14 rounded-full bg-brand-600 text-white shadow-xl text-2xl flex items-center justify-center hover:bg-brand-700"
        aria-label="Open chat assistant"
      >
        💬
      </button>
    </div>
  );
}
