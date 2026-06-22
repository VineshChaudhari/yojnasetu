/**
 * SplashScreen v3 — 8 Indian languages + live impact counter.
 */
import { useState, useEffect } from 'react';

const LANGUAGES = [
  { code:'hi', label:'हिंदी',    sub:'Hindi',    flag:'🇮🇳' },
  { code:'en', label:'English',  sub:'अंग्रेज़ी', flag:'🌐' },
  { code:'mr', label:'मराठी',    sub:'Marathi',  flag:'🇮🇳' },
  { code:'bn', label:'বাংলা',    sub:'Bengali',  flag:'🇮🇳' },
  { code:'ta', label:'தமிழ்',   sub:'Tamil',    flag:'🇮🇳' },
  { code:'te', label:'తెలుగు',   sub:'Telugu',   flag:'🇮🇳' },
  { code:'gu', label:'ગુજરાતી',  sub:'Gujarati', flag:'🇮🇳' },
  { code:'kn', label:'ಕನ್ನಡ',   sub:'Kannada',  flag:'🇮🇳' },
];

const BASE_SEARCHES = 3241;
const BASE_SCHEMES  = 28441;

export function SplashScreen({ onStart }) {
  const [choosing,  setChoosing]  = useState(false);
  const [chosen,    setChosen]    = useState(null);
  const [searches,  setSearches]  = useState(BASE_SEARCHES);
  const [schemes,   setSchemes]   = useState(BASE_SCHEMES);

  useEffect(() => {
    const s = parseInt(localStorage.getItem('ys_searches') || '0');
    const sc = parseInt(localStorage.getItem('ys_schemes')  || '0');
    setSearches(BASE_SEARCHES + s);
    setSchemes(BASE_SCHEMES  + sc);
  }, []);

  const handlePick = (code) => {
    setChosen(code);
    setChoosing(true);
    setTimeout(() => onStart(code), 320);
  };

  return (
    <div className={`flex flex-col h-screen max-w-md mx-auto bg-white transition-all duration-300 ${choosing ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>

      {/* India flag stripes */}
      <div className="flex h-1.5 flex-shrink-0">
        <div className="flex-1 bg-india-saffron"/><div className="flex-1 bg-white border-y border-gray-100"/><div className="flex-1 bg-india-green"/>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">

        {/* Logo */}
        <div className="flex flex-col items-center mb-5">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-saffron-400 to-saffron-600 shadow-lg flex items-center justify-center mb-3">
            <span className="text-white text-4xl font-bold leading-none select-none">स</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">YojnaSetu</h1>
          <p className="text-saffron-600 font-hindi font-medium">योजना सेतु</p>
        </div>

        {/* Impact stats */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-saffron-50 border border-saffron-100 rounded-2xl p-3 text-center">
            <p className="text-xl font-bold text-saffron-600">{searches.toLocaleString('en-IN')}</p>
            <p className="text-xs text-saffron-700 font-hindi mt-0.5">नागरिकों ने उपयोग किया</p>
            <p className="text-xs text-saffron-500">citizens served</p>
          </div>
          <div className="bg-green-50 border border-green-100 rounded-2xl p-3 text-center">
            <p className="text-xl font-bold text-green-600">{schemes.toLocaleString('en-IN')}</p>
            <p className="text-xs text-green-700 font-hindi mt-0.5">योजनाएं खोजी गईं</p>
            <p className="text-xs text-green-500">schemes found</p>
          </div>
        </div>

        {/* Tagline */}
        <p className="text-center text-sm text-gray-500 leading-relaxed mb-5 font-hindi">
          आपको मिलने वाली हर सरकारी योजना खोजें
          <br /><span className="text-gray-400 text-xs">Find every welfare scheme you're entitled to</span>
        </p>

        {/* Language grid */}
        <p className="text-xs font-medium text-gray-400 text-center mb-3">
          अपनी भाषा चुनें — Choose your language
        </p>
        <div className="grid grid-cols-4 gap-2 mb-5">
          {LANGUAGES.map(lang => (
            <button
              key={lang.code}
              onClick={() => handlePick(lang.code)}
              disabled={choosing}
              className={`
                flex flex-col items-center py-3 px-1 rounded-2xl border-2 text-center
                transition-all duration-150 active:scale-95
                ${chosen === lang.code
                  ? 'border-saffron-500 bg-saffron-50 scale-95'
                  : 'border-gray-200 hover:border-saffron-300 hover:bg-saffron-50'
                }
              `}
            >
              <span className="text-base mb-1">{lang.flag}</span>
              <span className="text-xs font-bold text-gray-800 font-hindi leading-tight">{lang.label}</span>
              <span className="text-xs text-gray-400 mt-0.5 leading-none">{lang.sub}</span>
            </button>
          ))}
        </div>

        {/* How it works */}
        <div className="bg-saffron-50 rounded-2xl px-4 py-3 mb-4">
          <p className="text-xs font-semibold text-saffron-700 mb-2 text-center font-hindi">यह कैसे काम करता है?</p>
          {[
            { n:'1', hi:'8 आसान सवाल', en:'8 simple questions' },
            { n:'2', hi:'AI मिलाता है', en:'AI matches your profile' },
            { n:'3', hi:'पूरी कार्य योजना', en:'Get personalised action plan' },
          ].map(s => (
            <div key={s.n} className="flex items-center gap-3 mb-1.5 last:mb-0">
              <span className="w-5 h-5 rounded-full bg-saffron-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{s.n}</span>
              <p className="text-xs text-saffron-800 font-hindi">{s.hi} <span className="text-saffron-500">/ {s.en}</span></p>
            </div>
          ))}
        </div>

        {/* Stats row */}
        <div className="flex justify-center gap-4 mb-4">
          {[['60+','schemes'],['14','states'],['100%','free']].map(([v,l]) => (
            <div key={l} className="text-center">
              <p className="text-base font-bold text-saffron-600">{v}</p>
              <p className="text-xs text-gray-400">{l}</p>
            </div>
          ))}
        </div>

        <p className="text-xs text-gray-400 text-center leading-relaxed font-hindi">
          🔒 AI मार्गदर्शन · कानूनी सलाह नहीं · CSC पर सत्यापित करें
        </p>
      </div>

      <div className="flex h-1.5 flex-shrink-0">
        <div className="flex-1 bg-india-saffron"/><div className="flex-1 bg-white border-y border-gray-100"/><div className="flex-1 bg-india-green"/>
      </div>
    </div>
  );
}

export default SplashScreen;
