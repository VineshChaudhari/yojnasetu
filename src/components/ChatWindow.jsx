/**
 * ChatWindow v3 — simplified, no animation that caused blank screen.
 */
import { useEffect, useRef } from 'react';
import { MessageBubble }     from './MessageBubble';

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 mb-3">
      <div className="w-8 h-8 rounded-full bg-saffron-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
        स
      </div>
      <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
        <div className="flex gap-1.5 items-center h-4">
          {[0, 150, 300].map(d => (
            <span key={d} className="w-2 h-2 bg-saffron-400 rounded-full animate-bounce"
              style={{ animationDelay: `${d}ms` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function PhaseCard({ phase, language }) {
  const cfg = {
    matching: {
      icon: '🔍',
      hi: 'सरकारी योजनाओं की जांच हो रही है...',
      en: 'Checking government schemes...',
      subHi: '15-20 सेकंड लग सकते हैं',
      subEn: 'This may take 15–20 seconds',
    },
    planning: {
      icon: '📋',
      hi: 'आपकी व्यक्तिगत कार्य योजना तैयार हो रही है...',
      en: 'Preparing your personalised action plan...',
      subHi: 'बस कुछ सेकंड और...',
      subEn: 'Almost ready...',
    },
  }[phase];

  if (!cfg) return null;

  return (
    <div className="mx-2 mb-4 bg-saffron-50 border border-saffron-200 rounded-2xl p-4 text-center">
      <p className="text-2xl mb-2">{cfg.icon}</p>
      <p className="text-sm font-semibold text-saffron-800 font-hindi">
        {language === 'hi' ? cfg.hi : cfg.en}
      </p>
      <p className="text-xs text-saffron-600 mt-1 font-hindi">
        {language === 'hi' ? cfg.subHi : cfg.subEn}
      </p>
      <div className="mt-3 h-1.5 bg-saffron-200 rounded-full overflow-hidden">
        <div className="h-full w-1/3 bg-saffron-500 rounded-full animate-progress" />
      </div>
    </div>
  );
}

export function ChatWindow({ messages, isLoading, phase, language }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, phase]);

  const showPhaseCard = phase === 'matching' || phase === 'planning';

  return (
    <div className="flex-1 overflow-y-auto px-4 pt-4 pb-2" style={{ backgroundColor: '#F9FAFB' }}>
      {messages.map((msg, i) => (
        <MessageBubble key={i} message={msg} />
      ))}
      {showPhaseCard && <PhaseCard phase={phase} language={language} />}
      {isLoading && phase === 'chat' && <TypingIndicator />}
      <div ref={bottomRef} />
    </div>
  );
}

export default ChatWindow;
