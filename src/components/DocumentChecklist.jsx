/**
 * DocumentChecklist — interactive master document list
 * Aggregates all documents across matched schemes, deduplicates,
 * and shows where to get each one with estimated time and cost.
 */

import { useState } from 'react';

// Master document directory — where to get each document
const DOC_DIRECTORY = {
  "Aadhaar card": {
    where_hi: "नज़दीकी Aadhaar Enrollment Centre (Post Office, CSC, या Bank)",
    where_en: "Nearest Aadhaar Enrollment Centre (Post Office, CSC, or Bank)",
    time_hi: "1-2 हफ़्ते",
    time_en: "1-2 weeks",
    cost: "Free",
    priority: 1,
    emoji: "🆔",
    tip_hi: "अगर Aadhaar है लेकिन Bank से link नहीं — वो भी करवाएं (बिल्कुल मुफ़्त)",
    tip_en: "If you have Aadhaar but it's not linked to your bank — get that done too (free)",
  },
  "Bank passbook": {
    where_hi: "नज़दीकी बैंक शाखा या CSC (Jan Dhan account — कोई minimum balance नहीं)",
    where_en: "Any bank branch or CSC (Jan Dhan account — no minimum balance)",
    time_hi: "उसी दिन",
    time_en: "Same day",
    cost: "Free (Jan Dhan)",
    priority: 1,
    emoji: "🏦",
    tip_hi: "बैंक में Aadhaar ज़रूर link करवाएं — इसके बिना DBT transfer नहीं होगा",
    tip_en: "Get Aadhaar linked to bank — without this, no government transfer will reach you",
  },
  "Ration card (BPL/AAY/NFSA)": {
    where_hi: "ज़िला रसद कार्यालय (District Food Office) या ग्राम पंचायत",
    where_en: "District Food Office or Gram Panchayat",
    time_hi: "2-4 हफ़्ते",
    time_en: "2-4 weeks",
    cost: "Free",
    priority: 2,
    emoji: "🟨",
    tip_hi: "अगर नाम पुराने ration card में है तो update करवाएं — नया कार्ड ज़रूरी नहीं",
    tip_en: "If your name is on an existing card, update it — you don't need a new card",
  },
  "BPL certificate": {
    where_hi: "ग्राम पंचायत या Block Development Office (BDO)",
    where_en: "Gram Panchayat or Block Development Office (BDO)",
    time_hi: "1-2 हफ़्ते",
    time_en: "1-2 weeks",
    cost: "Free",
    priority: 2,
    emoji: "📄",
    tip_hi: "SECC 2011 में नाम है तो BPL certificate की जगह SECC printout भी चलेगा",
    tip_en: "If listed in SECC 2011, a SECC printout can substitute the BPL certificate",
  },
  "Land ownership records (Khasra/Khatauni)": {
    where_hi: "तहसील कार्यालय (Tehsil Office) या Online bhulekh portal",
    where_en: "Tehsil Office or the state bhulekh (land records) online portal",
    time_hi: "1-3 दिन",
    time_en: "1-3 days",
    cost: "₹20-50",
    priority: 2,
    emoji: "🌾",
    tip_hi: "अधिकांश राज्यों में bhulekh.nic.in या राज्य bhulekh portal से online download करें",
    tip_en: "In most states, download online from bhulekh.nic.in or your state's land records portal",
  },
  "Husband's death certificate": {
    where_hi: "नगर पालिका / ग्राम पंचायत जहां मृत्यु हुई",
    where_en: "Municipal Office or Gram Panchayat where the death occurred",
    time_hi: "1-7 दिन",
    time_en: "1-7 days",
    cost: "₹10-50",
    priority: 1,
    emoji: "📋",
    tip_hi: "यह widow pension के लिए सबसे ज़रूरी दस्तावेज़ है — पहले यही लें",
    tip_en: "This is the most critical document for widow pension — get this first",
  },
  "Age proof (birth certificate/school certificate)": {
    where_hi: "स्कूल से Transfer Certificate या ग्राम पंचायत से जन्म प्रमाणपत्र",
    where_en: "Transfer Certificate from school or birth certificate from Gram Panchayat",
    time_hi: "2-5 दिन",
    time_en: "2-5 days",
    cost: "Free–₹50",
    priority: 3,
    emoji: "🗓️",
    tip_hi: "Aadhaar कार्ड पर जन्म तिथि है — कई जगह वो भी चलता है",
    tip_en: "Aadhaar has date of birth — many offices accept it as age proof",
  },
  "Girl child's birth certificate": {
    where_hi: "नगर पालिका / ग्राम पंचायत (जन्म के समय hospital में भी मिल सकता है)",
    where_en: "Municipal Office / Gram Panchayat (can also be obtained at hospital during birth)",
    time_hi: "1-3 दिन",
    time_en: "1-3 days",
    cost: "Free–₹50",
    priority: 2,
    emoji: "👶",
    tip_hi: "अगर बच्ची सरकारी अस्पताल में जन्मी है तो birth certificate वहीं से तुरंत मिलती है",
    tip_en: "If born in a government hospital, birth certificate is issued immediately there",
  },
  "Caste certificate (SC/ST/OBC)": {
    where_hi: "SDM (Sub-Divisional Magistrate) कार्यालय या तहसील — Revenue Officer से",
    where_en: "SDM (Sub-Divisional Magistrate) office or Tehsil — from Revenue Officer",
    time_hi: "1-3 हफ़्ते",
    time_en: "1-3 weeks",
    cost: "Free–₹100",
    priority: 2,
    emoji: "📜",
    tip_hi: "OBC के लिए 'Non-Creamy Layer certificate' अलग से चाहिए — SDM से मांगें",
    tip_en: "OBC needs a separate 'Non-Creamy Layer certificate' — request it from SDM",
  },
  "Disability certificate (80%+ from government hospital)": {
    where_hi: "ज़िला अस्पताल (District Hospital) का Medical Board",
    where_en: "Medical Board at the District Hospital",
    time_hi: "1-4 हफ़्ते",
    time_en: "1-4 weeks",
    cost: "Free",
    priority: 1,
    emoji: "♿",
    tip_hi: "UDID card बनवाना शुरू करें (swavlambancard.gov.in) — इससे सभी दिव्यांग योजनाएं मिलती हैं",
    tip_en: "Start UDID card process (swavlambancard.gov.in) — this unlocks all disability benefits",
  },
  "Passport size photo": {
    where_hi: "कोई भी photo studio या CSC",
    where_en: "Any photo studio or CSC",
    time_hi: "उसी दिन",
    time_en: "Same day",
    cost: "₹30-60",
    priority: 3,
    emoji: "📸",
    tip_hi: "एक बार 10-12 photos खिंचवा लें — कई योजनाओं में काम आएंगी",
    tip_en: "Get 10-12 copies in one go — they'll be needed for multiple schemes",
  },
  "Income certificate": {
    where_hi: "तहसील कार्यालय (Tehsil) — Tehsildar से",
    where_en: "Tehsil Office — from the Tehsildar",
    time_hi: "1-2 हफ़्ते",
    time_en: "1-2 weeks",
    cost: "Free–₹50",
    priority: 2,
    emoji: "💰",
    tip_hi: "Annual income लिखें — monthly नहीं। ज़्यादातर schemes annual income check करती हैं",
    tip_en: "Declare annual income — not monthly. Most schemes check annual income thresholds",
  },
  "Mobile number linked to Aadhaar": {
    where_hi: "कोई भी mobile shop या CSC (₹50-100 में Aadhaar से link हो जाता है)",
    where_en: "Any mobile shop or CSC (Aadhaar linking costs ₹50-100)",
    time_hi: "उसी दिन",
    time_en: "Same day",
    cost: "₹50-100",
    priority: 1,
    emoji: "📱",
    tip_hi: "यह बहुत ज़रूरी है — बिना linked number के OTP-based verification नहीं होगी",
    tip_en: "Critical step — without a linked mobile number, OTP verification won't work",
  },
  "90-day work certificate": {
    where_hi: "ठेकेदार (contractor) से लिखित — या Gram Panchayat Pradesh से स्व-घोषणा",
    where_en: "Written letter from your contractor — or self-declaration countersigned by Gram Pradhan",
    time_hi: "2-5 दिन",
    time_en: "2-5 days",
    cost: "Free",
    priority: 2,
    emoji: "🏗️",
    tip_hi: "BOCW Board के लिए यह सबसे ज़रूरी है। Self-declaration भी valid है — Pradhan से sign करवाएं",
    tip_en: "Required for BOCW registration. Self-declaration is valid — get it signed by Gram Pradhan",
  },
  "School enrollment certificate": {
    where_hi: "स्कूल के Headmaster से Bonafide Certificate",
    where_en: "Bonafide Certificate from School Headmaster",
    time_hi: "1-2 दिन",
    time_en: "1-2 days",
    cost: "Free",
    priority: 2,
    emoji: "🏫",
    tip_hi: "Scholarship के लिए school का UDISE code भी note करें — NSP portal में चाहिए",
    tip_en: "Also note your school's UDISE code — required on the NSP scholarship portal",
  },
};

