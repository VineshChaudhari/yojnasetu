/**
 * YOJNASETU — App.jsx v5 (final)
 * Passes language to InputBar for correct voice recognition language.
 */
import { useState }             from 'react';
import { SplashScreen }         from './components/SplashScreen';
import { ChatWindow }           from './components/ChatWindow';
import { InputBar }             from './components/InputBar';
import { QuickReplies }         from './components/QuickReplies';
import { ResultsPanel }         from './components/ResultsPanel';
import { DemoMode }             from './components/DemoMode';
import { LanguageToggle }       from './components/LanguageToggle';
import { ConversationProgress } from './components/ConversationProgress';
import ErrorBoundary            from './components/ErrorBoundary';
import { useChat }              from './hooks/useChat';

const LANG_NAMES = {
  hi:'हिंदी', en:'English', mr:'मराठी', bn:'বাংলা',
  ta:'தமிழ்', te:'తెలుగు', gu:'ગુજરાતી', kn:'ಕನ್ನಡ',
};

function Header({ phase, language, onReset, onToggleLang }) {
  return (
    <header className="flex items-center justify-between px-4 py-2.5 bg-saffron-500 text-white flex-shrink-0 shadow-sm print:hidden">
      <button onClick={onReset} className="flex items-center gap-2.5 text-left">
        <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center shadow-sm flex-shrink-0">
          <span className="text-saffron-500 text-base font-bold leading-none">स</span>
        </div>
        <div>
          <p className="text-sm font-bold leading-tight">YojnaSetu</p>
          <p className="text-xs opacity-75 leading-none font-hindi">
            {phase === 'results'
              ? (language === 'hi' ? '✅ योजनाएं मिलीं!' : '✅ Schemes found!')
              : `योजना सेतु · ${LANG_NAMES[language] || 'AI Welfare'}`}
          </p>
        </div>
      </button>
      <div className="flex items-center gap-2">
        <LanguageToggle language={language} onToggle={onToggleLang} />
        <div className="flex flex-col gap-0.5 ml-1">
          <div className="w-5 h-0.5 bg-india-saffron rounded-full" />
          <div className="w-5 h-0.5 bg-white/80 rounded-full" />
          <div className="w-5 h-0.5 bg-india-green rounded-full" />
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  const {
    messages, phase, quickReplies, matchResult, actionPlan,
    isLoading, language, citizenProfile, questionCount,
    sendMessage, runDemo, reset, toggleLanguage,
  } = useChat('hi');

  const handleSplashStart = (lang) => {
    reset(lang);
    setShowSplash(false);
  };

  const handleReset = () => {
    setShowSplash(true);
    reset('hi');
  };

  const isChatPhase = ['chat','matching','planning','error'].includes(phase);
  const isResults   = phase === 'results';
  const inputLocked = isLoading || phase === 'matching' || phase === 'planning';
  const showDemo    = phase === 'chat' && messages.length <= 1 && !isLoading;

  const PLACEHOLDERS = {
    hi:'यहां लिखें या 🎤 बोलें...', en:'Type or tap 🎤 to speak...',
    mr:'येथे लिहा किंवा 🎤 बोला...', bn:'এখানে লিখুন বা 🎤 বলুন...',
    ta:'இங்கே தட்டச்சு அல்லது 🎤 பேசுங்கள்...', te:'ఇక్కడ టైప్ చేయండి లేదా 🎤 మాట్లాడండి...',
    gu:'અહીં ટાઇપ કરો અથવા 🎤 બોલો...', kn:'ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ 🎤 ಮಾತನಾಡಿ...',
  };

  if (showSplash) {
    return <ErrorBoundary><SplashScreen onStart={handleSplashStart} /></ErrorBoundary>;
  }

  return (
    <ErrorBoundary>
      <div className="flex flex-col h-screen max-w-md mx-auto bg-white shadow-xl print:shadow-none print:max-w-full">
        <Header phase={phase} language={language} onReset={handleReset} onToggleLang={toggleLanguage} />

        {isChatPhase && (
          <>
            <ConversationProgress questionCount={questionCount} language={language} phase={phase} />
            <ChatWindow messages={messages} isLoading={isLoading} phase={phase} language={language} />
            <QuickReplies replies={quickReplies} onSelect={sendMessage} disabled={inputLocked} />
            <DemoMode onRunDemo={runDemo} visible={showDemo} language={language} />
            <InputBar
              onSend={sendMessage}
              isLoading={inputLocked}
              language={language}
              placeholder={PLACEHOLDERS[language] || PLACEHOLDERS.hi}
            />
          </>
        )}

        {isResults && (
          <ResultsPanel
            matchResult={matchResult}
            actionPlan={actionPlan}
            language={language}
            citizenProfile={citizenProfile}
            onReset={handleReset}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}
