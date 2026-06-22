/**
 * ResultsPanel v5 — Benefits chart, Text-to-Speech, CSC Forward button.
 * Hero + Tabs now scroll together with content (only Footer stays fixed).
 */
import { useState, useRef } from 'react';
import { SchemeCard }        from './SchemeCard';
import { DocumentChecklist } from './DocumentChecklist';
import { CSCLocator }        from './CSCLocator';
import { ShareButton }       from './ShareButton';

// ── Benefits mini-chart (CSS only, no library needed) ────────────────────
function BenefitsChart({ schemes, language }) {
  const withValue = schemes
    .filter(s => (s.annual_benefit_inr || 0) > 0 || (s.one_time_benefit_inr || 0) > 0)
    .slice(0, 6);

  if (withValue.length === 0) return null;

  const maxVal = Math.max(...withValue.map(s =>
    Math.max(s.annual_benefit_inr || 0, s.one_time_benefit_inr || 0)
  ));

  return (
    <div className="mt-3 space-y-2">
      <p className="text-xs text-white/70 font-hindi mb-2">
        {language === 'hi' ? '💰 लाभ का विवरण:' : '💰 Benefit breakdown:'}
      </p>
      {withValue.map((s, i) => {
        const val  = s.annual_benefit_inr > 0 ? s.annual_benefit_inr : s.one_time_benefit_inr;
        const pct  = Math.max((val / maxVal) * 100, 8);
        const name = language === 'hi' ? (s.name_hi || s.name_en) : s.name_en;
        const label = val >= 100000
          ? `₹${(val / 100000).toFixed(1)}L`
          : `₹${(val / 1000).toFixed(0)}K`;

        return (
          <div key={i} className="flex items-center gap-2">
            <p className="text-xs text-white/75 font-hindi truncate" style={{ width: '90px', flexShrink: 0, textAlign: 'right', fontSize: '10px' }}>
              {name.length > 14 ? name.slice(0, 13) + '…' : name}
            </p>
            <div className="flex-1 h-2 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white/75 rounded-full transition-all duration-700"
                style={{ width: `${pct}%` }} />
            </div>
            <p className="text-xs text-white font-bold" style={{ width: '40px', flexShrink: 0 }}>
              {label}
            </p>
          </div>
        );
      })}
    </div>
  );
}

