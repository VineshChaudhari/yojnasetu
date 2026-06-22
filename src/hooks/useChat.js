/**
 * YOJNASETU — useChat Hook v5
 * Passes language to chat() API, updates impact counter in localStorage.
 */
import { useState, useCallback, useRef } from 'react';
import { chat, matchSchemes, generatePlan } from '../api/claudeApi';

const INITIAL_MSGS = {
  hi: { role:'assistant', content:`नमस्ते! मैं सेतु हूं 🙏\n\nआपकी सरकारी योजनाओं तक पहुंचने में मदद के लिए यहां हूं। बस 8 आसान सवाल पूछूंगा और बताऊंगा कि आप किन योजनाओं के पात्र हैं।\n\n**शुरू करते हैं — आप किस राज्य में रहते हैं?**`, quickReplies:['Rajasthan','Uttar Pradesh','Maharashtra','Madhya Pradesh','Bihar','अन्य राज्य'] },
  en: { role:'assistant', content:`Hello! I'm Setu 🙏\n\nI'm here to help you find every government welfare scheme you're entitled to. I'll ask 8 simple questions and show you exactly which schemes you qualify for.\n\n**Let's begin — which state do you live in?**`, quickReplies:['Rajasthan','Uttar Pradesh','Maharashtra','Madhya Pradesh','Bihar','Other state'] },
  mr: { role:'assistant', content:`नमस्कार! मी सेतू आहे 🙏\n\nतुम्हाला मिळणाऱ्या सरकारी योजना शोधण्यास मी इथे आहे. फक्त ८ सोपे प्रश्न विचारेन आणि सांगेन कोणत्या योजनांसाठी तुम्ही पात्र आहात.\n\n**तुम्ही कोणत्या राज्यात राहता?**`, quickReplies:['Maharashtra','Rajasthan','UP','MP','इतर राज्य'] },
  bn: { role:'assistant', content:`নমস্কার! আমি সেতু 🙏\n\nআপনার প্রাপ্য সরকারি প্রকল্পগুলি খুঁজে পেতে আমি এখানে আছি। মাত্র ৮টি সহজ প্রশ্নের মাধ্যমে আপনি কোন কোন প্রকল্পের যোগ্য তা জানাব।\n\n**শুরু করি — আপনি কোন রাজ্যে থাকেন?**`, quickReplies:['West Bengal','Rajasthan','UP','Maharashtra','অন্য রাজ্য'] },
  ta: { role:'assistant', content:`வணக்கம்! நான் சேது 🙏\n\nநீங்கள் பெறக்கூடிய அரசு திட்டங்களை கண்டுபிடிக்க இங்கே உள்ளேன். 8 எளிய கேள்விகள் கேட்டு எந்த திட்டங்களுக்கு தகுதியானவர் என்று சொல்கிறேன்.\n\n**எந்த மாநிலத்தில் வசிக்கிறீர்கள்?**`, quickReplies:['Tamil Nadu','Maharashtra','UP','Rajasthan','மற்றவை'] },
  te: { role:'assistant', content:`నమస్కారం! నేను సేతు 🙏\n\nమీకు అర్హమైన ప్రభుత్వ పథకాలు కనుగొనడానికి ఇక్కడ ఉన్నాను. 8 సులభమైన ప్రశ్నలు అడిగి మీరు ఏ పథకాలకు అర్హులో చెప్తాను.\n\n**మీరు ఏ రాష్ట్రంలో నివసిస్తున్నారు?**`, quickReplies:['Telangana','Andhra Pradesh','Maharashtra','UP','ఇతర'] },
  gu: { role:'assistant', content:`નમસ્તે! હું સેતુ છું 🙏\n\nતમને મળવા પાત્ર સરકારી યોજનાઓ શોધવા અહીં છું. ફક્ત ૮ સરળ પ્રશ્નો પૂછીને બતાવીશ કે કઈ યોજનાઓ માટે પાત્ર છો.\n\n**તમે કઈ રાજ્યમાં રહો છો?**`, quickReplies:['Gujarat','Maharashtra','Rajasthan','MP','અન્ય'] },
  kn: { role:'assistant', content:`ನಮಸ್ಕಾರ! ನಾನು ಸೇತು 🙏\n\nನಿಮಗೆ ಸಿಗಬೇಕಾದ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಲು ಇಲ್ಲಿದ್ದೇನೆ. 8 ಸರಳ ಪ್ರಶ್ನೆಗಳ ಮೂಲಕ ಯಾವ ಯೋಜನೆಗಳಿಗೆ ಅರ್ಹರು ಎಂದು ತಿಳಿಸುತ್ತೇನೆ.\n\n**ನೀವು ಯಾವ ರಾಜ್ಯದಲ್ಲಿ ವಾಸಿಸುತ್ತೀರಿ?**`, quickReplies:['Karnataka','Maharashtra','UP','Rajasthan','ಇತರ'] },
};

function getInitMsg(lang) {
  return INITIAL_MSGS[lang] || INITIAL_MSGS.hi;
}

function parseReply(raw) {
  const match = raw.match(/QUICK_REPLIES:\s*(\[[\s\S]*?\])/);
  let quickReplies = [];
  if (match) { try { quickReplies = JSON.parse(match[1]); } catch(_){} }
  const displayText = raw.replace(/QUICK_REPLIES:\s*\[[\s\S]*?\]/, '').trim();
  return { displayText, quickReplies };
}

function updateImpactStats(schemesFound = 0) {
  try {
    const s = parseInt(localStorage.getItem('ys_searches') || '0') + 1;
    const sc = parseInt(localStorage.getItem('ys_schemes')  || '0') + schemesFound;
    localStorage.setItem('ys_searches', s);
    localStorage.setItem('ys_schemes', sc);
  } catch(_) {}
}

