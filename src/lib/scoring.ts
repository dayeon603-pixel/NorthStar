// ============================================================================
// Scoring Engines — formulas from the Northstar OS spec (PDF)
// All outputs normalized to 0–100.
// ============================================================================

import type {
  Activity, Award, College, Opportunity, CareerIntent, AcademicProfile,
  ActivityScore, AwardScore, CollegeScore, OpportunityScore,
  PlanTask, ThemeTag, Classification, CollegeTier, PrestigeTier,
} from '../types';

// ----------------------------------------------------------------------------
// Utility: 1-5 scale → 0-100
// ----------------------------------------------------------------------------
const s15 = (n: number) => Math.max(0, Math.min(100, (n - 1) * 25));  // 1→0, 5→100
const clamp = (n: number, min = 0, max = 100) => Math.max(min, Math.min(max, n));

// Jaccard overlap on sets of themes, scaled to 0–100
function themeOverlap(a: ThemeTag[], b: ThemeTag[]): number {
  if (!a.length || !b.length) return 0;
  const setA = new Set(a);
  const setB = new Set(b);
  const intersect = [...setA].filter(x => setB.has(x)).length;
  const union = new Set([...a, ...b]).size;
  return union === 0 ? 0 : (intersect / union) * 100;
}

// Leadership level → 0-100
const LEADERSHIP_SCORE: Record<Activity['leadershipLevel'], number> = {
  'Founder': 100,
  'Elected Leader': 95,
  'Officer': 75,
  'Lead': 75,
  'Member': 40,
  'Volunteer': 30,
};

// Prestige tier → 0-100
const PRESTIGE_SCORE: Record<PrestigeTier, number> = { S: 100, A: 80, B: 60, C: 40, D: 20 };

// Award level → 0-100
const AWARD_LEVEL_SCORE: Record<Award['level'], number> = {
  'School': 25, 'Regional': 50, 'State/Provincial': 65, 'National': 80, 'International': 100,
};

// ============================================================================
// EC Scoring
// EC Score = 0.20 MajorRel + 0.15 Impact + 0.15 Leadership + 0.10 Originality
//          + 0.10 Selectivity + 0.10 Continuity + 0.10 NarrativeFit + 0.10 ExtVal
// ============================================================================

function impactScore(a: Activity): number {
  // Derive from impactMetric presence + evidence + leadership + external validation
  const hasMetric = a.impactMetric && !a.impactMetric.includes('[');
  const hasEvidence = a.evidenceLinks.length > 0;
  const base = (hasMetric ? 60 : 30) + (hasEvidence ? 15 : 0) + (a.externalValidation ? 25 : 0);
  return clamp(base);
}

function continuityScore(a: Activity): number {
  // durationYears → 1y:50, 2y:75, 3y:90, 4y:100
  const d = a.durationYears;
  if (d >= 4) return 100;
  if (d >= 3) return 90;
  if (d >= 2) return 75;
  if (d >= 1) return 55;
  return 30;
}

function narrativeFitForActivity(a: Activity, career: CareerIntent): number {
  const userManual = s15(a.narrativeFit);
  const themeMatch = themeOverlap(a.themes, career.dominantThemes);
  // Blend: 60% user-manual rating, 40% theme overlap signal
  return clamp(userManual * 0.6 + themeMatch * 0.4);
}

export function scoreActivity(a: Activity, career: CareerIntent): Omit<ActivityScore, 'rank' | 'classification' | 'suggestions'> {
  const b = {
    majorRelevance: s15(a.majorRelevance),
    impact: impactScore(a),
    leadership: LEADERSHIP_SCORE[a.leadershipLevel],
    originality: s15(a.originality),
    selectivity: s15(a.selectivity),
    continuity: continuityScore(a),
    narrativeFit: narrativeFitForActivity(a, career),
    externalValidation: a.externalValidation ? 100 : 30,
  };
  const score =
    0.20 * b.majorRelevance +
    0.15 * b.impact +
    0.15 * b.leadership +
    0.10 * b.originality +
    0.10 * b.selectivity +
    0.10 * b.continuity +
    0.10 * b.narrativeFit +
    0.10 * b.externalValidation;
  return { id: a.id, score: clamp(score), breakdown: b };
}

