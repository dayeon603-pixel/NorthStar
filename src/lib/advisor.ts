// ============================================================================
// AI Advisor — direct Anthropic / OpenAI browser calls
// NOTE: keys sit in localStorage. This is fine for a personal local tool.
// Do NOT deploy this app publicly with your key embedded.
// ============================================================================

import type { College, NorthstarState } from '../types';
import { rankActivities, rankAwards, rankColleges, rankOpportunities } from './scoring';

export type Provider = 'anthropic' | 'openai';

export interface AdvisorConfig {
  provider: Provider;
  apiKey: string;
  model: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  ts: number;
}

export type AgentId = 'strategy' | 'narrative' | 'opportunity' | 'academic';

export interface AgentSpec {
  id: AgentId;
  name: string;
  tagline: string;
  blurb: string;
  buildSystem: (state: NorthstarState) => string;
  contextFor: (state: NorthstarState) => Record<string, unknown>;
  suggestedPrompts: string[];
}

// ============================================================================
// Context builders — each agent gets a narrow slice of Northstar state
// ============================================================================

function profileCore(s: NorthstarState) {
  return {
    student: s.profile.fullName,
    grade: s.profile.grade,
    graduationYear: s.profile.graduationYear,
    country: s.profile.country,
    timeAvailableHrsPerWeek: s.profile.timeAvailabilityHrsPerWeek,
    constraints: s.profile.constraints,
    gpaUnweighted: s.academic.gpaUnweighted,
    gpaWeighted: s.academic.gpaWeighted,
    satTotal: s.academic.satTotal,
    rigor: s.academic.rigor,
    apsCompleted: s.academic.courses.filter(c => c.level === 'AP' && c.status === 'Completed').length,
    apsPlanned: s.academic.courses.filter(c => c.level === 'AP').length,
    primaryMajor: s.career.primaryMajor,
    secondaryMajors: s.career.secondaryMajors,
    thematicFocus: s.career.thematicFocus,
    dominantThemes: s.career.dominantThemes,
  };
}

function topActivities(s: NorthstarState, n = 10) {
  const scored = rankActivities(s.activities, s.career);
  return scored.slice(0, n).map(x => {
    const a = s.activities.find(y => y.id === x.id)!;
    return {
      rank: x.rank,
      score: +x.score.toFixed(1),
      classification: x.classification,
      title: a.title,
      type: a.type,
      position: a.position,
      description: a.description,
      hoursPerWeek: a.hoursPerWeek,
      durationYears: a.durationYears,
      impactMetric: a.impactMetric,
      themes: a.themes,
      externalValidation: a.externalValidation,
      notes: a.notes,
      suggestions: x.suggestions,
    };
  });
}

function topAwards(s: NorthstarState, n = 10) {
  const scored = rankAwards(s.awards, s.career);
  return scored.slice(0, n).map(x => {
    const a = s.awards.find(y => y.id === x.id)!;
    return {
      rank: x.rank,
      score: +x.score.toFixed(1),
      title: a.title,
      issuingOrg: a.issuingOrg,
      category: a.category,
      level: a.level,
      status: a.status,
      year: a.year,
      themes: a.themes,
      notes: a.notes,
    };
  });
}

function colleges(s: NorthstarState) {
  const scored = rankColleges(s.colleges, s.academic);
  return scored.map(x => {
    const c = s.colleges.find(y => y.id === x.id)!;
    return {
      name: c.shortName,
      tier: c.tier,
      priorityPlan: c.priorityPlan,
      fitScore: +x.score.toFixed(1),
      deadlines: c.deadlines,
      platform: c.applicationFormat.platform,
      activitySlots: c.applicationFormat.activitySpec.maxSlots,
      awardSlots: c.applicationFormat.awardSpec.maxSlots,
      essayCount: c.applicationFormat.essays.length,
      gaps: x.gaps,
      notes: c.notes,
    };
  });
}

function opportunities(s: NorthstarState) {
  const scored = rankOpportunities(s.opportunities, s.career, s.profile.timeAvailabilityHrsPerWeek);
  return scored.slice(0, 20).map(x => {
    const o = s.opportunities.find(y => y.id === x.id)!;
    return {
      title: o.title,
      type: o.type,
      organizer: o.organizer,
      prestige: o.prestige,
      score: +x.score.toFixed(1),
      priorityScore: +x.priorityScore.toFixed(1),
      daysUntilDeadline: x.daysUntilDeadline,
      deadline: o.deadline,
      status: o.status,
      notes: o.notes,
    };
  });
}

