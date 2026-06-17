import type { College, CollegeApplicationFormat, EssayPrompt } from '../types';

// ============================================================================
// College application format specs
// Reflects 2024–2026 cycle structures. Verify on official sites each Aug.
// Essay prompts rotate — prompt *shape* (word count, count, topic area) is
// more stable than exact wording. Fields marked [VERIFY] change yearly.
// ============================================================================

// ---- Common App standard shape (reused by most Common App schools) ----------
const COMMON_APP_ACTIVITY_FORMAT = {
  maxSlots: 10,
  titleMaxChars: 50,
  descMaxChars: 150,
  requiresHoursPerWeek: true,
  requiresWeeksPerYear: true,
  requiresGradeLevels: true,
  hasElaborateOnOne: false,
} as const;

const COMMON_APP_HONORS_FORMAT = {
  maxSlots: 5,
  titleMaxChars: 100,
  splitScholasticNonScholastic: false,
} as const;

// ============================================================================
// MIT — unique portal, 4 activities, 5/5 distinctions, no Common App
// ============================================================================
const MIT_ESSAYS: EssayPrompt[] = [
  { id: 'mit-bg',       label: 'Background / Community',        prompt: 'Describe the world you come from and how it has shaped your dreams and aspirations.', wordLimit: 225, required: true, notes: 'Use Seongnam + Korea + Ethiopia intersection.' },
  { id: 'mit-field',    label: 'Field of Study',                prompt: 'What field of study appeals to you the most? Why?',                                   wordLimit: 100, required: true, notes: '100 words — pick ONE lane. EECS + BCS is the right split for your arc.' },
  { id: 'mit-community',label: 'Contribution to Community',     prompt: 'Tell us about how you have contributed to a community.',                              wordLimit: 225, required: true, notes: 'Chairman → 20,000 beneficiaries story.' },
  { id: 'mit-challenge',label: 'Challenge / Setback',           prompt: 'Tell us about a time you faced a challenge, setback, or failure. How did you manage the situation?', wordLimit: 225, required: true, notes: 'NeuroVoice low-SNR — shows intellectual humility.' },
  { id: 'mit-pleasure', label: 'Pleasure',                      prompt: 'We know you lead a busy life, full of activity. What do you do simply for the pleasure of it?',        wordLimit: 225, required: true, notes: 'Swimming + something genuinely playful. NOT another project.' },
  { id: 'mit-elaborate',label: 'Elaborate on one activity',     prompt: 'Briefly elaborate on one of your activities.',                                        wordLimit: 200, required: true, notes: 'NeuroVoice — ALS patient story → technical problem → contribution → learning.' },
];

export const MIT_FORMAT: CollegeApplicationFormat = {
  platform: 'MIT Portal',
  activitySpec: {
    maxSlots: 4,
    titleMaxChars: 100,
    descMaxChars: 250,
    requiresHoursPerWeek: true,
    requiresWeeksPerYear: false,
    requiresGradeLevels: true,
    hasElaborateOnOne: true,
    elaborateWordLimit: 200,
  },
  awardSpec: {
    maxSlots: 10,
    titleMaxChars: 100,
    splitScholasticNonScholastic: true,
    scholasticSlots: 5,
    nonScholasticSlots: 5,
  },
  essays: MIT_ESSAYS,
  testPolicy: 'Required',
  additionalInfo: true,
  interviewPolicy: 'Optional',
  teacherRecs: 2,
  counselorRec: true,
  specialNotes: [
    'MIT uses its own portal — NOT Common App.',
    'Activities capped at 4. Pick: NeuroVoice / SPS / HALO / Chairman (or ATSI if it hits).',
    'Distinctions split Scholastic (5) + Non-Scholastic (5) = 10 total.',
    'One activity gets a ~200-word elaborate response.',
    'Do NOT use Additional Information as a 5th activity slot. Leave empty unless medical/family context.',
    'Test scores REQUIRED (SAT or ACT) starting 2025–2026 cycle.',
    'Video interview optional but strongly recommended for international.',
  ],
};

// ============================================================================
// Stanford — REA, Common App, 10 activities, 5 honors, 3 short + 3 shorter
// ============================================================================
const STANFORD_ESSAYS: EssayPrompt[] = [
  { id: 'ca-ps',     label: 'Common App Personal Statement', prompt: 'Common App essay (choose 1 of 7 prompts).', wordLimit: 650, required: true },
  { id: 'sf-meaning',  label: 'What matters most to you',      prompt: 'Briefly elaborate on what matters most to you and why.',                               wordLimit: 250, required: true, notes: '[VERIFY prompt wording yearly]' },
  { id: 'sf-roommate', label: 'Roommate letter',               prompt: 'Virtually all Stanford freshmen live on campus. Write a note to your future roommate.', wordLimit: 250, required: true },
  { id: 'sf-intellect',label: 'Intellectually engaging idea',  prompt: 'Tell us about an idea or an experience that makes you genuinely excited about learning.', wordLimit: 250, required: true },
  { id: 'sf-short1',   label: 'Short answer 1',                prompt: 'Name one thing you are looking forward to experiencing at Stanford.',                  wordLimit: 50,  required: true },
  { id: 'sf-short2',   label: 'Short answer 2',                prompt: 'When the choice is yours, what do you read, listen to, or watch?',                    wordLimit: 50,  required: true },
  { id: 'sf-short3',   label: 'Short answer 3',                prompt: 'List five things that are important to you.',                                         wordLimit: 50,  required: true },
];

