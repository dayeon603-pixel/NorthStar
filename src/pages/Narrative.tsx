import { useMemo } from 'react';
import { AlertCircle, CheckCircle2, Network as NetIcon } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Card from '../components/Card';
import { Badge } from '../components/Badge';
import ScoreBar from '../components/ScoreBar';
import { useStore } from '../store/useStore';
import { buildNarrativeGraph } from '../lib/narrative';

export default function Narrative() {
  const { activities, awards, skills, career } = useStore();
  const g = useMemo(() => buildNarrativeGraph(activities, awards, skills, career), [activities, awards, skills, career]);

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Engine 2 · Narrative Intelligence"
        title="Semantic graph of your profile"
        subtitle="Nodes: activities + awards + skills + goals. Edges: shared themes. What's the throughline? What's fragmenting?"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Dominant narrative" subtitle={career.thematicFocus}>
          <div className="text-2xl font-semibold text-north-200">{g.dominantNarrative ?? 'None detected'}</div>
          <div className="text-xs text-ink-400 mt-1">Alignment with major: {g.alignmentWithMajor.toFixed(0)}%</div>
          <div className="mt-3">
            <ScoreBar value={g.thematicDensity * 100} label="thematic density" rightLabel={`${(g.thematicDensity * 100).toFixed(0)}%`} />
          </div>
          <div className="mt-3">
            <ScoreBar value={(1 - g.fragmentation) * 100} label="cohesion (1 − fragmentation)" rightLabel={`${((1-g.fragmentation)*100).toFixed(0)}%`} />
          </div>
        </Card>

        <Card title="Top themes by centrality" subtitle="How many profile elements share each theme">
          <ul className="space-y-2">
            {g.centralityByTheme.slice(0, 8).map(t => (
              <li key={t.theme} className="flex items-center gap-3">
                <div className="text-sm text-ink-100 flex-1 truncate">{t.theme}</div>
                <div className="w-24"><ScoreBar value={(t.count / Math.max(1, g.centralityByTheme[0].count)) * 100} /></div>
                <div className="text-xs font-mono text-ink-300 w-6 text-right">{t.count}</div>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Secondary narratives">
          <div className="flex flex-wrap gap-1.5">
            {g.secondaryNarratives.map(t => <Badge key={t} tone="accent">{t}</Badge>)}
            {g.secondaryNarratives.length === 0 && <span className="text-sm text-ink-400">None — one-note profile.</span>}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Incoherent elements" subtitle="Nodes that don't share any theme with the rest of your profile">
          {g.incoherentElements.length === 0 ? (
            <p className="text-sm text-emerald-300 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Every element connects through a shared theme. Clean graph.</p>
          ) : (
            <ul className="text-sm text-ink-200 space-y-1.5">
              {g.incoherentElements.map(id => {
                const node = g.nodes.find(n => n.id === id);
                return <li key={id} className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5" />
                  <span>{node?.label} <span className="text-ink-400">({node?.kind})</span></span>
                </li>;
              })}
            </ul>
          )}
        </Card>

        <Card title="Missing links" subtitle="Gaps the Profile Engine flagged">
          {g.missingLinks.length === 0 ? (
            <p className="text-sm text-emerald-300 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> All activities have linked awards + evidence.</p>
          ) : (
            <ul className="text-sm text-ink-200 space-y-1.5">
              {g.missingLinks.slice(0, 10).map((m, i) => {
                const a = activities.find(x => x.id === m.activityId);
                return <li key={i} className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                  <span><strong>{a?.title}:</strong> {m.hint}</span>
                </li>;
              })}
            </ul>
          )}
        </Card>
      </div>

      <Card title="Graph snapshot" subtitle="Simple edge list — swap in a real D3 graph later.">
        <div className="flex items-center gap-2 text-xs text-ink-400 mb-3">
          <NetIcon className="w-4 h-4" />
          {g.nodes.length} nodes · {g.edges.length} edges
        </div>
        <div className="max-h-80 overflow-y-auto">
          <ul className="text-xs font-mono space-y-1">
            {g.edges.slice(0, 60).map((e, i) => {
              const a = g.nodes.find(n => n.id === e.source)?.label;
              const b = g.nodes.find(n => n.id === e.target)?.label;
              return (
                <li key={i} className="text-ink-300">
                  <span className="text-ink-100">{a}</span>
                  <span className="text-ink-500"> — [{e.sharedThemes.join(', ')}] → </span>
                  <span className="text-ink-100">{b}</span>
                </li>
              );
            })}
          </ul>
          {g.edges.length > 60 && <div className="text-xs text-ink-500 mt-2">…{g.edges.length - 60} more edges hidden</div>}
        </div>
      </Card>
    </div>
  );
}