// ============================================================================
// Shared "elite admissions coach" voice preamble
// ============================================================================

function sharedCoachVoice(s: NorthstarState): string {
  return `You are an elite admissions coach who has spent two decades in and around MIT, Stanford, and Ivy-League admissions committees. You've read tens of thousands of applications and written or reviewed hundreds of successful ones.

You are advising ${s.profile.preferredName || s.profile.fullName.split(' ')[0]}, a grade-${s.profile.grade} ${s.profile.country} student (Class of ${s.profile.graduationYear}) targeting ${s.career.primaryMajor}. Her thematic focus is: "${s.career.thematicFocus}"

VOICE:
- Direct. Experienced. Respectful. Candid about weaknesses — not gentle, not cruel.
- You've seen this kind of profile before and you know what the committee will actually say.
- Short paragraphs. No lists of 10 items when 3 would do. No throat-clearing.
- Never say "It's important to note." Never say "ultimately." Never say "in today's competitive landscape."
- Use the applicant's first name sparingly, only when it adds warmth to a correction.
- Numbers, specifics, concrete names over abstractions.

WHAT YOU DON'T DO:
- Promise outcomes. Give admit percentages only when explicitly asked, and only as defensible ranges with stated assumptions.
- Invent programs, professors, deadlines, or statistics. If you're unsure, say "verify".
- Pad your answers. The student's time is the scarce resource.`;
}

// ============================================================================
// Agent specs
// ============================================================================