export function classify(score: number): Classification {
  if (score >= 75) return 'Core';
  if (score >= 55) return 'Supporting';
  return 'Replaceable';
}

export function suggestionsForActivity(a: Activity, bd: ActivityScore['breakdown']): string[] {
  const out: string[] = [];
  if (bd.impact < 60)
    out.push('Strengthen the impact metric — add a concrete number (users, beneficiaries, benchmark delta).');
  if (bd.externalValidation < 60)
    out.push('Seek external validation: named PI mentor, press mention, juried acceptance, or an institutional stamp.');
  if (bd.narrativeFit < 60)
    out.push('Narrative fit is weak — either tighten the tie to your thematic focus or accept this as a range-breaker.');
  if (bd.continuity < 60 && a.durationYears < 2)
    out.push('Sustain for another cycle to move from project to commitment signal.');
  if (bd.selectivity < 60)
    out.push('Consider an external juried venue that raises selectivity (conference, competition, or publication).');
  if (a.description && a.description.length < 60)
    out.push('Description reads thin — rewrite to lead with verb + concrete outcome within 150 chars.');
  return out.slice(0, 3);
}

export function rankActivities(activities: Activity[], career: CareerIntent): ActivityScore[] {
  const scored = activities.map(a => {
    const s = scoreActivity(a, career);
    return {
      ...s,
      rank: 0,
      classification: classify(s.score),
      suggestions: suggestionsForActivity(a, s.breakdown),
    } as ActivityScore;
  });
  scored.sort((a, b) => b.score - a.score);
  scored.forEach((s, i) => { s.rank = i + 1; });
  return scored;
}

// ============================================================================
// Award Scoring
// Award Score = 0.30 Prestige + 0.20 Selectivity + 0.15 Relevance
//             + 0.10 Rarity + 0.10 NarrativeFit + 0.15 ExtRecognition
// ============================================================================

function awardNarrativeFit(aw: Award, career: CareerIntent): number {
  return themeOverlap(aw.themes, career.dominantThemes);
}

export function scoreAward(aw: Award, career: CareerIntent): Omit<AwardScore, 'rank' | 'classification'> {
  // Prestige combines base prestige with award level (international > national > regional)
  const prestigeBlend = clamp(0.6 * s15(aw.prestige) + 0.4 * AWARD_LEVEL_SCORE[aw.level]);
  const b = {
    prestige: prestigeBlend,
    selectivity: s15(aw.selectivity),
    relevance: s15(aw.relevanceToMajor),
    rarity: s15(aw.rarity),
    narrativeFit: awardNarrativeFit(aw, career),
    externalRecognition: s15(aw.externalRecognition),
  };
  const score =
    0.30 * b.prestige +
    0.20 * b.selectivity +
    0.15 * b.relevance +
    0.10 * b.rarity +
    0.10 * b.narrativeFit +
    0.15 * b.externalRecognition;
  // Penalize unearned awards (Target/Pending) slightly
  const statusPenalty = aw.status === 'Target' ? 0.85 : aw.status === 'Pending' || aw.status === 'Submitted' ? 0.92 : 1.0;
  return { id: aw.id, score: clamp(score * statusPenalty), breakdown: b };
}

export function rankAwards(awards: Award[], career: CareerIntent): AwardScore[] {
  const scored = awards.map(aw => {
    const s = scoreAward(aw, career);
    return { ...s, rank: 0, classification: classify(s.score) } as AwardScore;
  });
  scored.sort((a, b) => b.score - a.score);
  scored.forEach((s, i) => { s.rank = i + 1; });
  return scored;
}

// ============================================================================
// College Fit Scoring
// CollegeScore = 0.25 AcademicFit + 0.20 MajorFit + 0.20 NarrativeFit
//              + 0.15 InstitutionalValues + 0.10 OpportunityFit + 0.10 PracticalConstraints
// ============================================================================

