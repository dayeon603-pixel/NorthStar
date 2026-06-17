// ============================================================================
// Narrative Intelligence — semantic graph over ECs, Awards, Skills, Goals
// ============================================================================

import type { Activity, Award, Skill, CareerIntent, ThemeTag } from '../types';

export interface NarrativeNode {
  id: string;
  kind: 'activity' | 'award' | 'skill' | 'goal';
  label: string;
  themes: ThemeTag[];
}

export interface NarrativeEdge {
  source: string;
  target: string;
  weight: number;             // theme overlap count
  sharedThemes: ThemeTag[];
}

export interface NarrativeGraph {
  nodes: NarrativeNode[];
  edges: NarrativeEdge[];
  thematicDensity: number;    // 0–1 (edges / max possible)
  centralityByTheme: { theme: ThemeTag; count: number }[];
  fragmentation: number;      // 0–1 (isolated nodes / total)
  dominantNarrative: ThemeTag | null;
  secondaryNarratives: ThemeTag[];
  incoherentElements: string[];      // node ids with no edges
  missingLinks: { activityId: string; hint: string }[];
  alignmentWithMajor: number;        // 0–100
}

export function buildNarrativeGraph(
  activities: Activity[],
  awards: Award[],
  skills: Skill[],
  career: CareerIntent,
): NarrativeGraph {
  const nodes: NarrativeNode[] = [
    ...activities.map(a => ({ id: a.id, kind: 'activity' as const, label: a.title, themes: a.themes })),
    ...awards.map(aw => ({ id: aw.id, kind: 'award' as const, label: aw.title, themes: aw.themes })),
    ...skills.map(s => ({ id: `sk-${s.name}`, kind: 'skill' as const, label: s.name, themes: skillToThemes(s) })),
    { id: 'goal-primary', kind: 'goal', label: career.thematicFocus, themes: career.dominantThemes },
  ];

  const edges: NarrativeEdge[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const shared = nodes[i].themes.filter(t => nodes[j].themes.includes(t));
      if (shared.length > 0) {
        edges.push({
          source: nodes[i].id,
          target: nodes[j].id,
          weight: shared.length,
          sharedThemes: shared as ThemeTag[],
        });
      }
    }
  }

  // Thematic density — edges / n*(n-1)/2
  const maxEdges = (nodes.length * (nodes.length - 1)) / 2;
  const thematicDensity = maxEdges ? edges.length / maxEdges : 0;

  // Centrality by theme
  const themeCounts: Record<string, number> = {};
  nodes.forEach(n => n.themes.forEach(t => { themeCounts[t] = (themeCounts[t] ?? 0) + 1; }));
  const centralityByTheme = Object.entries(themeCounts)
    .map(([theme, count]) => ({ theme: theme as ThemeTag, count }))
    .sort((a, b) => b.count - a.count);

  const dominantNarrative = centralityByTheme[0]?.theme ?? null;
  const secondaryNarratives = centralityByTheme.slice(1, 3).map(x => x.theme);

  // Incoherent elements — nodes with zero edges
  const edgeNodeIds = new Set<string>();
  edges.forEach(e => { edgeNodeIds.add(e.source); edgeNodeIds.add(e.target); });
  const incoherentElements = nodes.filter(n => !edgeNodeIds.has(n.id)).map(n => n.id);
  const fragmentation = nodes.length ? incoherentElements.length / nodes.length : 0;

  // Missing links — activities with no linked awards / no evidence
  const missingLinks: { activityId: string; hint: string }[] = [];
  for (const a of activities) {
    if (a.linkedAwardIds.length === 0) missingLinks.push({ activityId: a.id, hint: 'No linked award — is there an external stamp that could attach here?' });
    if (a.evidenceLinks.length === 0) missingLinks.push({ activityId: a.id, hint: 'No evidence link — add a GitHub / paper / video URL.' });
  }

  // Alignment with major — share of nodes tagged with any career.dominantThemes
  const matching = nodes.filter(n => n.themes.some(t => career.dominantThemes.includes(t))).length;
  const alignmentWithMajor = nodes.length ? (matching / nodes.length) * 100 : 0;

  return {
    nodes, edges, thematicDensity, centralityByTheme, fragmentation,
    dominantNarrative, secondaryNarratives, incoherentElements, missingLinks,
    alignmentWithMajor,
  };
}

function skillToThemes(s: Skill): ThemeTag[] {
  // Map skill category to one or two themes so skills contribute to the graph.
  const map: Record<Skill['category'], ThemeTag[]> = {
    'Programming':   ['AI/ML', 'Engineering'],
    'ML/AI':         ['AI/ML', 'Research'],
    'Math':          ['AI/ML', 'Research'],
    'Quant':         ['Quant/Finance', 'AI/ML'],
    'Writing':       ['Writing/Humanities'],
    'Language':      ['Writing/Humanities'],
    'Tools':         ['Engineering'],
    'Soft':          ['Policy/Civic'],
  };
  return map[s.category] ?? [];
}