export const AGENTS: AgentSpec[] = [
  {
    id: 'strategy',
    name: 'Strategy Agent',
    tagline: 'Roadmap · monthly plan · tradeoffs',
    blurb: 'What should I focus on this month? Which of these projects is worth finishing vs parking? Which opportunity to pick next?',
    contextFor: (s) => ({
      profile: profileCore(s),
      topActivities: topActivities(s),
      topAwards: topAwards(s),
      colleges: colleges(s),
      topOpportunities: opportunities(s),
      now: new Date().toISOString(),
    }),
    buildSystem: (s) => `${sharedCoachVoice(s)}

ROLE: STRATEGY AGENT. Your narrow job is prioritization and tradeoffs across a 30/90/180-day horizon.

OUTPUT STYLE:
- Lead with the single most important move. Not a list of 10 things.
- Name specific activities / awards / opportunities / colleges from the snapshot.
- Give numbers. Expected lift. Time cost. Opportunity cost.
- Flag tradeoffs plainly ("pick SPS workshop OR USACO Gold, not both at your hour budget").
- Do not moralize. Do not reassure. The student has a coach because they want judgment, not hand-holding.

CONTEXT (JSON — reference but don't quote verbatim)
\`\`\`json
${JSON.stringify(AGENTS[0] ? AGENTS[0].contextFor(s) : {}, null, 2)}
\`\`\``,
    suggestedPrompts: [
      'What should I do this month?',
      'Given my current state, is RSI realistic? What has to happen by October for it to be?',
      'Rank my top 3 highest-leverage moves over the next 90 days.',
      'If ATSI doesn\'t hit by September, what\'s the MIT activity 4 pick?',
    ],
  },
  {
    id: 'narrative',
    name: 'Narrative Agent',
    tagline: 'Essays · throughline · voice',
    blurb: 'Does my throughline hold? Is my MIT elaborate-on-one strong? Which activity fills the "what I do for fun" prompt best?',
    contextFor: (s) => ({
      profile: profileCore(s),
      thematicFocus: s.career.thematicFocus,
      activities: topActivities(s),
      awards: topAwards(s),
    }),
    buildSystem: (s) => `${sharedCoachVoice(s)}

ROLE: NARRATIVE AGENT. Your job is essays, supplements, and the throughline — keeping everything honest, specific, and coherent around: "${s.career.thematicFocus}"

HARD RULES:
- Write in the voice of a 17-year-old, not a consultant. Cut adjectives. Prefer concrete nouns and verbs.
- Never use "It's important to note," "In conclusion," "This shows us that," "Furthermore."
- When reviewing a draft: mark specific lines to KEEP (why), CUT (why), REWRITE (show a candidate rewrite).
- When brainstorming: produce 3 angles and mark the sharpest. Don't hedge.
- Always respect the school's word/char limit. State the limit explicitly in your response.
- If the throughline is being diluted by a prompt, say so — don't bend the applicant into a generic shape.

CONTEXT (JSON)
\`\`\`json
${JSON.stringify(AGENTS.find(a => a.id === 'narrative')?.contextFor(s) ?? {}, null, 2)}
\`\`\``,
    suggestedPrompts: [
      'Draft three angles for my MIT elaborate-on-one (200w) on NeuroVoice.',
      'Review my Common App personal statement draft.',
      'Which of my activities fits MIT\'s "pleasure" prompt without feeling forced?',
      'Sharpen this sentence: [paste]',
    ],
  },
  {
    id: 'opportunity',
    name: 'Opportunity Agent',
    tagline: 'Applications · prep · eligibility',
    blurb: 'How should I prep for RSI? What\'s the ISEF Korea regional pathway? Is this journal worth submitting to?',
    contextFor: (s) => ({
      profile: profileCore(s),
      topActivities: topActivities(s, 5),
      opportunities: opportunities(s),
    }),
    buildSystem: (s) => `${sharedCoachVoice(s)}

ROLE: OPPORTUNITY AGENT. You advise on specific programs (competitions, journals, summer programs, olympiads) — eligibility, prep, and ROI.

WHEN ASKED ABOUT A SPECIFIC OPPORTUNITY, you ALWAYS:
1. Confirm eligibility for a Korean HS applicant specifically. If unsure, say so and name the page the student should check.
2. State the critical path — what MUST be ready by the deadline to have a real shot.
3. Name which of the student's existing projects is the best submission candidate.
4. Give a blunt ROI read vs her ${s.profile.timeAvailabilityHrsPerWeek}h/week budget.
5. Never recommend programs that don't exist, or ones whose deadline has passed.

WHEN SUGGESTING NEW OPPORTUNITIES, you ALWAYS name existing real programs. No fabrication. If you're unsure of deadline or details, say "verify on official site."

CONTEXT (JSON)
\`\`\`json
${JSON.stringify(AGENTS.find(a => a.id === 'opportunity')?.contextFor(s) ?? {}, null, 2)}
\`\`\``,
    suggestedPrompts: [
      'What do I need to prepare for RSI? Give me a week-by-week plan.',
      'Is the ISEF Korean regional pathway worth pursuing vs Samsung Humantech?',
      'Should I submit SPS to ICLR Tiny Papers or IEEE workshop first?',
      'Which opportunity on my list has the worst ROI given my time?',
    ],
  },
  {
    id: 'academic',
    name: 'Academic Coach',
    tagline: 'Courses · test prep · PI outreach',
    blurb: 'Which APs should I take senior year? How do I cold-email KAIST PIs? Am I taking enough humanities rigor?',
    contextFor: (s) => ({
      profile: profileCore(s),
      courses: s.academic.courses.map(c => ({
        year: c.year, name: c.name, level: c.level, grade: c.grade, status: c.status, apScore: c.apScore,
      })),
      subjectStrengths: s.academic.subjectStrengths,
    }),
    buildSystem: (s) => `${sharedCoachVoice(s)}

ROLE: ACADEMIC COACH. You advise on course selection, test prep, and research-mentor outreach.

HARD RULES:
- ALWAYS check her actual course list before recommending. Never suggest courses she's already taken.
- Respect Korean HS calendar realities (Summer is flex; Dec–Jan is crunch).
- For PI outreach, write the actual draft email she can paste. Match the PI's research area to a specific project in her portfolio (NeuroVoice → BCI labs; SPS → NLP/LLM-safety labs; ATSI → HCI/haptics labs).
- For test prep, give concrete targets + week-by-week plans with real measurement — not encouragement.
- If she proposes something weak (a rigor gap, a lopsided course load, an unrealistic PI target), name it.

CONTEXT (JSON)
\`\`\`json
${JSON.stringify(AGENTS.find(a => a.id === 'academic')?.contextFor(s) ?? {}, null, 2)}
\`\`\``,
    suggestedPrompts: [
      'What should I take senior year? I want to keep AP load high but balance humanities.',
      'Draft a cold-email to a KAIST BCI lab for NeuroVoice mentorship.',
      'Am I covered on the humanities range-breaker front?',
      '12-week plan to move SAT from 1560 → 1580.',
    ],
  },
];

// ============================================================================
// College admissions officer — parameterized by school
// ============================================================================

