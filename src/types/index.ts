// ============================================================================
// Northstar OS — Core Type System
// ============================================================================

export type ThemeTag =
  | 'AI/ML'
  | 'Quant/Finance'
  | 'Neuroscience/BCI'
  | 'Research'
  | 'Policy/Civic'
  | 'Social Impact'
  | 'Engineering'
  | 'HCI/Haptics'
  | 'Robotics'
  | 'Writing/Humanities'
  | 'Entrepreneurship'
  | 'Athletics'
  | 'Arts/Media'
  | 'Accessibility'
  | 'AgriTech'
  | 'Healthcare'
  | 'IP'
  | 'Public Data'
  | 'Civic Tech'
  | 'STEM'
  | 'Sustainability'
  | 'Communication'
  | 'Physics'
  | 'Math'
  | 'Mathematics'
  | 'Biology'
  | 'Philosophy'
  | 'Politics'
  | 'Economics'
  | 'Olympiad'
  | 'Open-Ended'
  | 'Korea'
  | 'Signal Processing'
  | 'Metacognition'
  | 'Safety';

export type PrestigeTier = 'S' | 'A' | 'B' | 'C' | 'D';
export type Classification = 'Core' | 'Supporting' | 'Replaceable';
export type CollegeTier = 'Reach' | 'Target' | 'Safer';

// ----------------------------------------------------------------------------
// Profile
// ----------------------------------------------------------------------------

export interface UserProfile {
  id: string;
  fullName: string;
  preferredName: string;
  email: string;
  country: string;
  city: string;
  grade: number;          // 9 | 10 | 11 | 12
  graduationYear: number;
  birthYear: number;
  timezone: string;
  timeAvailabilityHrsPerWeek: number;
  constraints: string[];  // e.g., ["international student", "Korean citizenship"]
}

export type CourseLevel = 'Regular' | 'Honors' | 'AP' | 'IB HL' | 'IB SL' | 'Dual Enrollment' | 'Self-Study';
export type CourseTerm = 'Full Year' | 'Fall' | 'Spring' | 'Summer';
export type CourseStatus = 'Planned' | 'In Progress' | 'Completed';

export interface Course {
  id: string;
  year: 9 | 10 | 11 | 12;
  term: CourseTerm;
  name: string;
  level: CourseLevel;
  grade: string;          // letter or numeric — free text (A+, 95, 4.0, P/F)
  credits?: number;
  status: CourseStatus;
  apScore?: number;       // 1–5, only when level === 'AP'
  teacher?: string;
  notes?: string;
}

export interface AcademicProfile {
  gpaUnweighted: number;  // 0–4
  gpaWeighted: number;    // 0–5
  schoolType: 'Korean HS' | 'International HS' | 'US Private' | 'US Public' | 'Other';
  rigor: 'Most Rigorous' | 'Very Rigorous' | 'Rigorous' | 'Moderate';
  apsPlanned: number;
  apsCompleted: number;
  apScoresBreakdown: { subject: string; score: number }[];
  courses: Course[];
  satTotal?: number;
  satMath?: number;
  satEBRW?: number;
  actComposite?: number;
  toeflIbt?: number;
  ieltsBand?: number;
  subjectStrengths: string[];
  coursework: string[];
}

export interface CareerIntent {
  primaryMajor: string;
  secondaryMajors: string[];
  careerInterests: string[];
  thematicFocus: string;      // one-sentence throughline, e.g. "Accessibility-first AI, cortex to civic policy"
  dominantThemes: ThemeTag[];
}

export interface Skill {
  name: string;
  category: 'Programming' | 'ML/AI' | 'Math' | 'Quant' | 'Writing' | 'Language' | 'Tools' | 'Soft';
  level: 1 | 2 | 3 | 4 | 5;   // 1 novice – 5 expert
  evidence?: string;
  targetLevel?: 1 | 2 | 3 | 4 | 5;
  lastPracticed?: string;
}