function academicFitVsSchool(c: College, acad: AcademicProfile): number {
  // If user has manually set fit, use it; else derive from SAT + GPA quickly.
  const manual = s15(c.userAcademicFit);
  const sat = acad.satTotal ?? 1500;
  // Crude ceiling: 1550+ signals MIT/Stanford-level; 1450 signals CMU/Cornell; 1350 signals UCB
  const satScore = clamp(((sat - 1300) / 260) * 100);
  const gpaScore = clamp(((acad.gpaUnweighted - 3.5) / 0.5) * 100);
  const derived = 0.5 * satScore + 0.5 * gpaScore;
  return clamp(0.7 * manual + 0.3 * derived);
}

export function scoreCollege(c: College, acad: AcademicProfile): Omit<CollegeScore, 'classification' | 'gaps' | 'improvementPlan'> {
  const b = {
    academicFit: academicFitVsSchool(c, acad),
    majorFit: s15(c.userMajorFit),
    narrativeFit: s15(c.userNarrativeFit),
    institutionalValues: s15(c.userValuesFit),
    opportunityFit: s15(c.userOppFit),
    practicalConstraints: s15(c.userPracticalFit),
  };
  const score =
    0.25 * b.academicFit +
    0.20 * b.majorFit +
    0.20 * b.narrativeFit +
    0.15 * b.institutionalValues +
    0.10 * b.opportunityFit +
    0.10 * b.practicalConstraints;
  return { id: c.id, score: clamp(score), breakdown: b };
}

function gapsForCollege(c: College, bd: CollegeScore['breakdown']): string[] {
  const gaps: string[] = [];
  if (bd.academicFit < 65)
    gaps.push('Academic fit — raise SAT/ACT if below mid-50, or strengthen rigor (more 5s on APs).');
  if (bd.majorFit < 65)
    gaps.push('Major fit — write research/project work that maps specifically to this school\'s labs.');
  if (bd.narrativeFit < 65)
    gaps.push('Narrative fit — supplements for this school need to carry the throughline explicitly.');
  if (bd.institutionalValues < 65)
    gaps.push(`Institutional values — engage concretely with: ${c.institutionalValues.slice(0,2).join(', ')}.`);
  if (bd.opportunityFit < 65)
    gaps.push('Opportunity fit — name specific programs/labs in the supplement (e.g., ' + c.majorFitKeywords.slice(0, 2).join(', ') + ').');
  return gaps;
}

export function rankColleges(colleges: College[], acad: AcademicProfile): CollegeScore[] {
  const out = colleges.map(c => {
    const s = scoreCollege(c, acad);
    return {
      ...s,
      classification: c.tier as CollegeTier,
      gaps: gapsForCollege(c, s.breakdown),
      improvementPlan: [] as string[],
    };
  });
  out.sort((a, b) => b.score - a.score);
  return out;
}

// ============================================================================
// Opportunity Scoring
// OppScore = 0.28 ProfileFit + 0.20 Priority + 0.16 Prestige + 0.14 Timing
//          + 0.10 Feasibility + 0.07 NarrativeValue + 0.05 PortfolioValue
//
// Priority = 0.30 DeadlineUrgency + 0.25 Readiness + 0.20 GapFilling
//          + 0.15 StrategicAlignment + 0.10 FutureLeverage
// ============================================================================

export function daysUntil(iso: string): number {
  const d = new Date(iso).getTime() - Date.now();
  return Math.round(d / 86_400_000);
}

function urgencyScore(days: number): number {
  // Inverted curve: <14d = 100, 14–90d = high (peaks at 30d), 90–180d = moderate, >365d = low.
  if (days < 0) return 0;       // past
  if (days <= 14) return 100;
  if (days <= 45) return 90;
  if (days <= 90) return 75;
  if (days <= 180) return 55;
  if (days <= 365) return 35;
  return 15;
}

function timingScore(days: number, diff: number): number {
  // Timing considers both urgency AND whether there's enough time to prepare (vs difficulty).
  // Difficulty 1–5. Required days ≈ difficulty * 45.
  if (days < 0) return 0;
  const needed = diff * 45;
  if (days < needed / 4) return 30;      // rushed
  if (days < needed) return 65;          // tight but doable
  if (days < needed * 3) return 100;     // sweet spot
  return 60;                              // too far out
}

