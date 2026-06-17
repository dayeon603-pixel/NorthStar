// ============================================================================
// College factory — defaults when user adds a custom college
// ============================================================================

import type {
  College, CollegeApplicationFormat, ApplicationPlatform, DecisionPlan, EssayPrompt, CollegeTier,
} from '../types';
import { uid } from './format';

function commonAppDefault(): CollegeApplicationFormat {
  return {
    platform: 'Common App',
    activitySpec: {
      maxSlots: 10,
      titleMaxChars: 50,
      descMaxChars: 150,
      requiresHoursPerWeek: true,
      requiresWeeksPerYear: true,
      requiresGradeLevels: true,
      hasElaborateOnOne: false,
    },
    awardSpec: {
      maxSlots: 5,
      titleMaxChars: 100,
      splitScholasticNonScholastic: false,
    },
    essays: [
      { id: 'ca-ps', label: 'Common App Personal Statement', prompt: 'Choose 1 of 7 Common App prompts.', wordLimit: 650, required: true },
      { id: 'sup-why', label: 'Why [school]',       prompt: 'Why are you applying to this school?',          wordLimit: 250, required: true, notes: '[Replace with actual prompt]' },
    ],
    testPolicy: 'Optional',
    additionalInfo: true,
    interviewPolicy: 'Optional',
    teacherRecs: 2,
    counselorRec: true,
    specialNotes: ['[Fill in this school\'s specific notes]'],
  };
}

function mitStyleDefault(): CollegeApplicationFormat {
  return {
    platform: 'MIT Portal',
    activitySpec: { maxSlots: 4, titleMaxChars: 100, descMaxChars: 250, requiresHoursPerWeek: true, requiresWeeksPerYear: false, requiresGradeLevels: true, hasElaborateOnOne: true, elaborateWordLimit: 200 },
    awardSpec: { maxSlots: 10, titleMaxChars: 100, splitScholasticNonScholastic: true, scholasticSlots: 5, nonScholasticSlots: 5 },
    essays: [],
    testPolicy: 'Required',
    additionalInfo: true,
    interviewPolicy: 'Optional',
    teacherRecs: 2,
    counselorRec: true,
    specialNotes: ['Own portal. Activities capped at 4.'],
  };
}

function ucSystemDefault(): CollegeApplicationFormat {
  return {
    platform: 'UC Application',
    activitySpec: { maxSlots: 20, titleMaxChars: 60, descMaxChars: 350, requiresHoursPerWeek: true, requiresWeeksPerYear: true, requiresGradeLevels: true, hasElaborateOnOne: false },
    awardSpec: { maxSlots: 5, titleMaxChars: 60, splitScholasticNonScholastic: false },
    essays: [
      { id: 'uc-piq1', label: 'PIQ #1', prompt: 'Pick 4 of 8 Personal Insight Questions.', wordLimit: 350, required: true },
      { id: 'uc-piq2', label: 'PIQ #2', prompt: 'See PIQ #1.', wordLimit: 350, required: true },
      { id: 'uc-piq3', label: 'PIQ #3', prompt: 'See PIQ #1.', wordLimit: 350, required: true },
      { id: 'uc-piq4', label: 'PIQ #4', prompt: 'See PIQ #1.', wordLimit: 350, required: true },
    ],
    testPolicy: 'Blind',
    additionalInfo: true,
    interviewPolicy: 'None',
    teacherRecs: 0,
    counselorRec: false,
    specialNotes: ['UC application. No teacher/counselor recs. Test-blind.'],
  };
}

function coalitionDefault(): CollegeApplicationFormat {
  const base = commonAppDefault();
  base.platform = 'Coalition';
  return base;
}

function otherDefault(): CollegeApplicationFormat {
  const base = commonAppDefault();
  base.platform = 'Other';
  base.specialNotes = ['[Fill in this application system\'s specifics]'];
  return base;
}

export function defaultFormatFor(platform: ApplicationPlatform): CollegeApplicationFormat {
  switch (platform) {
    case 'MIT Portal':       return mitStyleDefault();
    case 'UC Application':   return ucSystemDefault();
    case 'Coalition':        return coalitionDefault();
    case 'QuestBridge':      return otherDefault();
    case 'Other':            return otherDefault();
    case 'Common App':
    default:                 return commonAppDefault();
  }
}

// ----------------------------------------------------------------------------
// Create a fresh College from a minimal input set
// ----------------------------------------------------------------------------
export interface NewCollegeInput {
  name: string;
  shortName: string;
  city: string;
  country: string;
  tier: CollegeTier;
  platform: ApplicationPlatform;
  priorityPlan: DecisionPlan;
  deadlineIso?: string;
  logoEmoji?: string;
}

export function createCollege(input: NewCollegeInput): College {
  const deadlines: Partial<Record<DecisionPlan, string>> = {};
  if (input.deadlineIso) deadlines[input.priorityPlan] = input.deadlineIso;
  return {
    id: uid('col'),
    name: input.name,
    shortName: input.shortName || input.name,
    country: input.country,
    city: input.city,
    logoEmoji: input.logoEmoji ?? '🎓',
    tier: input.tier,
    majorFitKeywords: [],
    institutionalValues: [],
    deadlines,
    decisionDates: {},
    priorityPlan: input.priorityPlan,
    applicationFormat: defaultFormatFor(input.platform),
    userAcademicFit: 3,
    userMajorFit: 3,
    userNarrativeFit: 3,
    userValuesFit: 3,
    userOppFit: 3,
    userPracticalFit: 3,
    notes: '',
  };
}

export const PLATFORM_OPTIONS: ApplicationPlatform[] = ['Common App', 'Coalition', 'MIT Portal', 'UC Application', 'QuestBridge', 'Other'];
export const PLAN_OPTIONS: DecisionPlan[]    = ['EA', 'SCEA', 'REA', 'ED1', 'ED2', 'RA', 'RD', 'Rolling'];
export const TIER_OPTIONS: CollegeTier[]     = ['Reach', 'Target', 'Safer'];

// Additional helper — prompt list as lowercase keys for prompt generation
export const PROMPT_ESSAY_TEMPLATE = (label: string, wordLimit: number): EssayPrompt => ({
  id: uid('ess'),
  label,
  prompt: '[Fill in prompt text from the school\'s official site]',
  wordLimit,
  required: true,
});