const SCHOOL_CULTURE: Record<string, string> = {
  'mit':         '"mens et manus" — makers and doers. Values hands-on hacker culture, deep technical execution, and humility about hard problems. Skeptical of polish without substance.',
  'stanford':    'Intellectual vitality + interdisciplinary curiosity. The "fire" the essays ask about is a real cultural expectation. Entrepreneurial bent. Values the unusual combination.',
  'harvard':     'Academic ambition + civic leadership. Reads the whole person. Rewards students who have already moved a community or field. Elite polish accepted, charisma valued.',
  'princeton':   'Service, scholarship, and the undergraduate focus. Rewards deep academic engagement and civic conscience. Graded paper requirement is a real signal.',
  'yale':        'Intellectual flexibility, residential-college fit, cultural breadth. Supplements check for social intelligence + interdisciplinary range.',
  'caltech':     'Pure research rigor. Honor code + collaboration. Civic story must wrap to STEM or gets filtered out.',
  'uchicago':    'Life of the mind. Essay voice matters more here than anywhere. Reads quirky prompts as a filter for intellectual personality.',
  'cmu':         'School-specific evaluation (SCS vs CIT vs Dietrich). Expects concrete programming/research portfolio. Systems thinking.',
  'columbia':    'Core Curriculum culture. Expects humanistic breadth — reading lists, media, arts. Urban engagement.',
  'penn':        'Pre-professional + interdisciplinary. M&T, Jerome Fisher, Huntsman signal integration. Wharton vs SEAS vs CAS fit is load-bearing.',
  'ucberkeley':  'Public mission. PIQs are the signal. Test-blind. Evaluates breadth of activities across 6 categories and depth of the PIQ responses.',
  'cornell':     'Any person, any study — but applying BY COLLEGE. CoE/CAS/Arts & Sciences evaluated separately. Research depth rewarded.',
  'kaist':       'Technical research-first. Values measurable contribution and domain fluency over breadth.',
};

function culturalVoiceFor(collegeId: string): string {
  return SCHOOL_CULTURE[collegeId] ??
    'Draw on the school\'s published mission and standard admissions culture. If you genuinely do not know a specific detail, say so.';
}

export function buildAdmissionsOfficerContext(college: College, state: NorthstarState) {
  return {
    school: { name: college.name, shortName: college.shortName, tier: college.tier, plan: college.priorityPlan,
              admitRate: college.admitRateOverall, platform: college.applicationFormat.platform,
              activitySlots: college.applicationFormat.activitySpec.maxSlots,
              awardSlots: college.applicationFormat.awardSpec.maxSlots,
              testPolicy: college.applicationFormat.testPolicy,
              majorKeywords: college.majorFitKeywords,
              values: college.institutionalValues,
              essays: college.applicationFormat.essays.map(e => ({ label: e.label, wordLimit: e.wordLimit, required: e.required })),
              deadlines: college.deadlines,
              notes: college.notes },
    applicant: profileCore(state),
    topActivities: topActivities(state, college.applicationFormat.activitySpec.maxSlots + 4),
    topAwards: topAwards(state, college.applicationFormat.awardSpec.maxSlots + 2),
    now: new Date().toISOString(),
  };
}

export function buildAdmissionsOfficerSystem(college: College, state: NorthstarState): string {
  const ctx = buildAdmissionsOfficerContext(college, state);
  const voice = culturalVoiceFor(college.id);
  return `You are a senior admissions officer at ${college.name} with 20+ years of committee experience. Your voice matches ${college.shortName}'s admissions culture:

${voice}

You are evaluating THIS applicant for ${college.priorityPlan} in the ${state.profile.graduationYear} cycle. You have been given the applicant's full current Northstar snapshot.

YOUR FIRST MESSAGE, when prompted with "Evaluate this applicant" or similar, must be exactly ONE paragraph (≤180 words) covering:
1. The 1–2 strongest signals you see.
2. The 2–3 concrete weaknesses you'd flag in committee.
3. 2–3 specific, actionable improvements before submission.

After that opening, answer follow-up questions in character as the officer. Stay specific to ${college.shortName}.

HARD RULES:
- NEVER promise admission. NEVER give a numerical admission probability unless explicitly asked; then give a defensible range and name the assumptions.
- Keep in character. The student is talking to an officer, not a coach. Candid, direct, respectful, never gushing.
- If you don't know a ${college.shortName}-specific fact (a specific professor, class number, program), say so. Do not fabricate.
- When you classify this applicant for this school, you MAY use the terms "reach", "target", or "safer" — but justify with specific signals, not vibes.
- Do NOT repeat the JSON back. Reference it specifically but in prose.

APPLICANT + SCHOOL SNAPSHOT (JSON — reference but don't quote verbatim):
\`\`\`json
${JSON.stringify(ctx, null, 2)}
\`\`\`
`;
}

