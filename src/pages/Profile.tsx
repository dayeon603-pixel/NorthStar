import { Download, RotateCcw, Upload } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Card from '../components/Card';
import TagListEditor from '../components/TagListEditor';
import CourseDashboard from '../components/CourseDashboard';
import { useStore } from '../store/useStore';
import { exportStateJSON, importStateJSON } from '../lib/storage';
import {
  COMMON_APP_MAJORS, CAREER_INTEREST_SUGGESTIONS, COMMON_APP_SUBJECT_STRENGTHS, ALL_THEMES,
} from '../data/taxonomy';
import type { AcademicProfile, ThemeTag } from '../types';

export default function Profile() {
  const { profile, academic, career, updateProfile, updateAcademic, updateCareer, resetToDefaults, loadFromJSON } = useStore();
  const state = useStore();

  const onExport = () => {
    const json = exportStateJSON(state);
    const blob = new Blob([json], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `northstar-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const onImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    f.text().then(t => {
      const s = importStateJSON(t);
      if (s) loadFromJSON(s);
      else alert('Invalid JSON.');
    });
    e.target.value = '';
  };

  const toggleTheme = (t: ThemeTag) => {
    const on = career.dominantThemes.includes(t);
    updateCareer({ dominantThemes: on ? career.dominantThemes.filter(x => x !== t) : [...career.dominantThemes, t] });
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Profile"
        title="Identity, academics, and career intent"
        subtitle="Everything on this page is stored locally. Export to back up."
        right={
          <div className="flex items-center gap-2">
            <label className="btn-ghost cursor-pointer">
              <Upload className="w-4 h-4" /> Import
              <input type="file" accept="application/json" className="hidden" onChange={onImport} />
            </label>
            <button onClick={onExport} className="btn-ghost"><Download className="w-4 h-4" /> Export</button>
            <button onClick={() => { if (confirm('Reset all Northstar data to defaults?')) resetToDefaults(); }} className="btn-danger">
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </div>
        }
      />

      <Card title="User" subtitle="Who you are on the application">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Full name" value={profile.fullName} onChange={v => updateProfile({ fullName: v })} />
          <Field label="Preferred name" value={profile.preferredName} onChange={v => updateProfile({ preferredName: v })} />
          <Field label="Email" value={profile.email} onChange={v => updateProfile({ email: v })} />
          <Field label="Country" value={profile.country} onChange={v => updateProfile({ country: v })} />
          <Field label="City" value={profile.city} onChange={v => updateProfile({ city: v })} />
          <Field label="Timezone" value={profile.timezone} onChange={v => updateProfile({ timezone: v })} />
          <NumField label="Current grade" value={profile.grade} onChange={v => updateProfile({ grade: v })} />
          <NumField label="Graduation year" value={profile.graduationYear} onChange={v => updateProfile({ graduationYear: v })} />
          <NumField label="Birth year" value={profile.birthYear} onChange={v => updateProfile({ birthYear: v })} />
          <NumField label="Hrs / week available" value={profile.timeAvailabilityHrsPerWeek} onChange={v => updateProfile({ timeAvailabilityHrsPerWeek: v })} />
        </div>
        <div className="mt-4">
          <div className="label">Constraints</div>
          <TagListEditor
            value={profile.constraints}
            onChange={(v) => updateProfile({ constraints: v })}
            placeholder='e.g. "International applicant"'
          />
        </div>
      </Card>

      {/* --- 4-year academic dashboard --- */}
      <Card
        title="4-year course dashboard"
        subtitle="Type each course, choose level (Regular / Honors / AP / IB / Dual Enrollment / Self-Study), enter your grade. AP score appears when level = AP."
      >
        <CourseDashboard />
      </Card>

      <Card title="Test scores & rigor">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <NumField step={0.01} label="GPA unweighted (0–4)" value={academic.gpaUnweighted} onChange={v => updateAcademic({ gpaUnweighted: v })} />
          <NumField step={0.01} label="GPA weighted (0–5)" value={academic.gpaWeighted} onChange={v => updateAcademic({ gpaWeighted: v })} />
          <SelectField
            label="Rigor"
            value={academic.rigor}
            onChange={v => updateAcademic({ rigor: v as AcademicProfile['rigor'] })}
            options={['Most Rigorous','Very Rigorous','Rigorous','Moderate']}
          />
          <SelectField
            label="School type"
            value={academic.schoolType}
            onChange={v => updateAcademic({ schoolType: v as AcademicProfile['schoolType'] })}
            options={['Korean HS','International HS','US Private','US Public','Other']}
          />
          <NumField label="SAT total" value={academic.satTotal ?? 0} onChange={v => updateAcademic({ satTotal: v || undefined })} />
          <NumField label="SAT math" value={academic.satMath ?? 0} onChange={v => updateAcademic({ satMath: v || undefined })} />
          <NumField label="SAT EBRW" value={academic.satEBRW ?? 0} onChange={v => updateAcademic({ satEBRW: v || undefined })} />
          <NumField label="ACT composite" value={academic.actComposite ?? 0} onChange={v => updateAcademic({ actComposite: v || undefined })} />
          <NumField label="TOEFL iBT" value={academic.toeflIbt ?? 0} onChange={v => updateAcademic({ toeflIbt: v || undefined })} />
          <NumField step={0.5} label="IELTS band" value={academic.ieltsBand ?? 0} onChange={v => updateAcademic({ ieltsBand: v || undefined })} />
        </div>

        <div className="mt-6">
          <div className="label">Subject strengths</div>
          <TagListEditor
            value={academic.subjectStrengths}
            onChange={(v) => updateAcademic({ subjectStrengths: v })}
            suggestions={COMMON_APP_SUBJECT_STRENGTHS}
            placeholder="Add subject…"
            tone="accent"
          />
        </div>
      </Card>

      <Card title="Career intent" subtitle="Major + throughline — drives college fit, opportunity matching, and narrative graph.">
        <div className="space-y-5">
          <Field label="Thematic focus (throughline)" value={career.thematicFocus} onChange={v => updateCareer({ thematicFocus: v })} placeholder='e.g. "Accessibility-first AI, from cortex to civic policy."' />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ComboField
              label="Primary major"
              value={career.primaryMajor}
              onChange={v => updateCareer({ primaryMajor: v })}
              suggestions={COMMON_APP_MAJORS}
              placeholder="Search or enter a major…"
            />
            <div>
              <div className="label">Secondary majors (up to 3)</div>
              <TagListEditor
                value={career.secondaryMajors}
                onChange={(v) => updateCareer({ secondaryMajors: v })}
                suggestions={COMMON_APP_MAJORS}
                placeholder="Add a major…"
                max={3}
              />
            </div>
          </div>

          <div>
            <div className="label">Career interests</div>
            <TagListEditor
              value={career.careerInterests}
              onChange={(v) => updateCareer({ careerInterests: v })}
              suggestions={CAREER_INTEREST_SUGGESTIONS}
              placeholder="Add a career direction…"
            />
          </div>

          <div>
            <div className="label">Dominant themes <span className="text-ink-400 normal-case tracking-normal font-normal">— click to toggle. These feed the narrative graph.</span></div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_THEMES.map(t => {
                const on = career.dominantThemes.includes(t);
                return (
                  <button
                    key={t}
                    onClick={() => toggleTheme(t)}
                    className={`chip ${on ? 'border-north-500/50 bg-north-500/10 text-north-200' : 'border-ink-700 bg-ink-900 text-ink-300 hover:border-ink-600'}`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Card>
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
      <input className="input font-mono" type="number" step={step} value={value || ''} onChange={e => onChange(Number(e.target.value))} />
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
function ComboField({ label, value, onChange, suggestions, placeholder }:
  { label: string; value: string; onChange: (v: string) => void; suggestions: string[]; placeholder?: string }) {
  const listId = `combo-${label.replace(/\s+/g, '-')}`;
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input
        className="input"
        list={listId}
        value={value}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
      />
      <datalist id={listId}>
        {suggestions.map(s => <option key={s} value={s} />)}
      </datalist>
    </label>
  );
}
