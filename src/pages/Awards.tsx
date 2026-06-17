import { useMemo, useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Card from '../components/Card';
import { Badge, ScoreChip } from '../components/Badge';
import ScoreBar from '../components/ScoreBar';
import { useStore } from '../store/useStore';
import { rankAwards } from '../lib/scoring';
import { uid } from '../lib/format';
import type { Award } from '../types';
import { ALL_THEMES } from '../data/taxonomy';

export default function Awards() {
  const { awards, career, addAward, updateAward, deleteAward } = useStore();
  const scores = useMemo(() => rankAwards(awards, career), [awards, career]);
  const [openId, setOpenId] = useState<string | null>(null);

  const scholastic = scores.filter(s => awards.find(a => a.id === s.id)?.category === 'Scholastic');
  const nonScholastic = scores.filter(s => awards.find(a => a.id === s.id)?.category === 'Non-Scholastic');

  const handleAdd = (category: Award['category']) => {
    const a: Award = {
      id: uid('aw'),
      title: 'New Award',
      issuingOrg: '',
      category,
      level: 'Regional',
      year: new Date().getFullYear(),
      grade: 11,
      selectivity: 3,
      prestige: 3,
      rarity: 3,
      relevanceToMajor: 3,
      externalRecognition: 3,
      themes: [],
      linkedActivityIds: [],
      evidenceLinks: [],
      status: 'Target',
      notes: '',
    };
    addAward(a);
    setOpenId(a.id);
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Engine 3 · Awards"
        title="Awards — infinitely addable, AI-ranked per school"
        subtitle="Log every award. The AI / scoring engine picks the top subset per school's format (MIT: 5+5 distinction split, Common App: top 5 honors, etc.)."
      />

      <Card
        title={`Scholastic distinctions · ${scholastic.length}`}
        subtitle="Academic awards, competitions, publications"
        actions={
          <button onClick={() => handleAdd('Scholastic')} className="btn-primary">
            <Plus className="w-4 h-4" /> Add
          </button>
        }
      >
        <AwardTable items={scholastic} awards={awards} openId={openId} setOpenId={setOpenId} onUpdate={updateAward} onDelete={deleteAward} />
      </Card>

      <Card
        title={`Non-Scholastic distinctions · ${nonScholastic.length}`}
        subtitle="Civic, leadership, creative, athletic"
        actions={
          <button onClick={() => handleAdd('Non-Scholastic')} className="btn-primary">
            <Plus className="w-4 h-4" /> Add
          </button>
        }
      >
        <AwardTable items={nonScholastic} awards={awards} openId={openId} setOpenId={setOpenId} onUpdate={updateAward} onDelete={deleteAward} />
      </Card>
    </div>
  );
}

function AwardTable({
  items, awards, openId, setOpenId, onUpdate, onDelete,
}: {
  items: ReturnType<typeof rankAwards>;
  awards: Award[];
  openId: string | null;
  setOpenId: (id: string | null) => void;
  onUpdate: (id: string, patch: Partial<Award>) => void;
  onDelete: (id: string) => void;
}) {
  if (items.length === 0) return <div className="text-sm text-ink-400">No awards here yet.</div>;
  return (
    <div className="space-y-2">
      {items.map((s, i) => {
        const a = awards.find(x => x.id === s.id)!;
        const isOpen = openId === a.id;
        return (
          <div key={a.id} className="rounded-xl border border-ink-800 overflow-hidden">
            <button onClick={() => setOpenId(isOpen ? null : a.id)} className="w-full text-left px-4 py-3 flex items-center gap-4 hover:bg-ink-800/40">
              <span className="text-xs font-mono text-ink-400 w-6">#{i + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-ink-100 truncate">{a.title}</span>
                  <Badge>{a.level}</Badge>
                  <Badge tone={a.status === 'Earned' ? 'success' : a.status === 'Target' ? 'warn' : 'accent'}>{a.status}</Badge>
                </div>
                <div className="text-xs text-ink-400 truncate">{a.issuingOrg} · {a.year}</div>
              </div>
              <ScoreChip score={s.score} />
              {isOpen ? <ChevronUp className="w-4 h-4 text-ink-400" /> : <ChevronDown className="w-4 h-4 text-ink-400" />}
            </button>

            {isOpen && (
              <div className="border-t border-ink-800 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <TextField label="Title" value={a.title} onChange={v => onUpdate(a.id, { title: v })} />
                  <TextField label="Issuing organization" value={a.issuingOrg} onChange={v => onUpdate(a.id, { issuingOrg: v })} />
                  <SelectField label="Level" value={a.level}
                    onChange={v => onUpdate(a.id, { level: v as Award['level'] })}
                    options={['School','Regional','State/Provincial','National','International']} />
                  <SelectField label="Status" value={a.status}
                    onChange={v => onUpdate(a.id, { status: v as Award['status'] })}
                    options={['Earned','Pending','Submitted','Target']} />
                  <NumField label="Year" value={a.year} onChange={v => onUpdate(a.id, { year: v })} />
                  <NumField label="Grade" value={a.grade} onChange={v => onUpdate(a.id, { grade: v })} />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <Rating label="Prestige" value={a.prestige} onChange={v => onUpdate(a.id, { prestige: v as Award['prestige'] })} />
                  <Rating label="Selectivity" value={a.selectivity} onChange={v => onUpdate(a.id, { selectivity: v as Award['selectivity'] })} />
                  <Rating label="Rarity" value={a.rarity} onChange={v => onUpdate(a.id, { rarity: v as Award['rarity'] })} />
                  <Rating label="Relevance" value={a.relevanceToMajor} onChange={v => onUpdate(a.id, { relevanceToMajor: v as Award['relevanceToMajor'] })} />
                  <Rating label="Ext. recog." value={a.externalRecognition} onChange={v => onUpdate(a.id, { externalRecognition: v as Award['externalRecognition'] })} />
                </div>

                <div>
                  <div className="section-title mb-2">Score breakdown</div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {Object.entries(s.breakdown).map(([k, v]) => (
                      <ScoreBar key={k} value={v as number} label={k} rightLabel={(v as number).toFixed(0)} />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="label">Themes</div>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_THEMES.map(t => {
                      const on = a.themes.includes(t);
                      return (
                        <button key={t}
                          className={`chip ${on ? 'border-north-500/50 bg-north-500/10 text-north-200' : 'border-ink-700 bg-ink-900 text-ink-300 hover:border-ink-600'}`}
                          onClick={() => onUpdate(a.id, { themes: on ? a.themes.filter(x => x !== t) : [...a.themes, t] })}
                        >{t}</button>
                      );
                    })}
                  </div>
                </div>

                <label className="block">
                  <span className="label">Strategy notes</span>
                  <textarea className="input min-h-[3rem]" rows={2} value={a.notes} onChange={e => onUpdate(a.id, { notes: e.target.value })} />
                </label>

                <div className="flex justify-end">
                  <button className="btn-danger" onClick={() => { if (confirm('Delete award?')) onDelete(a.id); }}>
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function TextField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input" value={value} onChange={e => onChange(e.target.value)} />
    </label>
  );
}
function NumField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input font-mono" type="number" value={value} onChange={e => onChange(Number(e.target.value))} />
    </label>
  );
}
function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select className="input" value={value} onChange={e => onChange(e.target.value)}>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}
function Rating({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="label">{label}</div>
      <div className="flex items-center gap-1">
        {[1,2,3,4,5].map(n => (
          <button key={n} onClick={() => onChange(n)}
            className={`w-7 h-7 rounded-md text-xs font-mono border
              ${value >= n ? 'bg-north-500/20 border-north-500/40 text-north-100' : 'bg-ink-900 border-ink-700 text-ink-400 hover:border-ink-500'}`}>
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
