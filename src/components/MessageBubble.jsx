/**
 * MessageBubble v3 — removed animation that was causing blank screen on some browsers.
 */
import React from 'react';

function renderText(text) {
  if (!text) return null;
  return text.split('\n').map((line, li, arr) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    const rendered = parts.map((p, pi) =>
      p.startsWith('**') && p.endsWith('**')
        ? <strong key={pi} className="font-semibold">{p.slice(2, -2)}</strong>
        : <span key={pi}>{p}</span>
    );
    return (
      <React.Fragment key={li}>
        {rendered}
        {li < arr.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

export function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex w-full mb-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-saffron-500 flex items-center justify-center text-white text-sm font-bold mr-2 mt-1 shadow-sm">
          स
        </div>
      )}

      <div className={`
        max-w-[80%] px-4 py-3 rounded-2xl shadow-sm text-sm leading-relaxed
        ${isUser
          ? 'bg-saffron-500 text-white rounded-tr-sm'
          : 'bg-white text-gray-800 rounded-tl-sm border border-gray-200'
        }
      `}>
        <div className="whitespace-pre-wrap font-hindi">
          {renderText(message.content)}
        </div>
      </div>

      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-sm ml-2 mt-1">
          👤
        </div>
      )}
    </div>
  );
}

export default MessageBubble;