export const STANFORD_FORMAT: CollegeApplicationFormat = {
  platform: 'Common App',
  activitySpec: { ...COMMON_APP_ACTIVITY_FORMAT },
  awardSpec: { ...COMMON_APP_HONORS_FORMAT },
  essays: STANFORD_ESSAYS,
  testPolicy: 'Required',
  additionalInfo: true,
  interviewPolicy: 'Informational',
  teacherRecs: 2,
  counselorRec: true,
  specialNotes: [
    'REA: single-choice early — cannot apply EA/ED to other private schools.',
    'Three 250-word short essays + three 50-word micro-prompts.',
    'Test-required reinstated for 2025–26 cycle.',
    'Intellectual vitality is the marquee quality; weave curiosity into every prompt.',
  ],
};

// ============================================================================
// Harvard — SCEA, Common App, 10 activities, 5 honors, 5 short essays ~150w
// ============================================================================
const HARVARD_ESSAYS: EssayPrompt[] = [
  { id: 'ca-ps',     label: 'Common App Personal Statement', prompt: 'Common App essay (choose 1 of 7 prompts).', wordLimit: 650, required: true },
  { id: 'hv-e1', label: 'Harvard supplement 1', prompt: 'Your background and your life experiences.',                                         wordLimit: 150, required: true, notes: '[VERIFY]' },
  { id: 'hv-e2', label: 'Harvard supplement 2', prompt: 'An intellectual experience that has meant the most to you.',                         wordLimit: 150, required: true },
  { id: 'hv-e3', label: 'Harvard supplement 3', prompt: 'Extracurricular activities, employment, and travel.',                                 wordLimit: 150, required: true },
  { id: 'hv-e4', label: 'Harvard supplement 4', prompt: 'How you hope to use your Harvard education.',                                         wordLimit: 150, required: true },
  { id: 'hv-e5', label: 'Harvard supplement 5', prompt: 'Top three things your roommates might like to know about you.',                       wordLimit: 150, required: true },
];

export const HARVARD_FORMAT: CollegeApplicationFormat = {
  platform: 'Common App',
  activitySpec: { ...COMMON_APP_ACTIVITY_FORMAT },
  awardSpec: { ...COMMON_APP_HONORS_FORMAT },
  essays: HARVARD_ESSAYS,
  testPolicy: 'Required',
  additionalInfo: true,
  interviewPolicy: 'Optional',
  teacherRecs: 2,
  counselorRec: true,
  specialNotes: [
    'SCEA: can apply to public REA/EA, but no other private EA/ED.',
    '5 short essays (≤150 words each) replaced the old 1 long essay in 2023–24.',
    'Test-required restored for 2025–26.',
  ],
};

// ============================================================================
// Princeton — SCEA, Common App, 10 activities, 5 honors, graded paper
// ============================================================================
const PRINCETON_ESSAYS: EssayPrompt[] = [
  { id: 'ca-ps',     label: 'Common App Personal Statement', prompt: 'Common App essay (choose 1 of 7 prompts).', wordLimit: 650, required: true },
  { id: 'pr-civic',  label: 'Civic engagement',       prompt: 'Princeton values community and lifelong civic engagement. Tell us a story about your lived experience that reveals how you have engaged with a community different from your own.', wordLimit: 250, required: true },
  { id: 'pr-ideas',  label: 'Open ideas',             prompt: 'Princeton has a longstanding commitment to service and civic engagement.',                                   wordLimit: 250, required: true },
  { id: 'pr-quote',  label: 'Quotation response',     prompt: 'Using a favorite quotation from an essay or book you have read in the last three years as a starting point.', wordLimit: 250, required: true },
  { id: 'pr-short1', label: 'Short answer — joy',     prompt: 'What brings you joy?',                         wordLimit: 50, required: true },
  { id: 'pr-short2', label: 'Short answer — song',    prompt: 'What song represents the soundtrack of your life at this moment?', wordLimit: 50, required: true },
];

export const PRINCETON_FORMAT: CollegeApplicationFormat = {
  platform: 'Common App',
  activitySpec: { ...COMMON_APP_ACTIVITY_FORMAT },
  awardSpec: { ...COMMON_APP_HONORS_FORMAT },
  essays: PRINCETON_ESSAYS,
  testPolicy: 'Required',
  additionalInfo: true,
  interviewPolicy: 'Optional',
  teacherRecs: 2,
  counselorRec: true,
  specialNotes: [
    'SCEA. Unique: requires a GRADED WRITTEN PAPER (academic, 1–2 pages, with teacher grade/comments).',
    'Test-required restored 2024.',
    'Service/civic framing runs through supplements — Chairman/Ethiopia fit here.',
  ],
};

