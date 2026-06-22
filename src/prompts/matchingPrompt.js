/**
 * YOJNASETU — Matching Prompt v2
 * Day 3 upgrade: includes state schemes alongside central schemes.
 */
import centralSchemes from '../data/schemes.json';
import stateSchemes   from '../data/stateSchemes.json';

/**
 * Merge and filter schemes relevant to the citizen's state.
 * Central schemes always included. State schemes only for matching state.
 */
function getSchemesForProfile(profile) {
  const citizenState = (profile.state || '').toLowerCase();
  const relevantState = stateSchemes.filter(s => {
    const states = s.eligibility?.states;
    if (states === 'all') return true;
    if (Array.isArray(states)) {
      return states.some(st => st.toLowerCase() === citizenState);
    }
    return false;
  });
  return [...centralSchemes, ...relevantState];
}

export function buildMatchingPrompt(profile) {
  const allSchemes = getSchemesForProfile(profile);

  return `
You are an expert Indian government welfare scheme eligibility analyzer.
Analyze the citizen profile against ALL schemes and return only valid JSON.

== CITIZEN PROFILE ==
${JSON.stringify(profile, null, 2)}

== SCHEMES DATABASE (${allSchemes.length} schemes — central + state-specific) ==
${JSON.stringify(allSchemes, null, 2)}

== MATCHING RULES ==
- occupation "all" → everyone qualifies regardless of occupation
- gender "all" → any gender qualifies
- caste_categories "all" → no caste restriction
- null income limit → income is NOT a criterion for that scheme
- requires_bpl_card: false → BPL card NOT required
- states "all" → applies nationally; array → only those states
- When profile data is null/missing for a criterion → confidence: "verify" not "high"
- READ special_condition fields carefully — they often contain the real eligibility logic
- For widow pension (ignwps): is_widow must be true AND gender female AND has_bpl_card true
- For PMSY/APY pensions: age must be 18–40 at time of joining
- Be GENEROUS: if in doubt, include scheme with confidence "verify" — missing a scheme is worse than a false positive

== CRITICAL: RESPOND ONLY WITH VALID JSON. NO MARKDOWN. NO PREAMBLE. NO TEXT OUTSIDE THE JSON. ==

{
  "matched_schemes": [
    {
      "scheme_id": "string",
      "name_en": "string",
      "name_hi": "string",
      "benefit_en": "string",
      "annual_benefit_inr": number,
      "one_time_benefit_inr": number,
      "confidence": "high|medium|verify",
      "confidence_reason": "one sentence explaining confidence level",
      "match_reason": "plain language explanation why this person qualifies",
      "documents_needed": ["document1", "document2"],
      "apply_url": "string",
      "apply_offline": "string",
      "priority": number
    }
  ],
  "total_annual_benefit_inr": number,
  "total_one_time_benefit_inr": number,
  "summary_hi": "1-2 sentence summary in Hindi",
  "summary_en": "1-2 sentence summary in English",
  "critical_first_steps": ["step1", "step2", "step3"],
  "missing_documents": ["doc1", "doc2"],
  "benefits_cliff_warning": "string or null"
}

Priority scale (1=highest):
1 = High-value cash/insurance (PM-KISAN, PMSBY, PM-JAY, State health scheme)
2 = High one-time benefit (PMAY housing, SBM toilet, state girl child schemes)
3 = Regular recurring (pensions, scholarships, state monthly cash)
4 = Enabling services (PMJDY bank, eShram, UDID card)
5 = Supplementary benefits

Sort by priority ASC, then annual_benefit_inr DESC within same priority.
`;
}

export default buildMatchingPrompt;
