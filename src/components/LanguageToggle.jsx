/**
 * LanguageToggle — switches between Hindi and English mid-conversation
 * Lives in the header. Instant toggle with visual feedback.
 */
export function LanguageToggle({ language, onToggle }) {
  const isHindi = language === 'hi';

  return (
    <button
      onClick={onToggle}
      aria-label={isHindi ? 'Switch to English' : 'Hindi में बदलें'}
      className="
        flex items-center gap-1.5 px-3 py-1.5
        bg-white/20 hover:bg-white/30
        rounded-full text-white text-xs font-medium
        transition-all duration-200 active:scale-95
        border border-white/30
      "
    >
      <span className="text-sm">{isHindi ? '🇮🇳' : '🌐'}</span>
      <span>{isHindi ? 'EN' : 'हि'}</span>
    </button>
  );
}

export default LanguageToggle;