// ============================================================================
// Yale — SCEA, Common App, 10 activities, 5 honors
// ============================================================================
const YALE_ESSAYS: EssayPrompt[] = [
  { id: 'ca-ps',     label: 'Common App Personal Statement', prompt: 'Common App essay (choose 1 of 7 prompts).', wordLimit: 650, required: true },
  { id: 'ya-why',  label: 'Why Yale',               prompt: 'What is it about Yale that has led you to apply?', wordLimit: 125, required: true },
  { id: 'ya-aca',  label: 'Academic interests',     prompt: 'Tell us about an intellectual topic or idea that excites you.', wordLimit: 200, required: true },
  { id: 'ya-comm', label: 'Community',              prompt: 'Reflect on a community to which you feel connected.', wordLimit: 400, required: true },
  { id: 'ya-s1',   label: 'Short — who influences', prompt: 'What inspires you?', wordLimit: 35, required: true },
  { id: 'ya-s2',   label: 'Short — teach a class',  prompt: 'If you could teach any college course, what would it be?', wordLimit: 35, required: true },
  { id: 'ya-s3',   label: 'Short — Yale courses',   prompt: 'Other than a family member, who is someone who has had a significant influence on you?', wordLimit: 35, required: true },
];

export const YALE_FORMAT: CollegeApplicationFormat = {
  platform: 'Common App',
  activitySpec: { ...COMMON_APP_ACTIVITY_FORMAT },
  awardSpec: { ...COMMON_APP_HONORS_FORMAT },
  essays: YALE_ESSAYS,
  testPolicy: 'Required',
  additionalInfo: true,
  interviewPolicy: 'Optional',
  teacherRecs: 2,
  counselorRec: true,
  specialNotes: [
    'SCEA. Multiple short (≤35 word) micro-prompts + longer 200/400 word responses.',
    'Engineering applicants also see an Engineering-specific supplement.',
  ],
};

// ============================================================================
// Caltech — RA, Common App, STEM-focused supplements
// ============================================================================
const CALTECH_ESSAYS: EssayPrompt[] = [
  { id: 'ca-ps',     label: 'Common App Personal Statement', prompt: 'Common App essay (choose 1 of 7 prompts).', wordLimit: 650, required: true },
  { id: 'ct-stem1', label: 'STEM curiosity',          prompt: 'Describe three experiences and/or activities that have helped develop your passion for a possible STEM-related major.', wordLimit: 200, required: true },
  { id: 'ct-stem2', label: 'Problem-solving',         prompt: 'Tell us about a STEM-related experience where you encountered a problem, and how you worked to solve it.',             wordLimit: 200, required: true },
  { id: 'ct-creativity', label: 'Creativity',         prompt: 'Tell us about a time when you found beauty or creativity in STEM.', wordLimit: 200, required: true },
  { id: 'ct-collab', label: 'Collaboration',          prompt: 'Describe an ethical issue in the STEM field that you care about.', wordLimit: 200, required: true },
];

export const CALTECH_FORMAT: CollegeApplicationFormat = {
  platform: 'Common App',
  activitySpec: { ...COMMON_APP_ACTIVITY_FORMAT },
  awardSpec: { ...COMMON_APP_HONORS_FORMAT },
  essays: CALTECH_ESSAYS,
  testPolicy: 'Required',
  additionalInfo: true,
  interviewPolicy: 'None',
  teacherRecs: 2,
  counselorRec: true,
  specialNotes: [
    'Restrictive Action (RA) — similar to REA but rules differ slightly. [VERIFY]',
    'All supplements are STEM-focused — civic/non-STEM stories must wrap back to a STEM lens.',
    'No interview. Supplements + research depth carry the signal.',
    'Honor Code + collaboration questions are load-bearing — do NOT give generic answers.',
  ],
};

// ============================================================================
// CMU (SCS) — ED, Common App
// ============================================================================
const CMU_ESSAYS: EssayPrompt[] = [
  { id: 'ca-ps',     label: 'Common App Personal Statement', prompt: 'Common App essay (choose 1 of 7 prompts).', wordLimit: 650, required: true },
  { id: 'cmu-why',   label: 'Why CMU',                 prompt: 'Most students choose their intended major based on a passion they already developed. What drew you to the area(s) of study you indicated and, more specifically, why CMU?', wordLimit: 300, required: true },
  { id: 'cmu-comm',  label: 'Community / influence',    prompt: 'Many students pursue college for a specific academic and social environment. Why this environment at CMU?', wordLimit: 300, required: true },
  { id: 'cmu-short', label: 'Short answer',             prompt: 'Briefly describe a creative project or research experience.', wordLimit: 150, required: true },
];

