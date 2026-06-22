/**
 * ConversationProgress — thin progress bar + question count
 * Shown during the chat phase only.
 * Progress estimated from number of user messages sent (max 8).
 */
export function ConversationProgress({ questionCount, language, phase }) {
  if (phase !== 'chat' || questionCount === 0) return null;

  const maxQ    = 8;
  const pct     = Math.min((questionCount / maxQ) * 100, 100);
  const done    = questionCount >= maxQ;

  return (
    <div className="flex-shrink-0 px-4 py-1.5 bg-white border-b border-gray-100">
      <div className="flex items-center gap-2">
        {/* Label */}
        <p className="text-xs text-gray-400 font-hindi whitespace-nowrap">
          {done
            ? (language === 'hi' ? '✅ प्रोफाइल पूरी' : '✅ Profile complete')
            : (language === 'hi'
              ? `सवाल ${questionCount}/${maxQ}`
              : `Q ${questionCount}/${maxQ}`)}
        </p>

        {/* Bar */}
        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${done ? 'bg-green-500' : 'bg-saffron-500'}`}
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Dots */}
        <div className="flex gap-1">
          {Array.from({ length: maxQ }).map((_, i) => (
            <span
              key={i}
              className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                i < questionCount ? (done ? 'bg-green-500' : 'bg-saffron-500') : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default ConversationProgress;
