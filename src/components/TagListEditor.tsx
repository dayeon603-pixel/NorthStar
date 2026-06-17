import { useState } from 'react';
import { Plus, X } from 'lucide-react';

interface Props {
  value: string[];
  onChange: (next: string[]) => void;
  suggestions?: string[];
  placeholder?: string;
  tone?: 'neutral' | 'accent';
  allowDuplicates?: boolean;
  max?: number;
}

export default function TagListEditor({
  value, onChange, suggestions, placeholder = 'Add…',
  tone = 'neutral', allowDuplicates = false, max,
}: Props) {
  const [input, setInput] = useState('');
  const toneClass = tone === 'accent'
    ? 'border-north-500/50 bg-north-500/10 text-north-200'
    : 'border-ink-700 bg-ink-800/60 text-ink-200';

  const add = (v: string) => {
    const s = v.trim();
    if (!s) return;
    if (!allowDuplicates && value.includes(s)) return;
    if (max && value.length >= max) return;
    onChange([...value, s]);
    setInput('');
  };
  const remove = (v: string) => onChange(value.filter(x => x !== v));

  const listId = `tag-suggestions-${Math.random().toString(36).slice(2, 7)}`;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {value.map(v => (
          <span key={v} className={`chip ${toneClass} gap-1.5`}>
            <span>{v}</span>
            <button onClick={() => remove(v)} className="text-ink-400 hover:text-red-300">
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          className="input flex-1"
          placeholder={placeholder}
          value={input}
          list={suggestions ? listId : undefined}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') { e.preventDefault(); add(input); }
            if (e.key === 'Backspace' && !input && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
        />
        {suggestions && (
          <datalist id={listId}>
            {suggestions.map(s => <option key={s} value={s} />)}
          </datalist>
        )}
        <button onClick={() => add(input)} disabled={!input.trim()} className="btn-ghost">
          <Plus className="w-4 h-4" />
        </button>
      </div>
      {max !== undefined && <div className="text-[11px] text-ink-400">{value.length}/{max}</div>}
    </div>
  );
}