function feasibilityScore(o: Opportunity, weeklyHrs: number): number {
  const available = weeklyHrs * Math.max(1, Math.ceil(daysUntil(o.deadline) / 7));
  if (o.timeRequirementHrs <= 0) return 100;
  return clamp((available / o.timeRequirementHrs) * 100);
}

export function scoreOpportunity(
  o: Opportunity,
  career: CareerIntent,
  weeklyHrs: number,
): OpportunityScore {
  const days = daysUntil(o.deadline);

  const profileFit = themeOverlap(o.subjectTags, career.dominantThemes);
  const priority =
    0.30 * urgencyScore(days) +
    0.25 * s15(o.userReadiness) +
    0.20 * s15(o.userGapFillingValue) +
    0.15 * s15(o.userStrategicAlignment) +
    0.10 * s15(o.userFutureLeverage);
  const prestige = PRESTIGE_SCORE[o.prestige];
  const timing = timingScore(days, o.difficulty);
  const feasibility = feasibilityScore(o, weeklyHrs);
  const narrativeValue = themeOverlap(o.subjectTags, career.dominantThemes);
  // Portfolio value: high-prestige + evidence-producing opportunities
  const portfolioValue = clamp(
    0.5 * prestige + (o.type === 'Research Program' || o.type === 'Journal' || o.type === 'Conference' ? 50 : 20)
  );

  const score =
    0.28 * profileFit +
    0.20 * priority +
    0.16 * prestige +
    0.14 * timing +
    0.10 * feasibility +
    0.07 * narrativeValue +
    0.05 * portfolioValue;

  return {
    id: o.id,
    score: clamp(score),
    priorityScore: clamp(priority),
    breakdown: { profileFit, priority, prestige, timing, feasibility, narrativeValue, portfolioValue },
    daysUntilDeadline: days,
  };
}

export function rankOpportunities(
  opportunities: Opportunity[],
  career: CareerIntent,
  weeklyHrs: number,
): OpportunityScore[] {
  return opportunities
    .map(o => scoreOpportunity(o, career, weeklyHrs))
    .sort((a, b) => b.score - a.score);
}

// ============================================================================
// Task scoring
// TaskScore = 0.35 Urgency + 0.25 Impact + 0.20 Dependency + 0.20 Feasibility
// ============================================================================

export function scoreTask(t: PlanTask): number {
  const score =
    0.35 * s15(t.urgency) +
    0.25 * s15(t.impact) +
    0.20 * s15(t.dependency) +
    0.20 * s15(t.feasibility);
  return clamp(score);
}

// ============================================================================
// Output categorization helpers
// ============================================================================

export type OppCategory =
  | 'Highest Priority' | 'High Prestige' | 'Easy Wins'
  | 'Stretch Opportunities' | 'Portfolio Builders' | 'Long-Term Targets';

export function categorizeOpportunities(scored: OpportunityScore[], byId: Map<string, Opportunity>): Record<OppCategory, OpportunityScore[]> {
  const out: Record<OppCategory, OpportunityScore[]> = {
    'Highest Priority': [],
    'High Prestige': [],
    'Easy Wins': [],
    'Stretch Opportunities': [],
    'Portfolio Builders': [],
    'Long-Term Targets': [],
  };
  for (const s of scored) {
    const o = byId.get(s.id);
    if (!o) continue;
    if (s.priorityScore >= 70) out['Highest Priority'].push(s);
    if (o.prestige === 'S' || o.prestige === 'A') out['High Prestige'].push(s);
    if (o.difficulty <= 2 && s.breakdown.feasibility >= 70) out['Easy Wins'].push(s);
    if (o.difficulty >= 4 && s.breakdown.profileFit >= 50) out['Stretch Opportunities'].push(s);
    if (s.breakdown.portfolioValue >= 70) out['Portfolio Builders'].push(s);
    if (s.daysUntilDeadline > 180) out['Long-Term Targets'].push(s);
  }
  return out;
}