// ── Text-to-Speech button ─────────────────────────────────────────────────
function TTSButton({ text, language }) {
  const [speaking, setSpeaking] = useState(false);
  const LANG = { hi:'hi-IN', en:'en-IN', mr:'mr-IN', bn:'bn-IN', ta:'ta-IN', te:'te-IN', gu:'gu-IN', kn:'kn-IN' };

  const toggle = () => {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const clean = (text || '')
      .replace(/---SECTION:.*---/g, '')
      .replace(/\*\*/g, '')
      .replace(/#{1,3}\s/g, '')
      .trim();

    const u = new SpeechSynthesisUtterance(clean);
    u.lang = LANG[language] || 'hi-IN';
    u.rate = 0.88;
    u.onend  = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  if (!window.speechSynthesis) return null;

  return (
    <button onClick={toggle}
      className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold transition-all active:scale-95 border font-hindi
        ${speaking
          ? 'bg-red-50 border-red-200 text-red-700 animate-pulse'
          : 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100'
        }`}
      style={{ flex: 1 }}
    >
      {speaking ? '⏹ Stop' : `🔊 ${language === 'hi' ? 'सुनें' : 'Listen'}`}
    </button>
  );
}

// ── CSC Forward button ────────────────────────────────────────────────────
function CSCForwardButton({ matchResult, citizenProfile, language }) {
  const count  = matchResult?.matched_schemes?.length ?? 0;
  const annual = matchResult?.total_annual_benefit_inr ?? 0;
  const state  = citizenProfile?.state ?? 'India';
  const occ    = citizenProfile?.occupation ?? 'citizen';

  const top5 = (matchResult?.matched_schemes ?? []).slice(0, 5)
    .map(s => `• ${s.name_en} [${s.confidence}]`).join('\n');

  const msg = `🏛️ *YojnaSetu — CSC Worker Request*\n\nA citizen from *${state}* (${occ}) needs help applying for schemes.\n\n*Schemes matched:* ${count}\n*Annual benefit:* ₹${annual.toLocaleString('en-IN')}\n\n*Top schemes:*\n${top5}\n\n*Action required:* Please help verify eligibility and assist with applications.\n\n🌐 yojnasetu.vercel.app`;

  const forward = () => window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');

  return (
    <button onClick={forward}
      className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold hover:bg-blue-100 active:scale-95 transition-all font-hindi"
      style={{ flex: 1 }}
    >
      📤 {language === 'hi' ? 'CSC को भेजें' : 'Forward to CSC'}
    </button>
  );
}

// ── Plan section parser ───────────────────────────────────────────────────
function parsePlan(text) {
  if (!text) return [{ name:'PLAN', content:'' }];
  const rx = /---SECTION:\s*(\w+)---/g;
  const ms = [...text.matchAll(rx)];
  if (!ms.length) return [{ name:'PLAN', content:text }];
  return ms.map((m, i) => ({
    name: m[1],
    content: text.slice(m.index + m[0].length, ms[i+1]?.index ?? text.length).trim(),
  }));
}

const TABS = [
  { id:'schemes', icon:'🏛️', hi:'योजनाएं',    en:'Schemes'   },
  { id:'docs',    icon:'📋', hi:'दस्तावेज़',   en:'Documents' },
  { id:'plan',    icon:'📝', hi:'कार्य योजना', en:'Plan'      },
  { id:'verify',  icon:'✅', hi:'सत्यापन',    en:'Verify'    },
];

export function ResultsPanel({ matchResult, actionPlan, language, citizenProfile, onReset }) {
  const [tab,    setTab]    = useState('schemes');
  const [copied, setCopied] = useState(false);

  const schemes  = matchResult?.matched_schemes ?? [];
  const annual   = matchResult?.total_annual_benefit_inr ?? 0;
  const oneTime  = matchResult?.total_one_time_benefit_inr ?? 0;
  const planSecs = parsePlan(actionPlan);
  const state    = citizenProfile?.state ?? '';
  const high     = schemes.filter(s => s.confidence === 'high').length;
  const verify   = schemes.filter(s => s.confidence === 'verify').length;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(actionPlan ?? '').catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">

      {/* ── Scroll container: Hero + Tabs + Content all scroll together ── */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth:'none' }}>

        {/* ── Hero ──────────────────────────────────────────── */}
        <div className="bg-gradient-to-br from-saffron-500 to-saffron-600 px-5 py-4">
          <p className="text-xs text-white/75 font-hindi mb-1.5">
            🎉 {language === 'hi' ? 'आपके लिए मिलीं योजनाएं!' : 'Schemes found for you!'}
          </p>

          <div className="flex items-end justify-between mb-2">
            <div>
              <p className="text-5xl font-bold text-white leading-none">{schemes.length}</p>
              <p className="text-sm text-white/90 font-hindi mt-0.5">
                {language === 'hi' ? 'सरकारी योजनाएं' : 'Welfare Schemes'}
              </p>
            </div>
            {(annual > 0 || oneTime > 0) && (
              <div className="text-right">
                {annual > 0 && (
                  <>
                    <p className="text-2xl font-bold text-white">₹{annual.toLocaleString('en-IN')}</p>
                    <p className="text-xs text-white/75 font-hindi">{language === 'hi' ? 'प्रति वर्ष' : 'per year'}</p>
                  </>
                )}
                {oneTime > 0 && (
                  <p className="text-sm text-white/90 mt-0.5 font-hindi">
                    + ₹{oneTime.toLocaleString('en-IN')} {language === 'hi' ? 'एकमुश्त' : 'one-time'}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Confidence pills */}
          <div className="flex gap-2 mb-2">
            {high > 0 && <span className="text-xs bg-white/20 text-white px-2.5 py-0.5 rounded-full font-hindi">🟢 {high} {language === 'hi' ? 'पक्का' : 'Confirmed'}</span>}
            {verify > 0 && <span className="text-xs bg-white/20 text-white px-2.5 py-0.5 rounded-full font-hindi">🟠 {verify} {language === 'hi' ? 'सत्यापित करें' : 'Verify'}</span>}
          </div>

          {/* Benefits chart */}
          <BenefitsChart schemes={schemes} language={language} />

          {/* Summary */}
          {(matchResult?.summary_hi || matchResult?.summary_en) && (
            <p className="mt-3 text-xs text-white/90 bg-white/10 rounded-xl px-3 py-2 leading-relaxed font-hindi">
              {language === 'hi' ? matchResult.summary_hi : matchResult.summary_en}
            </p>
          )}

          {/* Action buttons */}
          <div className="flex gap-2 mt-3">
            <ShareButton matchResult={matchResult} language={language} />
          </div>
          <div className="flex gap-2 mt-2">
            <CSCForwardButton matchResult={matchResult} citizenProfile={citizenProfile} language={language} />
          </div>
        </div>

        {/* ── Tabs ──────────────────────────────────────────── */}
        <div className="flex bg-white border-b border-gray-100 sticky top-0 z-10">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 text-center border-b-2 transition-colors duration-200 ${tab === t.id ? 'border-saffron-500 text-saffron-600' : 'border-transparent text-gray-400'}`}>
              <span className="text-sm">{t.icon}</span>
              <span className="text-xs font-medium font-hindi leading-none">{language === 'hi' ? t.hi : t.en}</span>
            </button>
          ))}
        </div>

        {/* ── Content ───────────────────────────────────────── */}

        {/* SCHEMES */}
        {tab === 'schemes' && (
          <div className="p-4 space-y-3 pb-6">
            {schemes.length === 0
              ? <p className="text-center text-gray-500 text-sm py-10 font-hindi">{language === 'hi' ? 'कोई योजना नहीं मिली' : 'No schemes matched'}</p>
              : schemes.map((s, i) => <SchemeCard key={s.scheme_id} scheme={s} language={language} index={i} />)
            }
          </div>
        )}

        {/* DOCUMENTS */}
        {tab === 'docs' && (
          <div className="p-4 pb-6">
            <DocumentChecklist matchResult={matchResult} language={language} />
          </div>
        )}

        {/* PLAN */}
        {tab === 'plan' && (
          <div className="p-4 pb-6">
            <div className="flex gap-2 mb-4">
              <button onClick={handleCopy}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-saffron-50 border border-saffron-200 text-saffron-700 text-xs font-semibold hover:bg-saffron-100 active:scale-95 transition-all">
                {copied ? '✅ Copied!' : '📋 Copy'}
              </button>
              <button onClick={() => window.print()}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-100 active:scale-95 transition-all font-hindi">
                🖨️ {language === 'hi' ? 'प्रिंट' : 'Print'}
              </button>
              <TTSButton text={actionPlan} language={language} />
            </div>

            {planSecs.length > 0
              ? <div className="space-y-4">
                  {planSecs.map((sec, i) => (
                    <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                      {sec.name !== 'PLAN' && (
                        <div className="px-4 pt-3 pb-1 border-b border-gray-50">
                          <p className="text-xs font-bold text-saffron-500 uppercase tracking-wider">{sec.name.replace(/_/g,' ')}</p>
                        </div>
                      )}
                      <p className="px-4 py-3 text-xs text-gray-700 leading-relaxed whitespace-pre-wrap font-hindi">{sec.content}</p>
                    </div>
                  ))}
                </div>
              : <div className="text-center py-12">
                  <div className="w-8 h-8 border-2 border-saffron-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-sm text-gray-500 font-hindi">{language === 'hi' ? 'कार्य योजना तैयार हो रही है...' : 'Preparing action plan...'}</p>
                </div>
            }
          </div>
        )}

        {/* VERIFY */}
        {tab === 'verify' && (
          <div className="p-4 pb-6">
            <CSCLocator state={state} language={language} />
          </div>
        )}

      </div>

      {/* ── Footer (stays fixed, does not scroll) ────────────── */}
      <div className="flex-shrink-0 px-4 py-3 border-t border-gray-100 bg-white print:hidden">
        <button onClick={onReset}
          className="w-full py-3 rounded-2xl bg-gray-100 hover:bg-gray-200 active:scale-95 text-gray-700 text-sm font-medium transition-all font-hindi">
          🔄 {language === 'hi' ? 'नई खोज शुरू करें' : 'Start a new search'}
        </button>
      </div>
    </div>
  );
}

export default ResultsPanel;
