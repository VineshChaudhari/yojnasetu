# 🌉 YojnaSetu · योजना सेतु

> **AI-powered welfare scheme navigator for India**  
> USAII Global AI Hackathon 2026 — College Track: AI for Life, Learning & Work

---

## What it does

YojnaSetu is a multilingual AI agent that helps India's most vulnerable citizens discover every government welfare scheme they qualify for — in Hindi or English, via any smartphone.

A citizen answers 8 simple questions. Setu (the AI advisor) identifies all matching schemes from a database of 60+ central and state programmes, calculates the total annual benefit, and generates a personalised step-by-step action plan in Hindi.

**The problem it solves:** India has 3,000+ welfare schemes but an estimated ₹1.5 lakh crore in entitlements goes unclaimed every year — not because schemes don't exist, but because the system is too complex to navigate without a middleman.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Add your Anthropic API key
cp .env.example .env
# Edit .env → add: VITE_ANTHROPIC_API_KEY=sk-ant-xxxxxxxx

# 3. Run development server
npm run dev

# 4. Open http://localhost:5173
```

Get your free API key at: **https://console.anthropic.com**

---

## Test the API (before running the UI)

```bash
# Run all tests
node scripts/test-api.mjs

# Individual tests
node scripts/test-api.mjs connect   # API connectivity
node scripts/test-api.mjs chat      # Hindi conversation
node scripts/test-api.mjs match     # Eligibility matching (Meena)
node scripts/test-api.mjs plan      # Action plan generation
```

---

## Try the Demo

When you open the app, tap one of the three demo profiles:
- 🌾 **Meena** — Widowed farmer, Rajasthan (flagship demo)
- 🏗️ **Ramesh** — Construction worker, Uttar Pradesh
- 🎓 **Priya** — Student with disability, Maharashtra

The demo skips the conversation and runs the full matching + plan pipeline immediately.

---

## Project Structure

```
src/
├── data/
│   ├── schemes.json        40 central government schemes (accurate eligibility)
│   ├── stateSchemes.json   20 state-specific schemes (10 states)
│   └── demoProfiles.js     3 pre-built test profiles
│
├── prompts/
│   ├── systemPrompt.js     Setu's personality, language, QUICK_REPLIES format
│   ├── matchingPrompt.js   Eligibility matching engine prompt
│   └── actionPlanPrompt.js Action plan generator prompt
│
├── api/
│   └── claudeApi.js        All 3 Anthropic API calls (chat, match, plan)
│
├── hooks/
│   └── useChat.js          Central state: phases, messages, quick replies, demo
│
└── components/
    ├── ChatWindow.jsx       Scrollable message history with phase indicators
    ├── MessageBubble.jsx    Individual chat bubbles (bold, Hindi support)
    ├── InputBar.jsx         Auto-expanding textarea + send button
    ├── QuickReplies.jsx     Tap-to-answer chip buttons (mobile-first)
    ├── DemoMode.jsx         One-click demo trigger panel
    ├── SchemeCard.jsx       Individual scheme card with confidence badge
    ├── ResultsPanel.jsx     4-tab results view (Schemes/Docs/Plan/Verify)
    ├── DocumentChecklist.jsx Interactive master document list with checkboxes
    ├── CSCLocator.jsx       Human verification layer — CSC finder + helpline
    └── ErrorBoundary.jsx    Catches React errors gracefully
```

---

## How the AI works (for judges)

**Why Claude beats a rules engine here:**

A rules-based eligibility checker would need 600+ hand-coded if/else conditions for 60 schemes × 10+ rules each. Every policy update would require code changes. It cannot handle ambiguous inputs like "I have some land" and cannot reason about compound conditions like "widowed farmer with two daughters under 10 who also does construction work."

Claude reads eligibility criteria in plain text and reasons about compound conditions dynamically — exactly like a human welfare advisor would — while outputting structured JSON for the UI.

**Three AI calls per session:**
1. `chat()` — Setu conversation, profile building (streaming friendly)
2. `matchSchemes()` — Eligibility matching against 60 schemes, returns ranked JSON
3. `generatePlan()` — Personalized action plan in Hindi/English

---

## Human in the Loop (Responsible AI)

- All outputs labeled **"AI guidance only — not legal advice"**
- Confidence scoring: 🟢 High / 🟡 Verify / 🟠 Confirm in person
- CSC Locator tab connects citizen to 500,000+ government verification centres
- National CSC helpline: **1800-121-3468** (free call)
- Action plan printable for taking to CSC in person

---

## Deploy to Vercel (free)

```bash
npm install -g vercel
vercel --prod
# Add VITE_ANTHROPIC_API_KEY in Vercel dashboard → Settings → Environment Variables
```

⚠️ **Security note:** The current setup calls the Anthropic API directly from the browser (client-side). This exposes the API key in the browser. For production, move the API calls to a Vercel serverless function (`/api/chat.js`). For hackathon demo purposes, client-side is acceptable.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + Tailwind CSS |
| AI Engine | Claude Sonnet 4.6 (Anthropic API) |
| Scheme Data | Custom JSON (myscheme.gov.in + state portals) |
| Languages | Hindi (Devanagari), English, Hinglish |
| Deployment | Vercel (free tier) |
| Fonts | Noto Sans + Noto Sans Devanagari |

---

## Demo Story — Meena

> Meena, 34, Rajasthan. Widowed farmer, 1.2 acres land, 2 daughters (8 and 11), monthly income ₹4,500.

Expected matches (minimum): PM-KISAN · Ayushman Bharat · PM Ujjwala · Widow Pension (IGNWPS) · Sukanya Samriddhi (2 daughters) · PM POSHAN · PMSBY · PMJJBY · NREGA · Swachh Bharat (toilet) · Rajasthan Chiranjeevi · Rajashri Yojana

**Total annual benefit: ₹80,000–₹1,20,000**

---

*Built for USAII Global AI Hackathon 2026 · Challenge Brief 4: Public Services*  
*"Fix Systems People Depend On"*
