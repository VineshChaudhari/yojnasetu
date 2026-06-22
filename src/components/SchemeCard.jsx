/**
 * SchemeCard v2 — better layout, English/Hindi labels, cleaner expand.
 */
import { useState } from 'react';

const CONFIDENCE = {
  high:   { label: 'High Confidence', labelHi: 'पक्का पात्र',    badge: 'bg-green-100 text-green-800',   dot: 'bg-green-500'  },
  medium: { label: 'Likely Eligible', labelHi: 'संभवतः पात्र',   badge: 'bg-yellow-100 text-yellow-800', dot: 'bg-yellow-500' },
  verify: { label: 'Verify at CSC',   labelHi: 'CSC से सत्यापित', badge: 'bg-orange-100 text-orange-800', dot: 'bg-orange-400' },
};

const BORDER = {
  high: 'border-green-200 bg-green-50',
  medium: 'border-yellow-200 bg-yellow-50',
  verify: 'border-orange-200 bg-orange-50',
};

export function SchemeCard({ scheme, language = 'hi', index }) {
  const [open, setOpen] = useState(false);
  const conf = CONFIDENCE[scheme.confidence] || CONFIDENCE.verify;
  const bdr  = BORDER[scheme.confidence]    || BORDER.verify;

  const annual  = scheme.annual_benefit_inr  || 0;
  const oneTime = scheme.one_time_benefit_inr || 0;
  const name    = language === 'hi' ? (scheme.name_hi || scheme.name_en) : scheme.name_en;
  const nameAlt = language === 'hi' ? scheme.name_en : (scheme.name_hi || '');

  return (
    <div className={`rounded-2xl border ${bdr} overflow-hidden shadow-sm`}>
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full text-left p-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <span className="flex-shrink-0 w-7 h-7 rounded-full bg-saffron-500 text-white text-xs font-bold flex items-center justify-center mt-0.5">
              {index + 1}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 leading-tight font-hindi">{name}</p>
              {nameAlt && <p className="text-xs text-gray-400 mt-0.5 truncate">{nameAlt}</p>}
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
            {(annual > 0 || oneTime > 0) && (
              <span className="text-sm font-bold text-saffron-600">
                {annual > 0
                  ? `₹${annual.toLocaleString('en-IN')}/yr`
                  : `₹${oneTime.toLocaleString('en-IN')}`}
              </span>
            )}
            <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${conf.badge}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${conf.dot}`} />
              {language === 'hi' ? conf.labelHi : conf.label}
            </span>
          </div>
        </div>

        <p className="mt-2 text-xs text-gray-600 leading-relaxed pl-10 line-clamp-2 font-hindi">
          {scheme.benefit_en}
        </p>

        <div className="flex items-center gap-1 mt-2 pl-10">
          <span className="text-xs text-saffron-600 font-medium font-hindi">
            {open
              ? (language === 'hi' ? 'कम दिखाएं ↑' : 'Show less ↑')
              : (language === 'hi' ? 'पूरी जानकारी ↓' : 'Full details ↓')}
          </span>
        </div>
      </button>

      {open && (
        <div className="border-t border-gray-100 px-4 pb-4 pt-3 bg-white/80">

          {scheme.match_reason && (
            <div className="mb-3 text-xs text-gray-600 bg-white rounded-xl p-3 border border-gray-100">
              <span className="font-semibold text-gray-700">
                {language === 'hi' ? 'आप पात्र क्यों हैं: ' : 'Why you qualify: '}
              </span>
              {scheme.match_reason}
            </div>
          )}

          {scheme.documents_needed?.length > 0 && (
            <div className="mb-3">
              <p className="text-xs font-semibold text-gray-700 mb-1.5 font-hindi">
                {language === 'hi' ? '📋 ज़रूरी दस्तावेज़:' : '📋 Documents needed:'}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {scheme.documents_needed.map((doc, i) => (
                  <span key={i} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-lg font-hindi">
                    {doc}
                  </span>
                ))}
              </div>
            </div>
          )}

          {scheme.confidence_reason && (
            <div className={`mb-3 text-xs p-2.5 rounded-xl border-l-4 ${
              scheme.confidence === 'high'
                ? 'bg-green-50 border-green-400 text-green-800'
                : scheme.confidence === 'medium'
                ? 'bg-yellow-50 border-yellow-400 text-yellow-800'
                : 'bg-orange-50 border-orange-400 text-orange-800'
            }`}>
              {scheme.confidence_reason}
            </div>
          )}

          <div className="flex gap-2 mt-3">
            {scheme.apply_url && (
              <a href={scheme.apply_url} target="_blank" rel="noopener noreferrer"
                className="flex-1 text-center text-xs font-semibold py-2.5 rounded-xl bg-saffron-500 hover:bg-saffron-600 text-white transition-colors font-hindi">
                {language === 'hi' ? '🌐 ऑनलाइन आवेदन' : '🌐 Apply Online'}
              </a>
            )}
            <div className="flex-1 text-center text-xs py-2.5 rounded-xl bg-gray-100 text-gray-600 font-hindi leading-tight px-2">
              {scheme.apply_offline || 'CSC / District Office'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SchemeCard;