export function useChat(initialLang = 'hi') {
  const initMsg = getInitMsg(initialLang);
  const [messages,       setMessages]       = useState([initMsg]);
  const [phase,          setPhase]          = useState('chat');
  const [quickReplies,   setQuickReplies]   = useState(initMsg.quickReplies);
  const [citizenProfile, setCitizenProfile] = useState(null);
  const [matchResult,    setMatchResult]    = useState(null);
  const [actionPlan,     setActionPlan]     = useState(null);
  const [isLoading,      setIsLoading]      = useState(false);
  const [error,          setError]          = useState(null);
  const [language,       setLanguage]       = useState(initialLang);
  const [questionCount,  setQuestionCount]  = useState(0);
  const messagesRef = useRef([initMsg]);

  const pushMessage = useCallback((role, content, qr = []) => {
    const msg = { role, content, quickReplies: role === 'assistant' ? qr : [] };
    messagesRef.current = [...messagesRef.current, msg];
    setMessages([...messagesRef.current]);
    if (role === 'assistant') setQuickReplies(qr);
  }, []);

  const runMatchingPipeline = useCallback(async (profile, lang) => {
    try {
      setPhase('matching');
      pushMessage('assistant',
        lang === 'en'
          ? '🔍 Checking all government schemes that match your profile...\n_(15–20 seconds)_'
          : '🔍 आपके लिए सभी योजनाओं की जांच हो रही है...\n_(15-20 सेकंड)_'
      );

      const result = await matchSchemes(profile);
      setMatchResult(result);

      const count  = result.matched_schemes?.length ?? 0;
      const annual = result.total_annual_benefit_inr ?? 0;
      const once   = result.total_one_time_benefit_inr ?? 0;

      updateImpactStats(count); // ← update localStorage counter

      pushMessage('assistant',
        lang === 'en'
          ? `✅ **Great news!** You may be eligible for **${count} schemes!**\n\n💰 Annual benefit: **₹${annual.toLocaleString('en-IN')}**${once > 0 ? `\n🎁 One-time: **₹${once.toLocaleString('en-IN')}**` : ''}\n\nPreparing your action plan...`
          : `✅ **बेहतरीन!** आप **${count} योजनाओं** के पात्र हो सकते हैं!\n\n💰 सालाना लाभ: **₹${annual.toLocaleString('en-IN')}**${once > 0 ? `\n🎁 एकमुश्त: **₹${once.toLocaleString('en-IN')}**` : ''}\n\nकार्य योजना तैयार हो रही है...`
      );

      setPhase('planning');
      const plan = await generatePlan(profile, result, lang);
      setActionPlan(plan);
      setPhase('results');

    } catch(err) {
      setPhase('error');
      pushMessage('assistant', `❌ Error: ${err.message}\n\nCSC helpline: **1800-121-3468**`);
    }
  }, [pushMessage]);

  const sendMessage = useCallback(async (userText) => {
    if (!userText.trim() || isLoading || phase !== 'chat') return;
    setQuickReplies([]);
    setIsLoading(true);
    setQuestionCount(prev => prev + 1);

    const userMsg = { role:'user', content:userText, quickReplies:[] };
    const history = [...messagesRef.current, userMsg];
    messagesRef.current = history;
    setMessages([...history]);

    try {
      const apiHistory = history.map(m => ({ role:m.role, content:m.content }));
      const { reply, profileComplete, profile } = await chat(apiHistory, language); // ← passes language
      const { displayText, quickReplies: qr } = parseReply(reply);
      pushMessage('assistant', displayText, qr);

      if (profileComplete && profile) {
        setCitizenProfile(profile);
        setTimeout(() => runMatchingPipeline(profile, language), 600);
      }
    } catch(err) {
      pushMessage('assistant', `❌ ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, phase, language, pushMessage, runMatchingPipeline]);

  const runDemo = useCallback(async (demoProfile, demoLang = 'hi', demoInfo = null) => {
    if (isLoading) return;
    setLanguage(demoLang);
    setCitizenProfile(demoProfile);
    setQuestionCount(8);

    let intro;
    if (demoInfo) {
      const label = demoLang === 'hi' ? demoInfo.labelHi : demoInfo.label;
      const desc  = demoLang === 'hi' ? demoInfo.intro_hi : demoInfo.intro_en;
      intro = `${demoInfo.emoji} **Demo: ${label}**\n\n${desc}\n\n${demoLang === 'en' ? 'Finding schemes...' : 'योजनाएं खोज रहे हैं...'}`;
    } else {
      intro = '🌾 Demo mode — loading profile...';
    }

    const initMsg = getInitMsg(demoLang);
    messagesRef.current = [initMsg, { role:'assistant', content:intro, quickReplies:[] }];
    setMessages([...messagesRef.current]);
    setQuickReplies([]);
    await runMatchingPipeline(demoProfile, demoLang);
  }, [isLoading, runMatchingPipeline]);

  const toggleLanguage = useCallback(() => {
    setLanguage(prev => prev === 'hi' ? 'en' : 'hi');
  }, []);

  const reset = useCallback((lang = 'hi') => {
    const initMsg = getInitMsg(lang);
    messagesRef.current = [initMsg];
    setMessages([initMsg]);
    setPhase('chat');
    setQuickReplies(initMsg.quickReplies);
    setCitizenProfile(null);
    setMatchResult(null);
    setActionPlan(null);
    setIsLoading(false);
    setError(null);
    setLanguage(lang);
    setQuestionCount(0);
  }, []);

  return {
    messages, phase, quickReplies, citizenProfile,
    matchResult, actionPlan, isLoading, error,
    language, questionCount,
    sendMessage, runDemo, reset, toggleLanguage,
  };
}

export default useChat;