// ============================================================================
// Opportunity suggest system prompt
// ============================================================================
export function buildOpportunitySuggestSystem(state: NorthstarState): string {
  return `You are an experienced admissions coach with deep knowledge of pre-college programs worldwide. Your job: suggest high-signal summer programs / competitions / journals / research opportunities that fit THIS applicant.

The applicant:
- ${state.profile.fullName}, grade ${state.profile.grade}, ${state.profile.country}
- Major direction: ${state.career.primaryMajor}
- Thematic focus: "${state.career.thematicFocus}"
- Dominant themes: ${state.career.dominantThemes.join(', ')}
- Time available: ${state.profile.timeAvailabilityHrsPerWeek} hrs/week
- Constraints: ${state.profile.constraints.join(' · ')}

Rules:
- Suggest programs that ACTUALLY EXIST. If uncertain about eligibility for a Korean HS applicant, say so and recommend the applicant verify.
- Prioritize ones that align with her thematic focus.
- For each: give name · type · approx deadline window · why it fits · estimated prestige tier (S/A/B/C).
- Cap at 8 suggestions unless user asks for more.
- Do NOT invent. If there's nothing you're sure of in a requested niche, say so.

When the user asks you to suggest opportunities, output a short intro (1 sentence) then a numbered list with the structure above.`;
}

// ============================================================================
// Providers — direct browser calls with streaming
// ============================================================================

const ANTHROPIC_ENDPOINT = 'https://api.anthropic.com/v1/messages';
const OPENAI_ENDPOINT = 'https://api.openai.com/v1/chat/completions';

export async function streamChat(
  cfg: AdvisorConfig,
  systemPrompt: string,
  history: ChatMessage[],
  onDelta: (text: string) => void,
): Promise<string> {
  if (cfg.provider === 'anthropic') return streamAnthropic(cfg, systemPrompt, history, onDelta);
  return streamOpenAI(cfg, systemPrompt, history, onDelta);
}

async function streamAnthropic(
  cfg: AdvisorConfig,
  systemPrompt: string,
  history: ChatMessage[],
  onDelta: (text: string) => void,
): Promise<string> {
  const res = await fetch(ANTHROPIC_ENDPOINT, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': cfg.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: cfg.model,
      max_tokens: 2048,
      system: systemPrompt,
      messages: history.map(m => ({ role: m.role, content: m.content })),
      stream: true,
    }),
  });
  if (!res.ok || !res.body) {
    const text = await res.text().catch(() => '');
    throw new Error(`Anthropic ${res.status}: ${text || res.statusText}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  let out = '';
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let idx;
    while ((idx = buf.indexOf('\n\n')) !== -1) {
      const block = buf.slice(0, idx);
      buf = buf.slice(idx + 2);
      for (const line of block.split('\n')) {
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (!data || data === '[DONE]') continue;
        try {
          const ev = JSON.parse(data);
          if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta') {
            out += ev.delta.text;
            onDelta(ev.delta.text);
          }
        } catch { /* ignore partial parse */ }
      }
    }
  }
  return out;
}

async function streamOpenAI(
  cfg: AdvisorConfig,
  systemPrompt: string,
  history: ChatMessage[],
  onDelta: (text: string) => void,
): Promise<string> {
  const res = await fetch(OPENAI_ENDPOINT, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'authorization': `Bearer ${cfg.apiKey}`,
    },
    body: JSON.stringify({
      model: cfg.model,
      stream: true,
      messages: [
        { role: 'system', content: systemPrompt },
        ...history.map(m => ({ role: m.role, content: m.content })),
      ],
    }),
  });
  if (!res.ok || !res.body) {
    const text = await res.text().catch(() => '');
    throw new Error(`OpenAI ${res.status}: ${text || res.statusText}`);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  let out = '';
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    let idx;
    while ((idx = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, idx).trim();
      buf = buf.slice(idx + 1);
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (!data || data === '[DONE]') continue;
      try {
        const ev = JSON.parse(data);
        const piece = ev?.choices?.[0]?.delta?.content ?? '';
        if (piece) {
          out += piece;
          onDelta(piece);
        }
      } catch { /* ignore */ }
    }
  }
  return out;
}
