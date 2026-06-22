/**
 * QuickReplies v2 — cleaner chips, max 2 rows to avoid overflow.
 */
export function QuickReplies({ replies, onSelect, disabled }) {
  if (!replies?.length || disabled) return null;

  return (
    <div className="px-4 pb-2 pt-1 flex flex-wrap gap-2 bg-white border-t border-gray-100">
      {replies.slice(0, 6).map((reply, i) => (
        <button
          key={i}
          onClick={() => onSelect(reply)}
          disabled={disabled}
          className="
            text-xs px-3 py-2 rounded-full
            bg-saffron-50 border border-saffron-200 text-saffron-700
            hover:bg-saffron-100 hover:border-saffron-400
            active:bg-saffron-200 active:scale-95
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-all duration-150 shadow-sm
            font-hindi font-medium whitespace-nowrap
          "
        >
          {reply}
        </button>
      ))}
    </div>
  );
}

export default QuickReplies;