export const CMU_FORMAT: CollegeApplicationFormat = {
  platform: 'Common App',
  activitySpec: { ...COMMON_APP_ACTIVITY_FORMAT },
  awardSpec: { ...COMMON_APP_HONORS_FORMAT },
  essays: CMU_ESSAYS,
  testPolicy: 'Optional',
  additionalInfo: true,
  interviewPolicy: 'None',
  teacherRecs: 2,
  counselorRec: true,
  specialNotes: [
    'Apply BY SCHOOL — SCS has its own supplement and is the most selective.',
    'CMU supplements want specificity about which program + why THAT school (SCS vs CIT vs Dietrich).',
    'Portfolio/demo evidence boosts SCS applications.',
  ],
};

// ============================================================================
// UChicago — EA, Common App, famous quirky prompts
// ============================================================================
const UCHICAGO_ESSAYS: EssayPrompt[] = [
  { id: 'ca-ps',     label: 'Common App Personal Statement', prompt: 'Common App essay (choose 1 of 7 prompts).', wordLimit: 650, required: true },
  { id: 'uc-why',  label: 'Why UChicago',     prompt: 'How does the University of Chicago, as you know it now, satisfy your desire for a particular kind of learning, community, and future?', wordLimit: 650, required: true },
  { id: 'uc-quirk', label: 'Extended essay (quirky prompt)', prompt: 'Choose one of UChicago\'s famous prompts, or propose your own. [Prompts rotate yearly — VERIFY.]', wordLimit: 650, required: true, notes: 'Your John Locke humanities range helps here.' },
];

export const UCHICAGO_FORMAT: CollegeApplicationFormat = {
  platform: 'Common App',
  activitySpec: { ...COMMON_APP_ACTIVITY_FORMAT },
  awardSpec: { ...COMMON_APP_HONORS_FORMAT },
  essays: UCHICAGO_ESSAYS,
  testPolicy: 'Optional',
  additionalInfo: true,
  interviewPolicy: 'Optional',
  teacherRecs: 2,
  counselorRec: true,
  specialNotes: [
    'EA (non-restrictive) and ED1/ED2 available.',
    'Famous for quirky prompts ("Find x.", "What can actually be divided by zero?", etc.) — prompts rotate.',
    'Essay voice matters more here than anywhere else.',
    'Test optional remains through 2027 [VERIFY annually].',
  ],
};

// ============================================================================
// Columbia — ED, Common App
// ============================================================================
const COLUMBIA_ESSAYS: EssayPrompt[] = [
  { id: 'ca-ps',     label: 'Common App Personal Statement', prompt: 'Common App essay (choose 1 of 7 prompts).', wordLimit: 650, required: true },
  { id: 'co-list-books',  label: 'List — books',    prompt: 'List books read for pleasure over the last year.', wordLimit: 75, required: true, notes: 'List format.' },
  { id: 'co-list-media',  label: 'List — media',    prompt: 'List media (e.g. publications, websites, podcasts) you regularly consume.', wordLimit: 75, required: true },
  { id: 'co-list-arts',   label: 'List — arts',     prompt: 'List print, online publications, radio shows, films, and programs you watched/attended.', wordLimit: 75, required: true },
  { id: 'co-comm',  label: 'Community / perspective', prompt: 'A hallmark of the Columbia experience is engaging respectfully with diverse perspectives.', wordLimit: 150, required: true },
  { id: 'co-why',   label: 'Why Columbia',          prompt: 'Why Columbia? Focus specifically on program/school (Columbia College vs Engineering).', wordLimit: 150, required: true },
];

export const COLUMBIA_FORMAT: CollegeApplicationFormat = {
  platform: 'Common App',
  activitySpec: { ...COMMON_APP_ACTIVITY_FORMAT },
  awardSpec: { ...COMMON_APP_HONORS_FORMAT },
  essays: COLUMBIA_ESSAYS,
  testPolicy: 'Optional',
  additionalInfo: true,
  interviewPolicy: 'None',
  teacherRecs: 2,
  counselorRec: true,
  specialNotes: [
    'Three LIST-format responses (books/media/arts) — idiosyncratic and demanding.',
    'Columbia wants evidence of humanistic breadth, not just STEM output.',
    'Choose Columbia Engineering (SEAS) vs Columbia College intentionally.',
  ],
};

// ============================================================================
// UPenn (Engineering) — ED, Common App
// ============================================================================
const PENN_ESSAYS: EssayPrompt[] = [
  { id: 'ca-ps',     label: 'Common App Personal Statement', prompt: 'Common App essay (choose 1 of 7 prompts).', wordLimit: 650, required: true },
  { id: 'pn-comm',  label: 'Community',      prompt: 'Write a short thank-you note to someone who helped shape your Penn candidacy.', wordLimit: 200, required: true },
  { id: 'pn-identity', label: 'Identity',    prompt: 'How has your background shaped the person you will become?', wordLimit: 200, required: true },
  { id: 'pn-why',   label: 'Why Penn + School', prompt: 'Considering Penn\'s academic environment, what opportunities will you pursue? Be specific about school (Wharton / SEAS / CAS / Nursing).', wordLimit: 300, required: true },
  { id: 'pn-seas',  label: 'SEAS-specific', prompt: 'SEAS applicants: Describe how you plan to pursue your academic and extracurricular interests in SEAS.', wordLimit: 250, required: true, notes: 'Only if SEAS.' },
];

