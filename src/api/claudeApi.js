/**
 * YOJNASETU — Gemini API Handler v3
 * Now passes language to buildSystemPrompt for true multilingual support.
 */

import buildSystemPrompt     from '../prompts/systemPrompt';
import { buildMatchingPrompt }  from '../prompts/matchingPrompt';
import { buildActionPlanPrompt }from '../prompts/actionPlanPrompt';

const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_URL   = (key) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${key}`;
const PROXY_URL    = '/api/gemini';

function toGeminiMessages(messages) {
  return messages.map(m => ({
    role:  m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));
}

async function callGemini({ system, messages, maxTokens = 1024, temperature = 0.3 }, retries = 2) {
  const IS_PROD = import.meta.env.PROD;

  const body = {
    system_instruction: { parts: [{ text: system }] },
    contents:           toGeminiMessages(messages),
    generationConfig: {
      temperature,
      maxOutputTokens: maxTokens,
      candidateCount:  1,
      thinkingConfig: { thinkingBudget: 0 },
    },
  };

  let response;

  if (IS_PROD) {
    response = await fetch(PROXY_URL, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(body),
    });
  } else {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        'Missing API key.\n' +
        'Add VITE_GEMINI_API_KEY=AIzaSy... to your .env file.\n' +
        'Get a free key at: https://aistudio.google.com/apikey'
      );
    }
    response = await fetch(GEMINI_URL(apiKey), {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(body),
    });
  }

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    const msg = err?.error?.message ?? `HTTP ${response.status}`;

    if (msg.includes('high demand') && retries > 0) {
      await new Promise(r => setTimeout(r, 2000));
      return callGemini({ system, messages, maxTokens, temperature }, retries - 1);
    }

    throw new Error(`Gemini API error: ${msg}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('No text in Gemini response');
  return text;
}

// ── 1. CHAT — now language-aware ────────────────────────────────────────
export async function chat(history, language = 'hi') {
  const langNote = `\n\nIMPORTANT: Reply only in this language code: "${language}". Do not switch languages.`;

  const reply = await callGemini({
    system:      SYSTEM_PROMPT + langNote,
    messages:    history,
    maxTokens:   600,
    temperature: 0.5,
  });

  const profileComplete = reply.includes('PROFILE_COMPLETE:');
  let profile = null;

  if (profileComplete) {
    try {
      const after = reply.slice(reply.indexOf('PROFILE_COMPLETE:') + 'PROFILE_COMPLETE:'.length).trim();
      const open  = after.indexOf('{');
      let depth = 0, close = -1;
      for (let i = open; i < after.length; i++) {
        if (after[i] === '{') depth++;
        if (after[i] === '}') depth--;
        if (depth === 0) { close = i; break; }
      }
      profile = JSON.parse(after.slice(open, close + 1));
    } catch (e) { console.warn('Profile parse failed:', e); }
  }

  const displayReply = profileComplete
    ? reply.slice(0, reply.indexOf('PROFILE_COMPLETE:')).trim()
    : reply;

  return { reply: displayReply, profileComplete, profile };
}

// ── 2. MATCH ─────────────────────────────────────────────────────────────
export async function matchSchemes(profile) {
  const prompt = buildMatchingPrompt(profile);

  const raw = await callGemini({
    system:      'You are an eligibility analyzer. Respond ONLY with valid JSON. No markdown. No preamble. No explanation outside the JSON.',
    messages:    [{ role: 'user', content: prompt }],
    maxTokens:   8192,
    temperature: 0.1,
  });

  try {
    const open  = raw.indexOf('{');
    let depth = 0, close = -1;
    for (let i = open; i < raw.length; i++) {
      if (raw[i] === '{') depth++;
      if (raw[i] === '}') depth--;
      if (depth === 0) { close = i; break; }
    }
    return JSON.parse(raw.slice(open, close + 1));
  } catch (e) {
    console.error('Match JSON parse error. Raw:', raw.slice(0, 300));
    throw new Error('Matching engine returned invalid JSON. Please try again.');
  }
}

// ── 3. PLAN ──────────────────────────────────────────────────────────────
export async function generatePlan(profile, matchResult, language = 'hi') {
  const prompt = buildActionPlanPrompt(profile, matchResult, language);
  const langNote = `\n\nIMPORTANT: Reply only in this language code: "${language}". Do not switch languages.`;

  return callGemini({
    system:      'You are Setu, a warm and helpful Indian government welfare advisor. Generate clear, practical, empowering action plans.' + langNote,
    messages:    [{ role: 'user', content: prompt }],
    maxTokens:   3000,
    temperature: 0.4,
  });
}
export default { chat, matchSchemes, generatePlan };
