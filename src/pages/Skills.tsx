import SectionHeader from '../components/SectionHeader';
import Card from '../components/Card';
import { Badge } from '../components/Badge';
import { useStore } from '../store/useStore';
import type { Skill } from '../types';
import { Plus, Trash2 } from 'lucide-react';

const CATEGORIES: Skill['category'][] = ['Programming', 'ML/AI', 'Math', 'Quant', 'Writing', 'Language', 'Tools', 'Soft'];

export default function Skills() {
  const { skills, addSkill, updateSkill, deleteSkill } = useStore();

  const grouped = CATEGORIES.map(cat => ({
    cat,
    items: skills.filter(s => s.category === cat),
  })).filter(g => g.items.length > 0);

  const handleAdd = () => {
    const name = prompt('Skill name?');
    if (!name || skills.some(s => s.name === name)) return;
    addSkill({ name, category: 'Programming', level: 1, targetLevel: 3 });
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Skills"
        title="Skill roadmap & progression"
        subtitle="Current level × target level. Supports the narrative graph."
        right={<button onClick={handleAdd} className="btn-primary"><Plus className="w-4 h-4" /> Add</button>}
      />

      {grouped.map(({ cat, items }) => (
        <Card key={cat} title={cat}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {items.map(s => (
              <div key={s.name} className="rounded-lg border border-ink-800 bg-ink-900/40 p-3">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <div className="font-medium text-ink-100 truncate">{s.name}</div>
                    {s.evidence && <div className="text-[11px] text-ink-400 mt-0.5 truncate">{s.evidence}</div>}
                  </div>
                  <button onClick={() => { if (confirm('Delete skill?')) deleteSkill(s.name); }} className="text-ink-400 hover:text-red-300">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <div className="text-[10px] text-ink-400 uppercase tracking-wider w-12">Now</div>
                  <Dots value={s.level} onChange={v => updateSkill(s.name, { level: v as Skill['level'] })} color="north" />
                </div>
                {s.targetLevel && (
                  <div className="flex items-center gap-3 mt-2">
                    <div className="text-[10px] text-ink-400 uppercase tracking-wider w-12">Target</div>
                    <Dots value={s.targetLevel} onChange={v => updateSkill(s.name, { targetLevel: v as Skill['targetLevel'] })} color="ink" />
                  </div>
                )}
                {s.targetLevel && s.level < s.targetLevel && (
                  <div className="mt-2">
                    <Badge tone="warn">Gap {s.targetLevel - s.level}</Badge>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

function Dots({ value, onChange, color }: { value: number; onChange: (v: number) => void; color: 'north' | 'ink' }) {
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(n => (
        <button key={n} onClick={() => onChange(n)}
          className={`w-3 h-3 rounded-full border ${
            n <= value
              ? color === 'north' ? 'bg-north-500 border-north-500' : 'bg-ink-300 border-ink-300'
              : 'bg-transparent border-ink-700'
          }`} />
      ))}
    </div>
  );
}