export const PENN_FORMAT: CollegeApplicationFormat = {
  platform: 'Common App',
  activitySpec: { ...COMMON_APP_ACTIVITY_FORMAT },
  awardSpec: { ...COMMON_APP_HONORS_FORMAT },
  essays: PENN_ESSAYS,
  testPolicy: 'Optional',
  additionalInfo: true,
  interviewPolicy: 'Optional',
  teacherRecs: 2,
  counselorRec: true,
  specialNotes: [
    'ED binding. Choose SEAS (engineering) for your profile — CS + AI fit.',
    'Penn heavily penalizes generic "Why Penn" — must name specific programs (Jerome Fisher, Rajant, M&T).',
    'SEAS supplement required if applying to engineering.',
  ],
};

// ============================================================================
// UC Berkeley / UCLA (UC System) — own app, PIQs, test-blind
// ============================================================================
const UC_PIQS: EssayPrompt[] = [
  { id: 'uc-piq1', label: 'PIQ #1 (of 4)', prompt: 'Pick 4 of 8 Personal Insight Questions. Each 350 words. Prompts cover: leadership / creativity / talent / educational opportunity / educational barrier / favorite subject / community contribution / making you stand out.', wordLimit: 350, required: true, notes: '[VERIFY prompts on UC site]' },
  { id: 'uc-piq2', label: 'PIQ #2 (of 4)', prompt: '(see PIQ #1)', wordLimit: 350, required: true },
  { id: 'uc-piq3', label: 'PIQ #3 (of 4)', prompt: '(see PIQ #1)', wordLimit: 350, required: true },
  { id: 'uc-piq4', label: 'PIQ #4 (of 4)', prompt: '(see PIQ #1)', wordLimit: 350, required: true },
];

export const UC_FORMAT: CollegeApplicationFormat = {
  platform: 'UC Application',
  activitySpec: {
    maxSlots: 20,         // UC allows up to 20 across 6 categories
    titleMaxChars: 60,
    descMaxChars: 350,
    requiresHoursPerWeek: true,
    requiresWeeksPerYear: true,
    requiresGradeLevels: true,
    hasElaborateOnOne: false,
  },
  awardSpec: {
    maxSlots: 5,          // integrated into activities as "Awards and Honors" category
    titleMaxChars: 60,
    splitScholasticNonScholastic: false,
  },
  essays: UC_PIQS,
  testPolicy: 'Blind',
  additionalInfo: true,
  interviewPolicy: 'None',
  teacherRecs: 0,         // UC does NOT accept teacher recs (except scholarships)
  counselorRec: false,
  specialNotes: [
    'UC does NOT use Common App. One UC app covers all 9 campuses.',
    '20 "Activities and Awards" slots across 6 categories: Award/Honor, Educational Prep, Extracurricular, Other Coursework, Volunteer/Community, Work Experience.',
    'NO personal statement. Instead 4 Personal Insight Questions × 350 words each.',
    'TEST-BLIND — SAT/ACT are not considered even if submitted.',
    'UC does NOT accept teacher or counselor recommendations.',
    'Deadline: Nov 30 for all campuses.',
  ],
};

// ============================================================================
// Cornell Engineering — ED, Common App
// ============================================================================
const CORNELL_ESSAYS: EssayPrompt[] = [
  { id: 'ca-ps',     label: 'Common App Personal Statement', prompt: 'Common App essay (choose 1 of 7 prompts).', wordLimit: 650, required: true },
  { id: 'cn-why',   label: 'Why Cornell',     prompt: 'Briefly elaborate on an activity, organization, work experience, or hobby that has been particularly meaningful to you.', wordLimit: 200, required: true },
  { id: 'cn-engg',  label: 'Why Engineering', prompt: 'Describe two research areas or ideas from engineering that excite you at Cornell.', wordLimit: 650, required: true, notes: 'Name specific labs (Bionics Lab, Nanobiotech, etc).' },
];

export const CORNELL_FORMAT: CollegeApplicationFormat = {
  platform: 'Common App',
  activitySpec: { ...COMMON_APP_ACTIVITY_FORMAT },
  awardSpec: { ...COMMON_APP_HONORS_FORMAT },
  essays: CORNELL_ESSAYS,
  testPolicy: 'Optional',
  additionalInfo: true,
  interviewPolicy: 'None',
  teacherRecs: 2,
  counselorRec: true,
  specialNotes: [
    'Apply BY COLLEGE (CoE for engineering). Cannot switch schools after admit.',
    'ED binding — pick only if Cornell is top choice.',
    'Cornell CoE is strong match: CS + BME + research depth.',
  ],
};

