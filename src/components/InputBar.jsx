/**
 * InputBar v3 — Voice input added using Web Speech API.
 * The mic button appears only in browsers that support SpeechRecognition (Chrome/Edge).
 */
import { useState, useRef, useEffect } from 'react';

const SPEECH_LANG = {
  hi:'hi-IN', en:'en-IN', mr:'mr-IN', bn:'bn-IN',
  ta:'ta-IN', te:'te-IN', gu:'gu-IN', kn:'kn-IN',
};

export function InputBar({ onSend, isLoading, placeholder, language = 'hi' }) {
  const [text,       setText]       = useState('');
  const [recording,  setRecording]  = useState(false);
  const textareaRef  = useRef(null);
  const recognitionRef = useRef(null);

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const voiceSupported = !!SR;

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 96) + 'px';
  }, [text]);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setText('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  // ── Voice recording ────────────────────────────────────────────────────
  const startRecording = () => {
    if (!voiceSupported || isLoading) return;

    const recognition = new SR();
    recognition.lang = SPEECH_LANG[language] || 'hi-IN';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onresult = (e) => {
      const transcript = Array.from(e.results)
        .map(r => r[0].transcript).join('');
      setText(transcript);
    };

    recognition.onend = () => {
      setRecording(false);
      // Auto-send if we have content
      setTimeout(() => {
        const ta = textareaRef.current;
        if (ta && ta.value.trim()) handleSend();
      }, 200);
    };

    recognition.onerror = (e) => {
      console.warn('Speech error:', e.error);
      setRecording(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setRecording(true);
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
    setRecording(false);
  };

  return (
    <div className="flex items-end gap-2 bg-white border-t border-gray-200 px-3 py-2.5 print:hidden">

      {/* Voice button */}
      {voiceSupported && (
        <button
          onClick={recording ? stopRecording : startRecording}
          disabled={isLoading}
          aria-label={recording ? 'Stop recording' : 'Start voice input'}
          className={`
            flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center
            transition-all duration-200 text-base
            ${recording
              ? 'bg-red-500 hover:bg-red-600 animate-pulse shadow-md shadow-red-200'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
            }
            ${isLoading ? 'opacity-40 cursor-not-allowed' : ''}
          `}
        >
          {recording ? '⏹' : '🎤'}
        </button>
      )}

      {/* Text input */}
      <textarea
        ref={textareaRef}
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyDown={handleKey}
        disabled={isLoading}
        placeholder={recording ? (language === 'hi' ? 'सुन रहा हूं...' : 'Listening...') : (placeholder || 'यहां लिखें...')}
        rows={1}
        className={`
          flex-1 resize-none rounded-2xl border px-4 py-2.5
          text-sm text-gray-800 placeholder-gray-400 font-hindi
          focus:outline-none focus:ring-2 focus:ring-saffron-400 focus:border-transparent
          disabled:opacity-50 leading-relaxed
          transition-all duration-150
          ${recording ? 'border-red-200 bg-red-50' : 'border-gray-200'}
        `}
        style={{ minHeight: '42px', scrollbarWidth: 'none' }}
      />

      {/* Send button */}
      <button
        onClick={handleSend}
        disabled={isLoading || !text.trim()}
        aria-label="Send"
        className="
          flex-shrink-0 w-10 h-10 rounded-full
          bg-saffron-500 hover:bg-saffron-600
          disabled:bg-gray-200 disabled:cursor-not-allowed
          flex items-center justify-center
          transition-colors duration-150 shadow-sm
        "
      >
        {isLoading
          ? <svg className="animate-spin w-4 h-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.37 0 0 5.37 0 12h4z"/></svg>
          : <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>
        }
      </button>
    </div>
  );
}

export default InputBar;