// ----------------------------------------------------------------------------
// Activities (10-slot EC system)
// ----------------------------------------------------------------------------

export type CommonAppActivityType =
  | 'Academic'
  | 'Art'
  | 'Athletics: Club'
  | 'Athletics: JV/Varsity'
  | 'Career Oriented'
  | 'Community Service (Volunteer)'
  | 'Computer/Technology'
  | 'Cultural'
  | 'Dance'
  | 'Debate/Speech'
  | 'Environmental'
  | 'Family Responsibilities'
  | 'Foreign Exchange'
  | 'Foreign Language'
  | 'Internship'
  | 'Journalism/Publication'
  | 'Junior R.O.T.C.'
  | 'LGBT'
  | 'Music: Instrumental'
  | 'Music: Vocal'
  | 'Religious'
  | 'Research'
  | 'Robotics'
  | 'School Spirit'
  | 'Science/Math'
  | 'Social Justice'
  | 'Student Govt./Politics'
  | 'Theater/Drama'
  | 'Work (Paid)'
  | 'Other Club/Activity';

export interface Activity {
  id: string;
  title: string;                     // 50 char cap (Common App position/org)
  organization: string;              // optional clarifier
  position: string;                  // role / leadership title
  type: CommonAppActivityType;
  description: string;               // 150 char cap for Common App; longer accepted for MIT elaborate
  hoursPerWeek: number;
  weeksPerYear: number;
  gradeLevels: number[];             // e.g., [9,10,11,12]
  participatedInSchool: boolean;
  participatedOutsideSchool: boolean;
  continueInCollege: boolean;
  // Northstar-specific:
  impactMetric: string;              // "~20,000 beneficiaries" / "ISEF Finalist" / "50 pilot users"
  leadershipLevel: 'Founder' | 'Elected Leader' | 'Officer' | 'Lead' | 'Member' | 'Volunteer';
  originality: 1 | 2 | 3 | 4 | 5;
  selectivity: 1 | 2 | 3 | 4 | 5;
  durationYears: number;
  themes: ThemeTag[];
  evidenceLinks: string[];           // URLs
  linkedAwardIds: string[];
  externalValidation: boolean;       // press, institutional, peer-reviewed
  majorRelevance: 1 | 2 | 3 | 4 | 5;
  narrativeFit: 1 | 2 | 3 | 4 | 5;   // manual or computed
  notes: string;
}

// ----------------------------------------------------------------------------
// Awards (10 slots, split scholastic / non-scholastic)
// ----------------------------------------------------------------------------

export type AwardCategory = 'Scholastic' | 'Non-Scholastic';
export type AwardLevel = 'School' | 'Regional' | 'State/Provincial' | 'National' | 'International';

export interface Award {
  id: string;
  title: string;                     // 100 char cap
  issuingOrg: string;
  category: AwardCategory;           // MIT distinction split
  level: AwardLevel;
  year: number;
  grade: number;
  selectivity: 1 | 2 | 3 | 4 | 5;
  prestige: 1 | 2 | 3 | 4 | 5;       // 5 = IMO-tier
  rarity: 1 | 2 | 3 | 4 | 5;         // how unusual among applicants
  relevanceToMajor: 1 | 2 | 3 | 4 | 5;
  externalRecognition: 1 | 2 | 3 | 4 | 5;
  themes: ThemeTag[];
  linkedActivityIds: string[];
  evidenceLinks: string[];
  status: 'Earned' | 'Pending' | 'Submitted' | 'Target';
  notes: string;
}

// ----------------------------------------------------------------------------
// Colleges — application format per school
// ----------------------------------------------------------------------------

export type ApplicationPlatform =
  | 'Common App'
  | 'Coalition'
  | 'MIT Portal'
  | 'UC Application'
  | 'QuestBridge'
  | 'Other';

