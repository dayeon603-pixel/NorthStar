// ============================================================================
// Northstar OS — Global state
// ============================================================================

import { create } from 'zustand';
import type {
  NorthstarState, UserProfile, AcademicProfile, CareerIntent,
  Skill, Activity, Award, College, Opportunity, PortfolioAsset, MonthlyPlan, Course,
} from '../types';
import {
  defaultUser, defaultAcademic, defaultCareer,
  defaultSkills, defaultActivities, defaultAwards,
} from '../data/profile';
import { defaultColleges } from '../data/colleges';
import { defaultOpportunities } from '../data/opportunities';
import { loadState, saveState } from '../lib/storage';

const INITIAL: NorthstarState = {
  profile: defaultUser,
  academic: defaultAcademic,
  career: defaultCareer,
  skills: defaultSkills,
  activities: defaultActivities,
  awards: defaultAwards,
  colleges: defaultColleges,
  opportunities: defaultOpportunities,
  portfolio: [],
  plan: null,
  version: 1,
  updatedAt: new Date().toISOString(),
};

type Actions = {
  updateProfile: (p: Partial<UserProfile>) => void;
  updateAcademic: (a: Partial<AcademicProfile>) => void;
  updateCareer: (c: Partial<CareerIntent>) => void;

  addCourse: (c: Course) => void;
  updateCourse: (id: string, patch: Partial<Course>) => void;
  deleteCourse: (id: string) => void;

  addActivity: (a: Activity) => void;
  updateActivity: (id: string, patch: Partial<Activity>) => void;
  deleteActivity: (id: string) => void;
  reorderActivities: (ids: string[]) => void;

  addAward: (aw: Award) => void;
  updateAward: (id: string, patch: Partial<Award>) => void;
  deleteAward: (id: string) => void;

  addSkill: (s: Skill) => void;
  updateSkill: (name: string, patch: Partial<Skill>) => void;
  deleteSkill: (name: string) => void;

  updateCollege: (id: string, patch: Partial<College>) => void;
  addCollege: (c: College) => void;
  deleteCollege: (id: string) => void;

  addOpportunity: (o: Opportunity) => void;
  updateOpportunity: (id: string, patch: Partial<Opportunity>) => void;
  deleteOpportunity: (id: string) => void;

  addPortfolioAsset: (p: PortfolioAsset) => void;
  updatePortfolioAsset: (id: string, patch: Partial<PortfolioAsset>) => void;
  deletePortfolioAsset: (id: string) => void;

  setPlan: (p: MonthlyPlan | null) => void;

  resetToDefaults: () => void;
  loadFromJSON: (s: NorthstarState) => void;
};

type Store = NorthstarState & Actions;

function bumpVersion<T extends NorthstarState>(s: T): T {
  return { ...s, version: s.version + 1, updatedAt: new Date().toISOString() };
}

// Migrate persisted state: merge with INITIAL so new fields (added across versions) get defaults.
function migrate(loaded: NorthstarState | null): NorthstarState {
  if (!loaded) return INITIAL;
  return {
    ...INITIAL,
    ...loaded,
    academic: {
      ...INITIAL.academic,
      ...(loaded.academic ?? {}),
      courses: loaded.academic?.courses?.length ? loaded.academic.courses : INITIAL.academic.courses,
    },
    profile: { ...INITIAL.profile, ...(loaded.profile ?? {}) },
    career: { ...INITIAL.career, ...(loaded.career ?? {}) },
  };
}