// ============================================================================
// KAIST — Korean HS pathway (safety)
// ============================================================================
const KAIST_ESSAYS: EssayPrompt[] = [
  { id: 'ka-sop',   label: 'Statement of Purpose', prompt: 'Describe your academic interests and research plans.', wordLimit: 1000, required: true, notes: '[VERIFY with KAIST Admissions — format varies between domestic / international / early / regular].' },
  { id: 'ka-ec',    label: 'Self-Introduction / Activities', prompt: 'Describe your extracurricular and research experience.', wordLimit: 800, required: true },
];

export const KAIST_FORMAT: CollegeApplicationFormat = {
  platform: 'Other',
  activitySpec: {
    maxSlots: 15,
    titleMaxChars: 100,
    descMaxChars: 500,
    requiresHoursPerWeek: false,
    requiresWeeksPerYear: false,
    requiresGradeLevels: true,
    hasElaborateOnOne: false,
  },
  awardSpec: {
    maxSlots: 15,
    titleMaxChars: 100,
    splitScholasticNonScholastic: false,
  },
  essays: KAIST_ESSAYS,
  testPolicy: 'Considered',
  additionalInfo: true,
  interviewPolicy: 'Evaluative',
  teacherRecs: 1,
  counselorRec: false,
  specialNotes: [
    'Korean citizens apply via domestic track (수시/정시). International track also exists.',
    'Safety-ish for your profile. Strong BCI + AI + HCI labs.',
    'Separate tracks for 특기자 전형 (talent-based) — your research portfolio qualifies.',
    'Interview + portfolio review in second round.',
  ],
};

// ============================================================================
// Assemble the college list
// ============================================================================