export type DecisionPlan =
  | 'EA'       // Early Action
  | 'SCEA'     // Single Choice Early Action
  | 'REA'      // Restrictive Early Action
  | 'ED1'
  | 'ED2'
  | 'RD'
  | 'RA'       // Regular Action (Caltech)
  | 'Rolling';

export interface EssayPrompt {
  id: string;
  label: string;                     // "Why MIT" / "Pleasure"
  prompt: string;                    // full prompt text
  wordLimit: number;                 // word or approx word
  charLimit?: number;                // some schools use char
  required: boolean;
  notes?: string;
}

export interface ActivityFormatSpec {
  maxSlots: number;
  titleMaxChars: number;
  descMaxChars: number;
  requiresHoursPerWeek: boolean;
  requiresWeeksPerYear: boolean;
  requiresGradeLevels: boolean;
  hasElaborateOnOne: boolean;        // MIT: one activity gets ~200 words extra
  elaborateWordLimit?: number;
}

export interface AwardFormatSpec {
  maxSlots: number;
  titleMaxChars: number;
  splitScholasticNonScholastic: boolean; // MIT splits 5/5
  scholasticSlots?: number;
  nonScholasticSlots?: number;
}

export interface CollegeApplicationFormat {
  platform: ApplicationPlatform;
  activitySpec: ActivityFormatSpec;
  awardSpec: AwardFormatSpec;
  essays: EssayPrompt[];
  testPolicy: 'Required' | 'Optional' | 'Blind' | 'Considered';
  additionalInfo: boolean;           // has Add'l Info field
  interviewPolicy: 'Required' | 'Optional' | 'Evaluative' | 'Informational' | 'None';
  teacherRecs: number;
  counselorRec: boolean;
  specialNotes: string[];            // e.g. "Princeton requires a graded paper"
}

export interface College {
  id: string;
  name: string;
  shortName: string;
  country: string;
  city: string;
  logoEmoji?: string;
  tier: CollegeTier;
  majorFitKeywords: string[];        // e.g., ["CSAIL", "Media Lab"]
  institutionalValues: string[];     // e.g., "mens et manus", "intellectual vitality"
  admitRateOverall?: number;
  admitRateInternational?: number;
  admitRatePlan?: Record<string, number>; // plan -> rate
  deadlines: Partial<Record<DecisionPlan, string>>; // ISO date or free text
  decisionDates: Partial<Record<DecisionPlan, string>>;
  priorityPlan: DecisionPlan;
  applicationFormat: CollegeApplicationFormat;
  userAcademicFit: 1 | 2 | 3 | 4 | 5;
  userMajorFit: 1 | 2 | 3 | 4 | 5;
  userNarrativeFit: 1 | 2 | 3 | 4 | 5;
  userValuesFit: 1 | 2 | 3 | 4 | 5;
  userOppFit: 1 | 2 | 3 | 4 | 5;
  userPracticalFit: 1 | 2 | 3 | 4 | 5;
  notes: string;
}

// ----------------------------------------------------------------------------
// Opportunities
// ----------------------------------------------------------------------------

export type OpportunityType =
  | 'Hackathon'
  | 'Summer Program'
  | 'Research Program'
  | 'Journal'
  | 'Competition'
  | 'Olympiad'
  | 'Conference'
  | 'Fellowship'
  | 'Internship'
  | 'Scholarship';

export interface Opportunity {
  id: string;
  title: string;
  organizer: string;
  type: OpportunityType;
  description: string;
  eligibility: string;
  deadline: string;                 // ISO
  startDate?: string;
  endDate?: string;
  subjectTags: ThemeTag[];
  prestige: PrestigeTier;
  difficulty: 1 | 2 | 3 | 4 | 5;
  timeRequirementHrs: number;
  registrationLink: string;
  officialLink: string;
  cost?: string;
  locationMode: 'In-Person' | 'Virtual' | 'Hybrid';
  country?: string;
  userReadiness: 1 | 2 | 3 | 4 | 5;
  userGapFillingValue: 1 | 2 | 3 | 4 | 5;
  userStrategicAlignment: 1 | 2 | 3 | 4 | 5;
  userFutureLeverage: 1 | 2 | 3 | 4 | 5;
  status: 'Not Started' | 'Saved' | 'Applied' | 'Participating' | 'Completed' | 'Skipped';
  notes: string;
}

