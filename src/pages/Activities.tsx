import { useMemo, useState } from 'react';
import { Plus, Trash2, ExternalLink, ChevronDown, ChevronUp, Edit3 } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import { Badge, ScoreChip } from '../components/Badge';
import ScoreBar from '../components/ScoreBar';
import CharCounter from '../components/CharCounter';
import { useStore } from '../store/useStore';
import { rankActivities } from '../lib/scoring';
import { uid } from '../lib/format';
import type { Activity, ActivityScore } from '../types';
import { COMMON_APP_ACTIVITY_TYPES, ALL_THEMES } from '../data/taxonomy';

export default function Activities() {
  const { activities, career, addActivity, updateActivity, deleteActivity } = useStore();
  const scores = useMemo(() => rankActivities(activities, career), [activities, career]);
  const [expanded, setExpanded] = useState<string | null>(activities[0]?.id ?? null);

  const handleAdd = () => {
    const a: Activity = {
      id: uid('ec'),
      title: 'New Activity',
      organization: '',
      position: '',
      type: 'Other Club/Activity',
      description: '',
      hoursPerWeek: 2,
      weeksPerYear: 30,
      gradeLevels: [11],
      participatedInSchool: false,
      participatedOutsideSchool: true,
      continueInCollege: false,
      impactMetric: '',
      leadershipLevel: 'Member',
      originality: 3,
      selectivity: 3,
      durationYears: 1,
      themes: [],
      evidenceLinks: [],
      linkedAwardIds: [],
      externalValidation: false,
      majorRelevance: 3,
      narrativeFit: 3,
      notes: '',
    };
    addActivity(a);
    setExpanded(a.id);
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Engine 3 · Activities"
        title="Activities — infinitely addable, AI-ranked per school"
        subtitle={`${activities.length} logged. The top N are auto-picked per school (MIT: 4, Common App: 10, UC: 20). Rank is computed by the EC engine.`}
        right={
          <button onClick={handleAdd} className="btn-primary">
            <Plus className="w-4 h-4" /> Add activity
          </button>
        }
      />

      <div className="space-y-3">
        {scores.map((s, i) => {
          const a = activities.find(x => x.id === s.id)!;
          const isOpen = expanded === a.id;
          return (
            <ActivityRow
              key={a.id}
              rank={i + 1}
              activity={a}
              score={s}
              isOpen={isOpen}
              onToggle={() => setExpanded(isOpen ? null : a.id)}
              onUpdate={(patch) => updateActivity(a.id, patch)}
              onDelete={() => { if (confirm('Delete activity?')) deleteActivity(a.id); }}
            />
          );
        })}
      </div>
    </div>
  );
}

