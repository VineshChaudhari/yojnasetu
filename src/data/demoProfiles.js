/**
 * YOJNASETU — Demo Profiles v2
 * Each profile now has intro_hi + intro_en for correct demo messages.
 */

export const MEENA_PROFILE = {
  state: "Rajasthan", occupation: "farmer", annual_income_inr: 54000,
  family_size: 3, land_acres: 1.2, has_bpl_card: true, has_ration_card: true,
  has_aadhaar: true, has_bank_account: true, caste_category: "OBC",
  is_widow: true, is_disabled: false, disability_percentage: null,
  has_girl_children: true, girl_children_ages: [8, 11],
  children_in_govt_school: true, is_pregnant_or_new_mother: false,
  no_toilet: true, no_electricity: false, no_lpg: true,
  is_construction_worker: false, is_street_vendor: false,
  is_artisan: false, artisan_trade: null, is_migrant_worker: false,
  age: 34, gender: "female",
};

export const RAMESH_PROFILE = {
  state: "Uttar Pradesh", occupation: "construction_worker", annual_income_inr: 96000,
  family_size: 5, land_acres: null, has_bpl_card: false, has_ration_card: true,
  has_aadhaar: true, has_bank_account: true, caste_category: "SC",
  is_widow: false, is_disabled: false, disability_percentage: null,
  has_girl_children: true, girl_children_ages: [6],
  children_in_govt_school: true, is_pregnant_or_new_mother: false,
  no_toilet: false, no_electricity: true, no_lpg: true,
  is_construction_worker: true, is_street_vendor: false,
  is_artisan: false, artisan_trade: null, is_migrant_worker: true,
  age: 38, gender: "male",
};

export const PRIYA_PROFILE = {
  state: "Maharashtra", occupation: "student", annual_income_inr: 120000,
  family_size: 4, land_acres: null, has_bpl_card: true, has_ration_card: true,
  has_aadhaar: true, has_bank_account: true, caste_category: "SC",
  is_widow: false, is_disabled: true, disability_percentage: 60,
  has_girl_children: false, girl_children_ages: [],
  children_in_govt_school: false, is_pregnant_or_new_mother: false,
  no_toilet: false, no_electricity: false, no_lpg: false,
  is_construction_worker: false, is_street_vendor: false,
  is_artisan: false, artisan_trade: null, is_migrant_worker: false,
  age: 19, gender: "female",
};

export const ALL_DEMO_PROFILES = {
  meena: {
    profile:    MEENA_PROFILE,
    emoji:      '🌾',
    label:      'Meena — Widowed Farmer',
    labelHi:    'मीना — विधवा किसान',
    state:      'Rajasthan',
    intro_hi:   'मीना, 34 वर्ष, राजस्थान। विधवा किसान, 1.2 एकड़ ज़मीन, 2 बेटियां (8 और 11 साल), मासिक आय ₹4,500। शौचालय और गैस कनेक्शन नहीं है।',
    intro_en:   'Meena, 34, Rajasthan. Widowed farmer, 1.2 acres land, 2 daughters (ages 8 & 11), income ₹4,500/month. No toilet or LPG at home.',
  },
  ramesh: {
    profile:    RAMESH_PROFILE,
    emoji:      '🏗️',
    label:      'Ramesh — Construction Worker',
    labelHi:    'रमेश — निर्माण मज़दूर',
    state:      'Uttar Pradesh',
    intro_hi:   'रमेश, 38 वर्ष, उत्तर प्रदेश। SC प्रवासी निर्माण मज़दूर, परिवार में 5 सदस्य, मासिक आय ₹8,000। बिजली और LPG नहीं।',
    intro_en:   'Ramesh, 38, Uttar Pradesh. SC migrant construction worker, family of 5, income ₹8,000/month. No electricity or LPG connection.',
  },
  priya: {
    profile:    PRIYA_PROFILE,
    emoji:      '🎓',
    label:      'Priya — Student with Disability',
    labelHi:    'प्रिया — दिव्यांग छात्रा',
    state:      'Maharashtra',
    intro_hi:   'प्रिया, 19 वर्ष, महाराष्ट्र। SC छात्रा, 60% दिव्यांग, परिवार की मासिक आय ₹10,000। BPL राशन कार्ड है।',
    intro_en:   'Priya, 19, Maharashtra. SC student with 60% disability, family income ₹10,000/month. BPL ration card holder.',
  },
};

export default MEENA_PROFILE;