// ----------------------------------------------------------------------------
// Portfolio
// ----------------------------------------------------------------------------

export type PortfolioAssetKind =
  | 'GitHub Repo'
  | 'Website'
  | 'PDF'
  | 'Video'
  | 'Certificate'
  | 'Press'
  | 'Image'
  | 'Other';

export interface PortfolioAsset {
  id: string;
  title: string;
  kind: PortfolioAssetKind;
  url: string;
  description: string;
  linkedActivityIds: string[];
  linkedAwardIds: string[];
  technicalDepth?: 1 | 2 | 3 | 4 | 5;
  section: 'About' | 'Projects' | 'Research' | 'EC evidence' | 'Awards' | 'Resume' | 'Media';
}

// ----------------------------------------------------------------------------
// Monthly plan
// ----------------------------------------------------------------------------

export interface PlanTask {
  id: string;
  title: string;
  linkedOpportunityId?: string;
  linkedActivityId?: string;
  linkedCollegeId?: string;
  category: 'Opportunity' | 'Skill' | 'Portfolio' | 'Academic' | 'Essay' | 'Outreach';
  urgency: 1 | 2 | 3 | 4 | 5;
  impact: 1 | 2 | 3 | 4 | 5;
  dependency: 1 | 2 | 3 | 4 | 5;
  feasibility: 1 | 2 | 3 | 4 | 5;
  dueDate?: string;
  status: 'Todo' | 'In Progress' | 'Done' | 'Blocked';
  notes?: string;
}

export interface MonthlyPlan {
  monthIso: string; // "2026-05"
  topPriorities: string[]; // task ids
  tasks: PlanTask[];
  generatedAt: string;
}

// ----------------------------------------------------------------------------
// Store shape (root)
// ----------------------------------------------------------------------------

export interface NorthstarState {
  profile: UserProfile;
  academic: AcademicProfile;
  career: CareerIntent;
  skills: Skill[];
  activities: Activity[];
  awards: Award[];
  colleges: College[];
  opportunities: Opportunity[];
  portfolio: PortfolioAsset[];
  plan: MonthlyPlan | null;
  version: number;
  updatedAt: string;
}

// ----------------------------------------------------------------------------
// Scoring output types
// ----------------------------------------------------------------------------

export interface ActivityScore {
  id: string;
  score: number;               // 0–100
  classification: Classification;
  rank: number;
  breakdown: {
    majorRelevance: number;
    impact: number;
    leadership: number;
    originality: number;
    selectivity: number;
    continuity: number;
    narrativeFit: number;
    externalValidation: number;
  };
  suggestions: string[];
}

export interface AwardScore {
  id: string;
  score: number;
  classification: Classification;
  rank: number;
  breakdown: {
    prestige: number;
    selectivity: number;
    relevance: number;
    rarity: number;
    narrativeFit: number;
    externalRecognition: number;
  };
}

export interface CollegeScore {
  id: string;
  score: number;
  breakdown: {
    academicFit: number;
    majorFit: number;
    narrativeFit: number;
    institutionalValues: number;
    opportunityFit: number;
    practicalConstraints: number;
  };
  classification: CollegeTier;
  gaps: string[];
  improvementPlan: string[];
}

export interface OpportunityScore {
  id: string;
  score: number;
  priorityScore: number;
  breakdown: {
    profileFit: number;
    priority: number;
    prestige: number;
    timing: number;
    feasibility: number;
    narrativeValue: number;
    portfolioValue: number;
  };
  daysUntilDeadline: number;
}