export const defaultColleges: College[] = [
  {
    id: 'mit',
    name: 'Massachusetts Institute of Technology',
    shortName: 'MIT',
    country: 'USA',
    city: 'Cambridge, MA',
    logoEmoji: '🏛️',
    tier: 'Reach',
    majorFitKeywords: ['EECS', 'CSAIL', 'Media Lab', 'Brain & Cognitive Sciences', 'MIT-IBM Watson', 'Schwarzman College of Computing'],
    institutionalValues: ['mens et manus (mind + hand)', 'hacker culture', 'interdisciplinary tinkering', 'hands-on problem solving'],
    admitRateOverall: 0.046,
    admitRatePlan: { EA: 0.057, RD: 0.042 },
    deadlines: { EA: '2027-11-01', RD: '2028-01-04' },
    decisionDates: { EA: '2027-12-15', RD: '2028-03-15' },
    priorityPlan: 'EA',
    applicationFormat: MIT_FORMAT,
    userAcademicFit: 4, userMajorFit: 5, userNarrativeFit: 5, userValuesFit: 5, userOppFit: 5, userPracticalFit: 3,
    notes: 'Primary target. 25–45% honest range with strong execution (per MIT strategy doc).',
  },
  {
    id: 'stanford',
    name: 'Stanford University',
    shortName: 'Stanford',
    country: 'USA',
    city: 'Stanford, CA',
    logoEmoji: '🌲',
    tier: 'Reach',
    majorFitKeywords: ['Stanford AI Lab (SAIL)', 'HAI', 'Symbolic Systems', 'BioE', 'CS+X dual majors'],
    institutionalValues: ['intellectual vitality', 'interdisciplinary', 'entrepreneurial'],
    admitRateOverall: 0.037,
    deadlines: { REA: '2027-11-01', RD: '2028-01-02' },
    decisionDates: { REA: '2027-12-15', RD: '2028-04-01' },
    priorityPlan: 'REA',
    applicationFormat: STANFORD_FORMAT,
    userAcademicFit: 4, userMajorFit: 5, userNarrativeFit: 4, userValuesFit: 5, userOppFit: 5, userPracticalFit: 3,
    notes: '15–30%. Symbolic Systems + CS+Philosophy = strong narrative home for metacognition work.',
  },
  {
    id: 'harvard',
    name: 'Harvard University',
    shortName: 'Harvard',
    country: 'USA',
    city: 'Cambridge, MA',
    logoEmoji: '📚',
    tier: 'Reach',
    majorFitKeywords: ['Harvard SEAS', 'Kempner Institute for Intelligence', 'Center for Brain Science'],
    institutionalValues: ['liberal arts', 'leadership', 'public service'],
    admitRateOverall: 0.034,
    deadlines: { SCEA: '2027-11-01', RD: '2028-01-01' },
    decisionDates: { SCEA: '2027-12-15', RD: '2028-03-28' },
    priorityPlan: 'SCEA',
    applicationFormat: HARVARD_FORMAT,
    userAcademicFit: 4, userMajorFit: 4, userNarrativeFit: 5, userValuesFit: 5, userOppFit: 4, userPracticalFit: 3,
    notes: '10–20%. Civic/leadership arc (Chairman, Ethiopia, Youths Unite) plays very well here.',
  },
  {
    id: 'princeton',
    name: 'Princeton University',
    shortName: 'Princeton',
    country: 'USA',
    city: 'Princeton, NJ',
    logoEmoji: '🐅',
    tier: 'Reach',
    majorFitKeywords: ['COS', 'ECE', 'Princeton Neuroscience Institute', 'CITP'],
    institutionalValues: ['service', 'civic engagement', 'research depth'],
    admitRateOverall: 0.059,
    deadlines: { SCEA: '2027-11-01', RD: '2028-01-01' },
    decisionDates: { SCEA: '2027-12-15', RD: '2028-03-28' },
    priorityPlan: 'SCEA',
    applicationFormat: PRINCETON_FORMAT,
    userAcademicFit: 4, userMajorFit: 4, userNarrativeFit: 5, userValuesFit: 5, userOppFit: 4, userPracticalFit: 3,
    notes: '15–25%. Graded paper requirement — start selecting now. John Locke helps.',
  },
  {
    id: 'yale',
    name: 'Yale University',
    shortName: 'Yale',
    country: 'USA',
    city: 'New Haven, CT',
    logoEmoji: '🏫',
    tier: 'Reach',
    majorFitKeywords: ['CS', 'Wu Tsai Institute', 'Yale-NUS alternatives'],
    institutionalValues: ['liberal arts', 'residential colleges', 'interdisciplinary'],
    admitRateOverall: 0.046,
    deadlines: { SCEA: '2027-11-01', RD: '2028-01-02' },
    decisionDates: { SCEA: '2027-12-15', RD: '2028-03-30' },
    priorityPlan: 'SCEA',
    applicationFormat: YALE_FORMAT,
    userAcademicFit: 4, userMajorFit: 3, userNarrativeFit: 4, userValuesFit: 4, userOppFit: 3, userPracticalFit: 3,
    notes: 'Only one of Harvard / Yale / Princeton / Stanford can be your EA. Pick by gut + narrative fit.',
  },
  {
    id: 'caltech',
    name: 'California Institute of Technology',
    shortName: 'Caltech',
    country: 'USA',
    city: 'Pasadena, CA',
    logoEmoji: '🧪',
    tier: 'Reach',
    majorFitKeywords: ['CS', 'CMS', 'Applied Physics', 'BBE', 'Neuroscience'],
    institutionalValues: ['honor code', 'collaboration', 'research intensity'],
    admitRateOverall: 0.029,
    deadlines: { RA: '2027-11-01', RD: '2028-01-03' },
    decisionDates: { RA: '2027-12-15', RD: '2028-03-15' },
    priorityPlan: 'RA',
    applicationFormat: CALTECH_FORMAT,
    userAcademicFit: 4, userMajorFit: 5, userNarrativeFit: 3, userValuesFit: 4, userOppFit: 5, userPracticalFit: 3,
    notes: '15–25%. Small class rewards depth. Civic story must wrap to STEM.',
  },
  {
    id: 'cmu',
    name: 'Carnegie Mellon University (SCS)',
    shortName: 'CMU SCS',
    country: 'USA',
    city: 'Pittsburgh, PA',
    logoEmoji: '🐿️',
    tier: 'Target',
    majorFitKeywords: ['SCS', 'MLD', 'LTI', 'Robotics Institute', 'HCII'],
    institutionalValues: ['systems thinking', 'engineering rigor', 'research depth'],
    admitRateOverall: 0.110,
    deadlines: { ED1: '2027-11-01', RD: '2028-01-03' },
    decisionDates: { ED1: '2027-12-15', RD: '2028-04-01' },
    priorityPlan: 'RD',
    applicationFormat: CMU_FORMAT,
    userAcademicFit: 5, userMajorFit: 5, userNarrativeFit: 4, userValuesFit: 4, userOppFit: 5, userPracticalFit: 4,
    notes: '30–45%. Direct-admit SCS is more selective than general CMU. Portfolio helps.',
  },
  {
    id: 'uchicago',
    name: 'University of Chicago',
    shortName: 'UChicago',
    country: 'USA',
    city: 'Chicago, IL',
    logoEmoji: '🦅',
    tier: 'Target',
    majorFitKeywords: ['CS', 'Data Science', 'Mathematics', 'Molecular Engineering'],
    institutionalValues: ['life of the mind', 'rigorous thinking', 'quirky intellectualism'],
    admitRateOverall: 0.049,
    deadlines: { EA: '2027-11-01', ED1: '2027-11-01', ED2: '2028-01-04', RD: '2028-01-04' },
    decisionDates: { EA: '2027-12-15', RD: '2028-03-20' },
    priorityPlan: 'EA',
    applicationFormat: UCHICAGO_FORMAT,
    userAcademicFit: 5, userMajorFit: 4, userNarrativeFit: 5, userValuesFit: 5, userOppFit: 4, userPracticalFit: 4,
    notes: '30–45%. Quirky essay style matches John Locke / writing range. High upside.',
  },
  {
    id: 'columbia',
    name: 'Columbia University',
    shortName: 'Columbia',
    country: 'USA',
    city: 'New York, NY',
    logoEmoji: '👑',
    tier: 'Reach',
    majorFitKeywords: ['SEAS', 'CS', 'Zuckerman Institute', 'Data Science Institute'],
    institutionalValues: ['Core Curriculum', 'urban engagement', 'liberal arts + pre-professional'],
    admitRateOverall: 0.039,
    deadlines: { ED1: '2027-11-01', RD: '2028-01-01' },
    decisionDates: { ED1: '2027-12-15', RD: '2028-03-28' },
    priorityPlan: 'RD',
    applicationFormat: COLUMBIA_FORMAT,
    userAcademicFit: 4, userMajorFit: 4, userNarrativeFit: 4, userValuesFit: 4, userOppFit: 4, userPracticalFit: 3,
    notes: 'List-format prompts are unique. Prep reading/media/arts lists now — they stress humanistic breadth.',
  },
  {
    id: 'penn',
    name: 'University of Pennsylvania (SEAS)',
    shortName: 'Penn SEAS',
    country: 'USA',
    city: 'Philadelphia, PA',
    logoEmoji: '🏛️',
    tier: 'Reach',
    majorFitKeywords: ['CIS', 'M&T', 'Jerome Fisher', 'GRASP Lab (robotics)', 'PRiML'],
    institutionalValues: ['interdisciplinary', 'pre-professional', 'entrepreneurship'],
    admitRateOverall: 0.065,
    deadlines: { ED1: '2027-11-01', RD: '2028-01-04' },
    decisionDates: { ED1: '2027-12-15', RD: '2028-03-28' },
    priorityPlan: 'RD',
    applicationFormat: PENN_FORMAT,
    userAcademicFit: 4, userMajorFit: 4, userNarrativeFit: 4, userValuesFit: 4, userOppFit: 4, userPracticalFit: 3,
    notes: 'M&T (Management + Tech) or Jerome Fisher fit your quant+CS+policy profile — name them.',
  },
  {
    id: 'ucberkeley',
    name: 'UC Berkeley (EECS)',
    shortName: 'Berkeley EECS',
    country: 'USA',
    city: 'Berkeley, CA',
    logoEmoji: '🐻',
    tier: 'Target',
    majorFitKeywords: ['EECS', 'BAIR', 'RISE Lab', 'CITRIS', 'Redwood Center for Theoretical Neuroscience'],
    institutionalValues: ['public mission', 'research scale', 'tech industry proximity'],
    admitRateOverall: 0.117,
    admitRateInternational: 0.050,
    deadlines: { RD: '2027-11-30' },
    decisionDates: { RD: '2028-03-15' },
    priorityPlan: 'RD',
    applicationFormat: UC_FORMAT,
    userAcademicFit: 5, userMajorFit: 5, userNarrativeFit: 4, userValuesFit: 4, userOppFit: 5, userPracticalFit: 4,
    notes: 'Berkeley EECS is reach for internationals (sub-5%). Pair with UCLA CS + UCSD CS as target/safer using same UC app.',
  },
  {
    id: 'cornell',
    name: 'Cornell University (CoE)',
    shortName: 'Cornell CoE',
    country: 'USA',
    city: 'Ithaca, NY',
    logoEmoji: '🍎',
    tier: 'Target',
    majorFitKeywords: ['CS', 'BME', 'ECE', 'Bowers CIS'],
    institutionalValues: ['any person, any study', 'research depth', 'engineering rigor'],
    admitRateOverall: 0.075,
    deadlines: { ED1: '2027-11-01', RD: '2028-01-02' },
    decisionDates: { ED1: '2027-12-15', RD: '2028-04-01' },
    priorityPlan: 'RD',
    applicationFormat: CORNELL_FORMAT,
    userAcademicFit: 5, userMajorFit: 5, userNarrativeFit: 4, userValuesFit: 4, userOppFit: 5, userPracticalFit: 4,
    notes: '45–60%. Strong match. Apply CoE specifically — BME/CS hybrid fits NeuroVoice.',
  },
  {
    id: 'kaist',
    name: 'KAIST',
    shortName: 'KAIST',
    country: 'South Korea',
    city: 'Daejeon',
    logoEmoji: '🇰🇷',
    tier: 'Safer',
    majorFitKeywords: ['School of Computing', 'Brain Dynamics Lab', 'KAIST AI', 'HCIL'],
    institutionalValues: ['technical rigor', 'research-first', 'national mission'],
    deadlines: { Rolling: '[Check 수시 / 정시 cycle]' },
    decisionDates: {},
    priorityPlan: 'Rolling',
    applicationFormat: KAIST_FORMAT,
    userAcademicFit: 5, userMajorFit: 5, userNarrativeFit: 4, userValuesFit: 4, userOppFit: 5, userPracticalFit: 5,
    notes: '80%+. Domestic safety. Strong BCI + AI research fit; rec letter home.',
  },
];