function getDocInfo(docName) {
  // Fuzzy match document name to directory
  const lower = docName.toLowerCase();
  for (const [key, val] of Object.entries(DOC_DIRECTORY)) {
    if (lower.includes(key.toLowerCase().split(' ')[0])) return { name: key, ...val };
  }
  return { name: docName, where_hi: "ज़िला कार्यालय या CSC से", where_en: "District office or CSC", time_hi: "varies", time_en: "varies", cost: "Varies", priority: 3, emoji: "📄" };
}

export function DocumentChecklist({ matchResult, language = 'hi' }) {
  // Aggregate all unique documents across all schemes
  const allDocs = new Set();
  matchResult?.matched_schemes?.forEach(s => {
    s.documents_needed?.forEach(d => allDocs.add(d));
  });

  const docList = [...allDocs]
    .map(d => getDocInfo(d))
    .sort((a, b) => (a.priority || 3) - (b.priority || 3));

  const [checked, setChecked] = useState({});

  const toggle = (name) => setChecked(prev => ({ ...prev, [name]: !prev[name] }));
  const doneCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="rounded-2xl border border-gray-200 overflow-hidden bg-white">

      {/* Header */}
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-gray-800 font-hindi">
            📋 {language === 'hi' ? 'दस्तावेज़ चेकलिस्ट' : 'Document Checklist'}
          </p>
          <p className="text-xs text-gray-500 font-hindi mt-0.5">
            {language === 'hi'
              ? `सभी योजनाओं के लिए — ${docList.length} दस्तावेज़`
              : `For all matched schemes — ${docList.length} documents`}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-saffron-500">{doneCount}/{docList.length}</p>
          <p className="text-xs text-gray-400 font-hindi">
            {language === 'hi' ? 'तैयार' : 'ready'}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-gray-100">
        <div
          className="h-full bg-saffron-500 transition-all duration-300"
          style={{ width: `${docList.length ? (doneCount / docList.length) * 100 : 0}%` }}
        />
      </div>

      {/* Document list */}
      <div className="divide-y divide-gray-50">
        {docList.map((doc) => {
          const isChecked = !!checked[doc.name];
          return (
            <div
              key={doc.name}
              className={`px-4 py-3 transition-colors ${isChecked ? 'bg-green-50' : 'bg-white'}`}
            >
              <div className="flex items-start gap-3">
                {/* Checkbox */}
                <button
                  onClick={() => toggle(doc.name)}
                  className={`flex-shrink-0 w-5 h-5 rounded mt-0.5 border-2 flex items-center justify-center transition-all ${
                    isChecked
                      ? 'bg-green-500 border-green-500'
                      : 'border-gray-300 hover:border-saffron-400'
                  }`}
                >
                  {isChecked && (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>

                {/* Doc info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span>{doc.emoji}</span>
                    <p className={`text-sm font-medium font-hindi leading-tight ${isChecked ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                      {doc.name}
                    </p>
                    {doc.priority === 1 && (
                      <span className="flex-shrink-0 text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full font-medium">
                        {language === 'hi' ? 'ज़रूरी' : 'Priority'}
                      </span>
                    )}
                  </div>

                  {!isChecked && (
                    <div className="mt-1.5 space-y-1">
                      <p className="text-xs text-gray-500 font-hindi leading-relaxed">
                        📍 {language === 'hi' ? doc.where_hi : doc.where_en}
                      </p>
                      <div className="flex gap-3">
                        <span className="text-xs text-blue-600 font-hindi">
                          ⏱ {language === 'hi' ? doc.time_hi : doc.time_en}
                        </span>
                        <span className="text-xs text-green-600 font-hindi">
                          💸 {doc.cost}
                        </span>
                      </div>
                      {doc.tip_hi && (
                        <p className="text-xs text-saffron-700 bg-saffron-50 rounded-lg px-2 py-1.5 leading-relaxed font-hindi">
                          💡 {language === 'hi' ? doc.tip_hi : doc.tip_en}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer tip */}
      <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
        <p className="text-xs text-gray-500 text-center font-hindi">
          {language === 'hi'
            ? '💡 CSC जाने से पहले सभी documents की 2-2 photocopies बनवा लें'
            : '💡 Make 2 photocopies of each document before visiting CSC'}
        </p>
      </div>
    </div>
  );
}

export default DocumentChecklist;
