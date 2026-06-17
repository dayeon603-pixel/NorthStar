import type { ThemeTag, PrestigeTier, CommonAppActivityType, CourseLevel } from '../types';

// Common App / College Board CIP-style major list (curated for likely college targets)
// Not exhaustive — enter custom if missing.
export const COMMON_APP_MAJORS: string[] = [
  // Computing / AI
  'Computer Science',
  'Computer Science + Artificial Intelligence',
  'Artificial Intelligence',
  'Data Science',
  'Computer Engineering',
  'Electrical Engineering & Computer Science',
  'Software Engineering',
  'Information Systems',
  'Cybersecurity',
  'Human-Computer Interaction',
  // Engineering
  'Electrical Engineering',
  'Mechanical Engineering',
  'Biomedical Engineering',
  'Aerospace Engineering',
  'Chemical Engineering',
  'Materials Science & Engineering',
  'Engineering Physics',
  'Robotics',
  'Industrial Engineering',
  // Sciences
  'Mathematics',
  'Applied Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Neuroscience',
  'Brain & Cognitive Sciences',
  'Computational Biology',
  'Cognitive Science',
  'Astronomy / Astrophysics',
  'Statistics',
  'Earth & Planetary Sciences',
  // Business / Quant
  'Economics',
  'Quantitative Economics',
  'Finance',
  'Business / Management',
  'Operations Research',
  // Humanities / Social Science
  'Philosophy',
  'Political Science',
  'Public Policy',
  'International Relations',
  'History',
  'English / Literature',
  'Linguistics',
  'Psychology',
  'Sociology',
  'Anthropology',
  // Arts
  'Visual Arts',
  'Music',
  'Architecture',
  'Film & Media Studies',
  'Creative Writing',
  // Interdisciplinary
  'Symbolic Systems',
  'STS (Science, Technology & Society)',
  'Ethics, Politics & Economics',
  'Computer Science + X (dual-major)',
  'Undecided',
];

export const CAREER_INTEREST_SUGGESTIONS: string[] = [
  'Artificial Intelligence research',
  'Machine Learning engineering',
  'BCI / neural decoding',
  'LLM safety & alignment',
  'Quantitative trading / hedge fund',
  'Startup founder',
  'Academic researcher',
  'Medical doctor + AI',
  'Policy / public service',
  'Bioengineering',
  'Robotics',
  'Computational neuroscience',
  'Data science',
  'Product design / HCI',
  'Climate technology',
  'Journalism / writing',
  'Law',
  'Computational linguistics',
  'Space / aerospace',
  'Social entrepreneurship',
];

export const COMMON_APP_SUBJECT_STRENGTHS: string[] = [
  'Mathematics',
  'Computer Science',
  'Physics',
  'Chemistry',
  'Biology',
  'English',
  'History',
  'Economics',
  'Psychology',
  'Statistics',
  'Research Writing',
  'Foreign Language',
  'Visual Arts',
  'Music',
  'Public Speaking',
  'Programming',
  'Data Analysis',
  'Engineering Design',
];

export const COURSE_LEVELS: CourseLevel[] = ['Regular', 'Honors', 'AP', 'IB HL', 'IB SL', 'Dual Enrollment', 'Self-Study'];

export const ALL_THEMES: ThemeTag[] = [
  'AI/ML',
  'Quant/Finance',
  'Neuroscience/BCI',
  'Research',
  'Policy/Civic',
  'Social Impact',
  'Engineering',
  'HCI/Haptics',
  'Robotics',
  'Writing/Humanities',
  'Entrepreneurship',
  'Athletics',
  'Arts/Media',
  'Accessibility',
];

export const PRESTIGE_DESCRIPTIONS: Record<PrestigeTier, string> = {
  S: 'Global elite — IMO/ISEF Grand/NeurIPS main',
  A: 'Highly competitive — ISEF Finalist/IEEE workshop/USACO Platinum',
  B: 'Strong — regional finals/domestic A-tier',
  C: 'Developmental — HS journals/school awards',
  D: 'Low value — skip unless instrumental',
};

export const TIER_COLORS: Record<PrestigeTier, string> = {
  S: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
  A: 'border-north-500/40 bg-north-500/10 text-north-200',
  B: 'border-sky-500/40 bg-sky-500/10 text-sky-200',
  C: 'border-ink-500/40 bg-ink-500/10 text-ink-200',
  D: 'border-red-900/40 bg-red-900/10 text-red-300',
};

export const COMMON_APP_ACTIVITY_TYPES: CommonAppActivityType[] = [
  'Academic', 'Art', 'Athletics: Club', 'Athletics: JV/Varsity', 'Career Oriented',
  'Community Service (Volunteer)', 'Computer/Technology', 'Cultural', 'Dance',
  'Debate/Speech', 'Environmental', 'Family Responsibilities', 'Foreign Exchange',
  'Foreign Language', 'Internship', 'Journalism/Publication', 'Junior R.O.T.C.',
  'LGBT', 'Music: Instrumental', 'Music: Vocal', 'Religious', 'Research',
  'Robotics', 'School Spirit', 'Science/Math', 'Social Justice',
  'Student Govt./Politics', 'Theater/Drama', 'Work (Paid)', 'Other Club/Activity',
];