function ActivityRow({
  rank, activity: a, score: s, isOpen, onToggle, onUpdate, onDelete,
}: {
  rank: number;
  activity: Activity;
  score: ActivityScore;
  isOpen: boolean;
  onToggle: () => void;
  onUpdate: (patch: Partial<Activity>) => void;
  onDelete: () => void;
}) {
  return (
    <div className="card overflow-hidden">
      {/* Header row */}
      <button onClick={onToggle} className="w-full text-left px-5 py-4 flex items-center gap-4 hover:bg-ink-800/40 transition">
        <div className="text-xs font-mono text-ink-400 w-6 shrink-0">#{rank}</div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-ink-100 truncate">{a.title}</span>
            <Badge>{a.type}</Badge>
            <Badge tone={s.classification === 'Core' ? 'success' : s.classification === 'Supporting' ? 'warn' : 'danger'}>
              {s.classification}
            </Badge>
          </div>
          <div className="text-xs text-ink-400 mt-0.5 truncate">{a.description || <span className="italic">No description</span>}</div>
        </div>
        <ScoreChip score={s.score} />
        {isOpen ? <ChevronUp className="w-4 h-4 text-ink-400" /> : <ChevronDown className="w-4 h-4 text-ink-400" />}
      </button>

      {isOpen && (
        <div className="border-t border-ink-800 p-5 space-y-6">
          {/* Scoring breakdown */}
          <div>
            <div className="section-title mb-3">Score breakdown</div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(s.breakdown).map(([k, v]) => (
                <div key={k}>
                  <ScoreBar value={v as number} label={k} rightLabel={(v as number).toFixed(0)} />
                </div>
              ))}
            </div>
          </div>

          {/* Core text fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block">
              <span className="label flex items-center justify-between">
                Title (Position, Organization) <CharCounter value={a.title} limit={50} />
              </span>
              <input className="input" value={a.title} onChange={e => onUpdate({ title: e.target.value })} />
              <span className="text-[11px] text-ink-400 mt-1 block">Common App limits this field to 50 chars.</span>
            </label>
            <SelectField label="Type" value={a.type}
              onChange={v => onUpdate({ type: v as Activity['type'] })}
              options={COMMON_APP_ACTIVITY_TYPES.map(t => ({ value: t, label: t }))}
            />
            <label className="block md:col-span-2">
              <span className="label flex items-center justify-between">
                Description <CharCounter value={a.description} limit={150} />
              </span>
              <textarea className="input min-h-[3rem]" rows={3} value={a.description} onChange={e => onUpdate({ description: e.target.value })} />
              <span className="text-[11px] text-ink-400 mt-1 block">Common App limits description to 150 chars. MIT allows longer (250).</span>
            </label>
            <Field label="Organization" value={a.organization} onChange={v => onUpdate({ organization: v })} />
            <Field label="Position / role" value={a.position} onChange={v => onUpdate({ position: v })} />
            <Field label="Impact metric" value={a.impactMetric} onChange={v => onUpdate({ impactMetric: v })} placeholder='"~20,000 beneficiaries" / "Sharpe 1.8"' />
            <SelectField label="Leadership level" value={a.leadershipLevel}
              onChange={v => onUpdate({ leadershipLevel: v as Activity['leadershipLevel'] })}
              options={['Founder','Elected Leader','Officer','Lead','Member','Volunteer'].map(v => ({ value: v, label: v }))}
            />
            <NumField label="Hrs / week" value={a.hoursPerWeek} onChange={v => onUpdate({ hoursPerWeek: v })} />
            <NumField label="Weeks / year" value={a.weeksPerYear} onChange={v => onUpdate({ weeksPerYear: v })} />
            <NumField label="Duration (years)" step={0.5} value={a.durationYears} onChange={v => onUpdate({ durationYears: v })} />
          </div>

          {/* 1-5 sliders */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Rating label="Major relevance" value={a.majorRelevance} onChange={v => onUpdate({ majorRelevance: v as Activity['majorRelevance'] })} />
            <Rating label="Originality"     value={a.originality}    onChange={v => onUpdate({ originality: v as Activity['originality'] })} />
            <Rating label="Selectivity"     value={a.selectivity}    onChange={v => onUpdate({ selectivity: v as Activity['selectivity'] })} />
            <Rating label="Narrative fit"   value={a.narrativeFit}   onChange={v => onUpdate({ narrativeFit: v as Activity['narrativeFit'] })} />
          </div>

          {/* Themes + flags */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="label">Themes</div>
              <div className="flex flex-wrap gap-1.5">
                {ALL_THEMES.map(t => {
                  const on = a.themes.includes(t);
                  return (
                    <button
                      key={t}
                      className={`chip ${on ? 'border-north-500/50 bg-north-500/10 text-north-200' : 'border-ink-700 bg-ink-900 text-ink-300 hover:border-ink-600'}`}
                      onClick={() => onUpdate({ themes: on ? a.themes.filter(x => x !== t) : [...a.themes, t] })}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-3">
              <Toggle label="External validation (press / juried / institutional)" value={a.externalValidation} onChange={v => onUpdate({ externalValidation: v })} />
              <Toggle label="Continue in college" value={a.continueInCollege} onChange={v => onUpdate({ continueInCollege: v })} />
              <Toggle label="In school" value={a.participatedInSchool} onChange={v => onUpdate({ participatedInSchool: v })} />
              <Toggle label="Outside school" value={a.participatedOutsideSchool} onChange={v => onUpdate({ participatedOutsideSchool: v })} />
            </div>
          </div>

          {/* Evidence + notes */}
          <div>
            <div className="label">Evidence links</div>
            <div className="space-y-1">
              {a.evidenceLinks.map((link, idx) => (
                <div key={idx} className="flex gap-2">
                  <input className="input font-mono text-xs" value={link}
                    onChange={e => {
                      const next = [...a.evidenceLinks];
                      next[idx] = e.target.value;
                      onUpdate({ evidenceLinks: next });
                    }}
                  />
                  <a href={link} target="_blank" rel="noreferrer" className="btn-ghost"><ExternalLink className="w-4 h-4" /></a>
                  <button className="btn-ghost" onClick={() => onUpdate({ evidenceLinks: a.evidenceLinks.filter((_, i) => i !== idx) })}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button className="btn-ghost text-xs" onClick={() => onUpdate({ evidenceLinks: [...a.evidenceLinks, ''] })}>
                <Plus className="w-3 h-3" /> Add link
              </button>
            </div>
          </div>

          <label className="block">
            <span className="label">Strategy notes</span>
            <textarea className="input min-h-[3rem]" rows={2} value={a.notes} onChange={e => onUpdate({ notes: e.target.value })} />
          </label>

          {/* Suggestions */}
          {s.suggestions.length > 0 && (
            <div className="rounded-lg border border-amber-900/40 bg-amber-900/10 p-3">
              <div className="text-xs font-semibold text-amber-200 mb-2 flex items-center gap-1.5"><Edit3 className="w-3 h-3" /> Upgrade suggestions</div>
              <ul className="text-xs text-amber-100/90 space-y-1 list-disc list-inside">
                {s.suggestions.map((sug, i) => <li key={i}>{sug}</li>)}
              </ul>
            </div>
          )}

          <div className="flex justify-end">
            <button onClick={onDelete} className="btn-danger"><Trash2 className="w-4 h-4" /> Delete</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input" value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
    </label>
  );
}
function NumField({ label, value, onChange, step = 1 }: { label: string; value: number; onChange: (v: number) => void; step?: number }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input font-mono" type="number" step={step} value={value} onChange={e => onChange(Number(e.target.value))} />
    </label>
  );
}
function SelectField({ label, value, onChange, options }:
  { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select className="input" value={value} onChange={e => onChange(e.target.value)}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}
function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer">
      <button
        type="button"
        aria-pressed={value}
        onClick={() => onChange(!value)}
        className={`w-9 h-5 rounded-full transition ${value ? 'bg-north-500' : 'bg-ink-700'}`}
      >
        <span className={`block w-4 h-4 bg-white rounded-full transition-transform ml-0.5 mt-0.5 ${value ? 'translate-x-4' : ''}`} />
      </button>
      <span className="text-sm text-ink-200">{label}</span>
    </label>
  );
}
function Rating({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="label">{label}</div>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map(n => (
          <button
            key={n}
            onClick={() => onChange(n)}
            className={`w-7 h-7 rounded-md text-xs font-mono border
              ${value >= n ? 'bg-north-500/20 border-north-500/40 text-north-100' : 'bg-ink-900 border-ink-700 text-ink-400 hover:border-ink-500'}`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