export const useStore = create<Store>((set) => ({
  ...migrate(loadState()),

  updateProfile: (p) => set(s => {
    const next = bumpVersion({ ...s, profile: { ...s.profile, ...p } });
    saveState(next);
    return next;
  }),
  updateAcademic: (a) => set(s => {
    const next = bumpVersion({ ...s, academic: { ...s.academic, ...a } });
    saveState(next);
    return next;
  }),
  updateCareer: (c) => set(s => {
    const next = bumpVersion({ ...s, career: { ...s.career, ...c } });
    saveState(next);
    return next;
  }),

  addCourse: (c) => set(s => {
    const next = bumpVersion({ ...s, academic: { ...s.academic, courses: [...s.academic.courses, c] } });
    saveState(next);
    return next;
  }),
  updateCourse: (id, patch) => set(s => {
    const courses = s.academic.courses.map(c => c.id === id ? { ...c, ...patch } : c);
    const next = bumpVersion({ ...s, academic: { ...s.academic, courses } });
    saveState(next);
    return next;
  }),
  deleteCourse: (id) => set(s => {
    const courses = s.academic.courses.filter(c => c.id !== id);
    const next = bumpVersion({ ...s, academic: { ...s.academic, courses } });
    saveState(next);
    return next;
  }),

  addActivity: (a) => set(s => {
    const next = bumpVersion({ ...s, activities: [...s.activities, a] });
    saveState(next);
    return next;
  }),
  updateActivity: (id, patch) => set(s => {
    const next = bumpVersion({
      ...s, activities: s.activities.map(a => a.id === id ? { ...a, ...patch } : a),
    });
    saveState(next);
    return next;
  }),
  deleteActivity: (id) => set(s => {
    const next = bumpVersion({ ...s, activities: s.activities.filter(a => a.id !== id) });
    saveState(next);
    return next;
  }),
  reorderActivities: (ids) => set(s => {
    const byId = new Map(s.activities.map(a => [a.id, a]));
    const ordered = ids.map(id => byId.get(id)).filter(Boolean) as Activity[];
    const next = bumpVersion({ ...s, activities: ordered });
    saveState(next);
    return next;
  }),

  addAward: (aw) => set(s => {
    const next = bumpVersion({ ...s, awards: [...s.awards, aw] });
    saveState(next);
    return next;
  }),
  updateAward: (id, patch) => set(s => {
    const next = bumpVersion({
      ...s, awards: s.awards.map(a => a.id === id ? { ...a, ...patch } : a),
    });
    saveState(next);
    return next;
  }),
  deleteAward: (id) => set(s => {
    const next = bumpVersion({ ...s, awards: s.awards.filter(a => a.id !== id) });
    saveState(next);
    return next;
  }),

  addSkill: (sk) => set(s => {
    if (s.skills.some(x => x.name === sk.name)) return s;
    const next = bumpVersion({ ...s, skills: [...s.skills, sk] });
    saveState(next);
    return next;
  }),
  updateSkill: (name, patch) => set(s => {
    const next = bumpVersion({
      ...s, skills: s.skills.map(sk => sk.name === name ? { ...sk, ...patch } : sk),
    });
    saveState(next);
    return next;
  }),
  deleteSkill: (name) => set(s => {
    const next = bumpVersion({ ...s, skills: s.skills.filter(sk => sk.name !== name) });
    saveState(next);
    return next;
  }),

  updateCollege: (id, patch) => set(s => {
    const next = bumpVersion({
      ...s, colleges: s.colleges.map(c => c.id === id ? { ...c, ...patch } : c),
    });
    saveState(next);
    return next;
  }),
  addCollege: (c) => set(s => {
    const next = bumpVersion({ ...s, colleges: [...s.colleges, c] });
    saveState(next);
    return next;
  }),
  deleteCollege: (id) => set(s => {
    const next = bumpVersion({ ...s, colleges: s.colleges.filter(c => c.id !== id) });
    saveState(next);
    return next;
  }),

  addOpportunity: (o) => set(s => {
    const next = bumpVersion({ ...s, opportunities: [...s.opportunities, o] });
    saveState(next);
    return next;
  }),
  updateOpportunity: (id, patch) => set(s => {
    const next = bumpVersion({
      ...s, opportunities: s.opportunities.map(o => o.id === id ? { ...o, ...patch } : o),
    });
    saveState(next);
    return next;
  }),
  deleteOpportunity: (id) => set(s => {
    const next = bumpVersion({ ...s, opportunities: s.opportunities.filter(o => o.id !== id) });
    saveState(next);
    return next;
  }),

  addPortfolioAsset: (p) => set(s => {
    const next = bumpVersion({ ...s, portfolio: [...s.portfolio, p] });
    saveState(next);
    return next;
  }),
  updatePortfolioAsset: (id, patch) => set(s => {
    const next = bumpVersion({
      ...s, portfolio: s.portfolio.map(a => a.id === id ? { ...a, ...patch } : a),
    });
    saveState(next);
    return next;
  }),
  deletePortfolioAsset: (id) => set(s => {
    const next = bumpVersion({ ...s, portfolio: s.portfolio.filter(a => a.id !== id) });
    saveState(next);
    return next;
  }),

  setPlan: (p) => set(s => {
    const next = bumpVersion({ ...s, plan: p });
    saveState(next);
    return next;
  }),

  resetToDefaults: () => set(() => {
    const next = bumpVersion({ ...INITIAL });
    saveState(next);
    return next;
  }),
  loadFromJSON: (s) => set(() => {
    const next = bumpVersion({ ...s });
    saveState(next);
    return next;
  }),
}));

// Sync across tabs
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== 'northstar-os:v1') return;
    const s = loadState();
    if (s) useStore.setState(s);
  });
}
