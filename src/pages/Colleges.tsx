import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Plus, X } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Card from '../components/Card';
import { Badge, ScoreChip } from '../components/Badge';
import ScoreBar from '../components/ScoreBar';
import { useStore } from '../store/useStore';
import { rankColleges } from '../lib/scoring';
import { fmtDate, fmtRelative } from '../lib/format';
import { createCollege, PLATFORM_OPTIONS, PLAN_OPTIONS, TIER_OPTIONS } from '../lib/collegeFactory';
import type { ApplicationPlatform, CollegeTier, DecisionPlan } from '../types';

export default function Colleges() {
  const { colleges, academic, addCollege } = useStore();
  const scores = useMemo(() => rankColleges(colleges, academic), [colleges, academic]);
  const [filter, setFilter] = useState<'All' | CollegeTier>('All');
  const [showAdd, setShowAdd] = useState(false);
  const nav = useNavigate();

  const filtered = scores.filter(s => {
    if (filter === 'All') return true;
    const c = colleges.find(x => x.id === s.id)!;
    return c.tier === filter;
  });

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Engine 4 · Colleges"
        title="College fit, rankings & application-format differentiator"
        subtitle={`${colleges.length} schools. Click any to see its specific application format and get AI admissions feedback.`}
        right={
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              {(['All','Reach','Target','Safer'] as const).map(t => (
                <button key={t} onClick={() => setFilter(t)}
                  className={`chip ${filter === t ? 'border-north-500/50 bg-north-500/10 text-north-200' : 'border-ink-700 bg-ink-900 text-ink-300'}`}>
                  {t}
                </button>
              ))}
            </div>
            <button onClick={() => setShowAdd(v => !v)} className="btn-primary">
              <Plus className="w-4 h-4" /> Add college
            </button>
          </div>
        }
      />

      {showAdd && (
        <AddCollegeForm
          onCancel={() => setShowAdd(false)}
          onSubmit={(input) => {
            const c = createCollege(input);
            addCollege(c);
            setShowAdd(false);
            nav(`/colleges/${c.id}`);
          }}
        />
      )}

      <Card dense title={`${filtered.length} school${filtered.length !== 1 ? 's' : ''}`}>
        <div className="divide-y divide-ink-800">
          {filtered.map(s => {
            const c = colleges.find(x => x.id === s.id)!;
            const primaryDeadline = c.deadlines[c.priorityPlan] ?? Object.values(c.deadlines)[0];
            return (
              <Link key={c.id} to={`/colleges/${c.id}`} className="flex items-center gap-4 py-4 px-2 -mx-2 hover:bg-ink-800/40 rounded-lg transition">
                <div className="text-2xl w-8 text-center">{c.logoEmoji}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-ink-100">{c.shortName}</span>
                    <Badge tone={c.tier === 'Reach' ? 'danger' : c.tier === 'Target' ? 'warn' : 'success'}>{c.tier}</Badge>
                    <Badge>{c.applicationFormat.platform}</Badge>
                    {c.admitRateOverall !== undefined && (
                      <span className="text-[11px] text-ink-400 font-mono">{(c.admitRateOverall * 100).toFixed(1)}% admit</span>
                    )}
                  </div>
                  <div className="text-xs text-ink-400 mt-0.5">{c.city} · {c.name}</div>
                  <div className="mt-2 w-64">
                    <ScoreBar value={s.score} rightLabel={`fit ${s.score.toFixed(0)}`} />
                  </div>
                </div>
                <div className="hidden md:block text-right text-xs text-ink-300">
                  <div className="text-ink-200 font-medium">{c.priorityPlan}</div>
                  {primaryDeadline && (
                    <>
                      <div>{fmtDate(primaryDeadline)}</div>
                      <div className="text-ink-400">{fmtRelative(primaryDeadline)}</div>
                    </>
                  )}
                </div>
                <ScoreChip score={s.score} />
                <ChevronRight className="w-4 h-4 text-ink-500" />
              </Link>
            );
          })}
          {filtered.length === 0 && (
            <div className="py-6 text-center text-sm text-ink-400">
              No schools match this filter. Try "All" or add a new college.
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

// ---- Add college inline form -------------------------------------------------
function AddCollegeForm({ onSubmit, onCancel }: { onSubmit: (input: any) => void; onCancel: () => void }) {
  const [form, setForm] = useState({
    name: '',
    shortName: '',
    city: '',
    country: 'USA',
    tier: 'Reach' as CollegeTier,
    platform: 'Common App' as ApplicationPlatform,
    priorityPlan: 'RD' as DecisionPlan,
    deadlineIso: '',
    logoEmoji: '🎓',
  });
  const canSubmit = form.name.trim().length > 0;

  return (
    <Card title="Add a college" subtitle="Minimal info now — edit everything on the college page after.">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <L label="Full name">
          <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Massachusetts Institute of Technology" />
        </L>
        <L label="Short name">
          <input className="input" value={form.shortName} onChange={e => setForm({ ...form, shortName: e.target.value })} placeholder="MIT" />
        </L>
        <L label="Emoji">
          <input className="input font-mono" maxLength={2} value={form.logoEmoji} onChange={e => setForm({ ...form, logoEmoji: e.target.value })} />
        </L>
        <L label="City">
          <input className="input" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="Cambridge, MA" />
        </L>
        <L label="Country">
          <input className="input" value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} />
        </L>
        <L label="Tier">
          <select className="input" value={form.tier} onChange={e => setForm({ ...form, tier: e.target.value as CollegeTier })}>
            {TIER_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </L>
        <L label="Application platform">
          <select className="input" value={form.platform} onChange={e => setForm({ ...form, platform: e.target.value as ApplicationPlatform })}>
            {PLATFORM_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </L>
        <L label="Priority plan">
          <select className="input" value={form.priorityPlan} onChange={e => setForm({ ...form, priorityPlan: e.target.value as DecisionPlan })}>
            {PLAN_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </L>
        <L label="Primary deadline">
          <input className="input font-mono" type="date" value={form.deadlineIso} onChange={e => setForm({ ...form, deadlineIso: e.target.value })} />
        </L>
      </div>
      <div className="flex items-center gap-2 mt-4 justify-end">
        <button onClick={onCancel} className="btn-ghost"><X className="w-4 h-4" /> Cancel</button>
        <button disabled={!canSubmit} onClick={() => onSubmit(form)} className="btn-primary">
          <Plus className="w-4 h-4" /> Create & open
        </button>
      </div>
    </Card>
  );
}
function L({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="label">{label}</span>{children}</label>;
}
