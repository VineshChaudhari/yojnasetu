#!/usr/bin/env node
/**
 * YOJNASETU — API Test Runner (Gemini)
 * Run: node scripts/test-api.mjs
 */
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dir = dirname(fileURLToPath(import.meta.url));

function loadEnv() {
  try {
    const content = readFileSync(resolve(__dir, '../.env'), 'utf8');
    content.split('\n').forEach(line => {
      const [key, ...vals] = line.split('=');
      if (key && !key.startsWith('#')) process.env[key.trim()] = vals.join('=').trim();
    });
  } catch (_) {}
}
loadEnv();

const API_KEY    = process.env.VITE_GEMINI_API_KEY;
const MODEL      = 'gemini-2.0-flash';
const GEMINI_URL = (k) => `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${k}`;

const C = { green:'\x1b[32m', red:'\x1b[31m', yellow:'\x1b[33m', cyan:'\x1b[36m', bold:'\x1b[1m', reset:'\x1b[0m' };
const ok   = m => console.log(`${C.green}✅ ${m}${C.reset}`);
const fail = m => console.log(`${C.red}❌ ${m}${C.reset}`);
const info = m => console.log(`${C.cyan}ℹ  ${m}${C.reset}`);
const head = m => console.log(`\n${C.bold}${C.yellow}── ${m} ──${C.reset}`);

async function callGemini(system, messages, maxTokens = 512) {
  if (!API_KEY) throw new Error('VITE_GEMINI_API_KEY not set in .env');
  const res = await fetch(GEMINI_URL(API_KEY), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: system }] },
      contents: messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      generationConfig: { temperature: 0.3, maxOutputTokens: maxTokens }
    })
  });
  if (!res.ok) { const e = await res.json(); throw new Error(`HTTP ${res.status}: ${e?.error?.message}`); }
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

const MEENA = {
  state:"Rajasthan", occupation:"farmer", annual_income_inr:54000,
  family_size:3, land_acres:1.2, has_bpl_card:true, has_ration_card:true,
  has_aadhaar:true, has_bank_account:true, caste_category:"OBC",
  is_widow:true, is_disabled:false, disability_percentage:null,
  has_girl_children:true, girl_children_ages:[8,11],
  children_in_govt_school:true, is_pregnant_or_new_mother:false,
  no_toilet:true, no_electricity:false, no_lpg:true,
  is_construction_worker:false, is_street_vendor:false,
  is_artisan:false, artisan_trade:null, is_migrant_worker:false,
  age:34, gender:"female"
};

async function testConnect() {
  head('TEST 1: Gemini API Connectivity');
  try {
    const r = await callGemini('Reply only with: YOJNASETU_OK', [{ role:'user', content:'ping' }], 32);
    r.includes('YOJNASETU_OK') ? ok('Gemini connected!') : ok(`Response received: ${r.slice(0,60)}`);
  } catch(e) { fail(e.message); }
}

async function testHindi() {
  head('TEST 2: Hindi Conversation');
  try {
    const r = await callGemini(
      'You are Setu, a Hindi welfare advisor. Say namaste in Hindi and ask which state the user is from. End with QUICK_REPLIES: ["Rajasthan","UP","Maharashtra"]',
      [{ role:'user', content:'Namaste' }], 300
    );
    ok(`Response: ${r.length} chars`);
    /[\u0900-\u097F]/.test(r) ? ok('Hindi text detected ✓') : fail('No Hindi detected');
    r.includes('QUICK_REPLIES') ? ok('QUICK_REPLIES present ✓') : fail('No QUICK_REPLIES');
    info(r.slice(0,200));
  } catch(e) { fail(e.message); }
}

async function testMatch() {
  head('TEST 3: Scheme Matching (Meena)');
  info('This takes ~10 seconds...');
  const schemes = JSON.parse(readFileSync(resolve(__dir,'../src/data/schemes.json'),'utf8')).slice(0,15);
  try {
    const r = await callGemini(
      'Respond ONLY with valid JSON. No markdown. No preamble.',
      [{ role:'user', content:`CITIZEN: ${JSON.stringify(MEENA)}\nSCHEMES: ${JSON.stringify(schemes)}\nReturn: {"matched_schemes":[{"scheme_id":"","name_en":"","confidence":"high","annual_benefit_inr":0}],"total_annual_benefit_inr":0}` }],
      2048
    );
    const data = JSON.parse(r.replace(/```json|```/g,'').trim());
    ok(`${data.matched_schemes?.length} schemes matched`);
    ok(`Total benefit: ₹${data.total_annual_benefit_inr?.toLocaleString('en-IN')}`);
    data.matched_schemes?.slice(0,3).forEach((s,i) => info(`  ${i+1}. ${s.name_en} [${s.confidence}]`));
  } catch(e) { fail(e.message); }
}

async function main() {
  console.log(`\n${C.bold}${C.cyan}╔══════════════════════════════════════╗`);
  console.log(`║   YOJNASETU — GEMINI API TEST SUITE  ║`);
  console.log(`╚══════════════════════════════════════╝${C.reset}`);
  console.log(`Key: ${API_KEY ? API_KEY.slice(0,12)+'...' : '❌ NOT SET — add to .env'}\n`);
  if (!API_KEY) { fail('Add VITE_GEMINI_API_KEY=AIzaSy... to .env'); process.exit(1); }
  const t = Date.now();
  await testConnect();
  await testHindi();
  await testMatch();
  head(`Done in ${((Date.now()-t)/1000).toFixed(1)}s`);
}
main().catch(e => { fail(e.message); process.exit(1); });
