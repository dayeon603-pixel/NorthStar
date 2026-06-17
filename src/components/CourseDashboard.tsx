import { useMemo } from 'react';
import { Plus, Trash2, Sparkles } from 'lucide-react';
import type { Course, CourseLevel, CourseStatus } from '../types';
import { COURSE_LEVELS } from '../data/taxonomy';
import { useStore } from '../store/useStore';
import { uid } from '../lib/format';

const YEARS: Course['year'][] = [9, 10, 11, 12];
const YEAR_LABELS: Record<Course['year'], string> = {
  9:  'Freshman · 9th',
  10: 'Sophomore · 10th',
  11: 'Junior · 11th',
  12: 'Senior · 12th',
};
const LEVEL_TONE: Record<CourseLevel, string> = {
  'Regular':         'border-ink-700 bg-ink-800/50 text-ink-200',
  'Honors':          'border-sky-700/50 bg-sky-900/20 text-sky-200',
  'AP':              'border-north-600/60 bg-north-500/15 text-north-100',
  'IB HL':           'border-purple-700/50 bg-purple-900/20 text-purple-200',
  'IB SL':           'border-purple-700/30 bg-purple-900/10 text-purple-200',
  'Dual Enrollment': 'border-emerald-700/50 bg-emerald-900/20 text-emerald-200',
  'Self-Study':      'border-amber-700/40 bg-amber-900/15 text-amber-200',
};

export default function CourseDashboard() {
  const { academic, addCourse, updateCourse, deleteCourse } = useStore();
  const { courses } = academic;

  const byYear = useMemo(() => {
    const out: Record<Course['year'], Course[]> = { 9: [], 10: [], 11: [], 12: [] };
    for (const c of courses) out[c.year].push(c);
    for (const y of YEARS) {
      out[y].sort((a, b) => {
        const termOrder: Record<Course['term'], number> = { 'Full Year': 0, 'Fall': 1, 'Spring': 2, 'Summer': 3 };
        return termOrder[a.term] - termOrder[b.term] || a.name.localeCompare(b.name);
      });
    }
    return out;
  }, [courses]);

  // Stats
  const apCourses = courses.filter(c => c.level === 'AP');
  const honorsCourses = courses.filter(c => c.level === 'Honors');
  const apCompleted = apCourses.filter(c => c.status === 'Completed').length;
  const apPlanned = apCourses.length;
  const avgApScore = (() => {
    const scored = apCourses.filter(c => typeof c.apScore === 'number');
    if (!scored.length) return null;
    return scored.reduce((s, c) => s + (c.apScore ?? 0), 0) / scored.length;
  })();

  const addAt = (year: Course['year']) => {
    addCourse({
      id: uid('c'),
      year,
      term: 'Full Year',
      name: 'New course',
      level: 'Regular',
      grade: '',
      status: year < (academic as any).currentGrade ? 'Completed' : year === 11 ? 'In Progress' : 'Planned',
    });
  };

  return (
    <div className="space-y-5">
      {/* Stats strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Courses total" value={courses.length.toString()} />
        <Stat label="APs (completed / listed)" value={`${apCompleted} / ${apPlanned}`} />
        <Stat label="Honors / Dual Enroll / Self" value={`${honorsCourses.length} / ${courses.filter(c => c.level === 'Dual Enrollment').length} / ${courses.filter(c => c.level === 'Self-Study').length}`} />
        <Stat label="Avg AP score" value={avgApScore ? avgApScore.toFixed(2) : '—'} accent={avgApScore !== null && avgApScore >= 4.5} />
      </div>

      {/* 4-year grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {YEARS.map(year => {
          const list = byYear[year];
          const yearApAvg = (() => {
            const scored = list.filter(c => c.level === 'AP' && typeof c.apScore === 'number');
            if (!scored.length) return null;
            return scored.reduce((s, c) => s + (c.apScore ?? 0), 0) / scored.length;
          })();
          return (
            <div key={year} className="rounded-2xl border border-ink-800 bg-ink-900/40 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-ink-100">{YEAR_LABELS[year]}</div>
                  <div className="text-[11px] text-ink-400">
                    {list.length} course{list.length !== 1 ? 's' : ''}
                    {yearApAvg !== null && <> · AP avg <span className="font-mono">{yearApAvg.toFixed(1)}</span></>}
                  </div>
                </div>
                <button onClick={() => addAt(year)} className="btn-ghost !py-1 !px-2 text-xs">
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>

              <div className="space-y-2">
                {list.length === 0 && (
                  <div className="text-xs text-ink-400 italic py-4 text-center border border-dashed border-ink-800 rounded-lg">
                    No courses yet
                  </div>
                )}
                {list.map(c => (
                  <CourseRow key={c.id} course={c} onChange={(p) => updateCourse(c.id, p)} onDelete={() => deleteCourse(c.id)} />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-start gap-2 text-xs text-ink-400">
        <Sparkles className="w-3.5 h-3.5 text-north-400 mt-0.5" />
        <span>AP score field appears when a course's level is set to <span className="text-north-300">AP</span>. Use <span className="font-mono">—</span> for grades not yet earned.</span>
      </div>
    </div>
  );
}

function CourseRow({ course, onChange, onDelete }: { course: Course; onChange: (p: Partial<Course>) => void; onDelete: () => void }) {
  return (
    <div className="rounded-lg border border-ink-800 bg-ink-950/40 p-2.5 space-y-1.5">
      <div className="flex items-center gap-2">
        <input
          className="input !py-1 !px-2 text-sm flex-1 min-w-0"
          placeholder="Course name"
          value={course.name}
          onChange={e => onChange({ name: e.target.value })}
        />
        <button onClick={() => { if (confirm(`Delete "${course.name}"?`)) onDelete(); }} className="text-ink-400 hover:text-red-300 shrink-0">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <select
          className={`chip !py-0.5 !px-1.5 appearance-none cursor-pointer border ${LEVEL_TONE[course.level]}`}
          value={course.level}
          onChange={e => {
            const level = e.target.value as CourseLevel;
            const patch: Partial<Course> = { level };
            if (level !== 'AP') patch.apScore = undefined;
            onChange(patch);
          }}
        >
          {COURSE_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
        </select>

        <select
          className={`chip !py-0.5 !px-1.5 appearance-none cursor-pointer border ${course.status === 'Completed' ? 'border-emerald-700/50 bg-emerald-900/20 text-emerald-200' : course.status === 'In Progress' ? 'border-amber-700/50 bg-amber-900/20 text-amber-200' : 'border-ink-700 bg-ink-800/50 text-ink-300'}`}
          value={course.status}
          onChange={e => onChange({ status: e.target.value as CourseStatus })}
        >
          <option value="Planned">Planned</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        <select
          className="chip !py-0.5 !px-1.5 appearance-none cursor-pointer border border-ink-700 bg-ink-800/50 text-ink-300"
          value={course.term}
          onChange={e => onChange({ term: e.target.value as Course['term'] })}
        >
          <option value="Full Year">Full Year</option>
          <option value="Fall">Fall</option>
          <option value="Spring">Spring</option>
          <option value="Summer">Summer</option>
        </select>

        <label className="flex items-center gap-1 text-[11px] text-ink-400">
          <span>Grade</span>
          <input
            className="input !py-0.5 !px-1.5 w-14 text-center font-mono text-xs"
            placeholder="A"
            value={course.grade}
            onChange={e => onChange({ grade: e.target.value })}
          />
        </label>

        {course.level === 'AP' && (
          <label className="flex items-center gap-1 text-[11px] text-north-300">
            <span>AP</span>
            <input
              className="input !py-0.5 !px-1.5 w-12 text-center font-mono text-xs"
              placeholder="5"
              type="number"
              min={1}
              max={5}
              value={course.apScore ?? ''}
              onChange={e => {
                const v = e.target.value === '' ? undefined : Math.max(1, Math.min(5, Number(e.target.value)));
                onChange({ apScore: v as Course['apScore'] });
              }}
            />
          </label>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-lg border border-ink-800 bg-ink-900/40 p-3">
      <div className="text-[10px] uppercase tracking-wider text-ink-400">{label}</div>
      <div className={`text-lg font-semibold font-mono mt-0.5 ${accent ? 'text-north-200' : 'text-ink-100'}`}>{value}</div>
    </div>
  );
}
