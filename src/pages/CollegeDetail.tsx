import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Bot, CheckCircle2, Clock, FileText, Info, MessageSquare, RefreshCcw, Send, Sparkles, Trash2, Trophy, User } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Card from '../components/Card';
import { Badge, ScoreChip } from '../components/Badge';
import ScoreBar from '../components/ScoreBar';
import CharCounter from '../components/CharCounter';
import { useStore } from '../store/useStore';
import { useAdvisor } from '../store/advisorStore';
import { rankActivities, rankAwards, rankColleges } from '../lib/scoring';
import { buildAdmissionsOfficerSystem, streamChat } from '../lib/advisor';
import type { ChatMessage } from '../lib/advisor';
import { fmtDate, fmtRelative } from '../lib/format';
import type { Activity, Award, College } from '../types';

type Tab = 'overview' | 'format' | 'activities' | 'awards' | 'essays' | 'feedback' | 'strategy';

export default function CollegeDetail() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const { colleges, activities, awards, career, academic, updateCollege, deleteCollege } = useStore();
  const c = colleges.find(x => x.id === id);
  const [tab, setTab] = useState<Tab>('overview');

  if (!c) {
    return (
      <div className="space-y-4">
        <Link to="/colleges" className="btn-ghost w-fit"><ArrowLeft className="w-4 h-4" /> Back</Link>
        <Card>College not found.</Card>
      </div>
    );
  }

  const score = useMemo(() => rankColleges([c], academic)[0], [c, academic]);
  const actScores = useMemo(() => rankActivities(activities, career), [activities, career]);
  const awScores = useMemo(() => rankAwards(awards, career), [awards, career]);

  return (
    <div className="space-y-8">
      <Link to="/colleges" className="text-sm text-ink-300 hover:text-ink-100 inline-flex items-center gap-1.5">
        <ArrowLeft className="w-3.5 h-3.5" /> All colleges
      </Link>

      <SectionHeader
        eyebrow={`${c.applicationFormat.platform} · ${c.tier}`}
        title={<span className="flex items-center gap-3"><span className="text-3xl">{c.logoEmoji}</span>{c.name}</span>}
        subtitle={`${c.city} · ${c.country} · ${c.majorFitKeywords.slice(0, 3).join(' · ')}`}
        right={
          <div className="flex items-center gap-2">
            <ScoreChip score={score.score} />
            <button
              onClick={() => { if (confirm(`Remove ${c.shortName} from your college list?`)) { deleteCollege(c.id); nav('/colleges'); } }}
              className="btn-ghost"
              title="Delete this college from your list"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {/* Tab bar */}
      <div className="flex items-center gap-1 border-b border-ink-800 overflow-x-auto -mx-2 px-2">
        {([
          ['overview',   'Overview'],
          ['format',     'Application Format'],
          ['activities', `Activities → ${c.applicationFormat.activitySpec.maxSlots} slots`],
          ['awards',     `Awards → ${c.applicationFormat.awardSpec.maxSlots} slots`],
          ['essays',     `Essays (${c.applicationFormat.essays.length})`],
          ['feedback',   '🪞 Admissions Feedback'],
          ['strategy',   'Strategy & Gaps'],
        ] as const).map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`px-3 py-2 text-sm rounded-t-lg border-b-2 transition whitespace-nowrap
              ${tab === k ? 'border-north-500 text-north-200' : 'border-transparent text-ink-300 hover:text-ink-100'}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && <OverviewTab c={c} score={score} onFitChange={(patch) => updateCollege(c.id, patch)} />}
      {tab === 'format' && <FormatTab c={c} />}
      {tab === 'activities' && <ActivitiesMappingTab c={c} activities={activities} actScores={actScores} />}
      {tab === 'awards' && <AwardsMappingTab c={c} awards={awards} awScores={awScores} />}
      {tab === 'essays' && <EssaysTab c={c} />}
      {tab === 'feedback' && <AdmissionsFeedbackTab c={c} />}
      {tab === 'strategy' && <StrategyTab c={c} score={score} />}
    </div>
  );
}

// ----------------------------------------------------------------------------
// Admissions Officer chat — per college
// ----------------------------------------------------------------------------
function AdmissionsFeedbackTab({ c }: { c: College }) {
  const state = useStore();
  const { config, collegeChats, pushCollegeMessage, appendToLastCollege, clearCollegeChat } = useAdvisor();
  const history = collegeChats[c.id] ?? [];
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [history.length]);

  const send = async (override?: string) => {
    const msg = (override ?? input).trim();
    if (!msg || busy) return;
    if (!config.apiKey) { setErr('Set an API key on the Advisor page first.'); return; }

    setErr(null);
    setInput('');
    const userMsg: ChatMessage = { role: 'user', content: msg, ts: Date.now() };
    pushCollegeMessage(c.id, userMsg);
    pushCollegeMessage(c.id, { role: 'assistant', content: '', ts: Date.now() });

    setBusy(true);
    try {
      const system = buildAdmissionsOfficerSystem(c, state);
      await streamChat(
        config,
        system,
        [...history, userMsg],
        (delta) => appendToLastCollege(c.id, delta),
      );
    } catch (e: any) {
      setErr(e?.message ?? 'Request failed');
      appendToLastCollege(c.id, `\n\n[error: ${e?.message ?? 'unknown'}]`);
    } finally {
      setBusy(false);
    }
  };

  const suggested = [
    `Evaluate this applicant for ${c.shortName}. One paragraph, as you'd discuss in committee.`,
    `What's the single biggest gap you see before the ${c.priorityPlan} submission?`,
    `Be blunt: is this a reach, a target, or a safer school given my profile right now?`,
    `Which essay prompt should I prioritize and what angle would you want to read?`,
    `Name three things you'd want to see on this application by October.`,
  ];

  return (
    <div className="space-y-4">
      {!config.apiKey && (
        <Card>
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-north-400 mt-0.5 shrink-0" />
            <div className="text-sm text-ink-200">
              The <strong>{c.shortName} admissions officer</strong> persona is wired and ready.
              Set your Anthropic (or OpenAI) key on the <Link to="/advisor" className="text-north-300 underline">Advisor page</Link> → the chat below will stream one-paragraph evaluations and answer follow-ups in character.
            </div>
          </div>
        </Card>
      )}

      <Card
        title={`${c.shortName} admissions officer`}
        subtitle={`Impersonates a senior officer with 20+ years at ${c.shortName}. Evaluates your current profile against this school's format, plan (${c.priorityPlan}), and culture.`}
        actions={
          history.length > 0 ? (
            <button onClick={() => { if (confirm(`Clear ${c.shortName} officer chat?`)) clearCollegeChat(c.id); }} className="btn-ghost">
              <Trash2 className="w-4 h-4" />
            </button>
          ) : null
        }
      >
        <div className="flex flex-col min-h-[32rem]">
          <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 pr-2 max-h-[55vh]">
            {history.length === 0 && (
              <div className="text-center py-6">
                <MessageSquare className="w-6 h-6 text-ink-500 mx-auto mb-2" />
                <p className="text-sm text-ink-300 max-w-md mx-auto mb-4">
                  Ask for an evaluation. The officer will open with one paragraph — strengths, weaknesses, improvements — then answer follow-ups in character.
                </p>
                <div className="flex flex-wrap gap-1.5 justify-center">
                  {suggested.map(p => (
                    <button key={p} onClick={() => send(p)} disabled={!config.apiKey}
                      className="chip border-ink-700 bg-ink-900 text-ink-200 hover:border-north-500/40 hover:text-north-200 disabled:opacity-40">
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {history.map((m, i) => <Bubble key={i} msg={m} />)}
          </div>

          {err && (
            <div className="mt-3 text-xs text-red-300 bg-red-900/20 border border-red-900/40 rounded-lg p-2">
              {err}
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-ink-800 flex gap-2">
            <textarea
              className="input min-h-[3rem] resize-none flex-1"
              placeholder={config.apiKey ? `Ask the ${c.shortName} officer…` : 'Set an API key on the Advisor page first'}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
              disabled={busy}
            />
            <button onClick={() => send()} disabled={busy || !input.trim() || !config.apiKey} className="btn-primary self-stretch">
              {busy ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
          <div className="text-[11px] text-ink-500 mt-1.5">Enter to send · Shift+Enter for newline</div>
        </div>
      </Card>
    </div>
  );
}

function Bubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center border ${isUser ? 'bg-ink-800 border-ink-700' : 'bg-north-500/15 border-north-500/30'}`}>
        {isUser ? <User className="w-3.5 h-3.5 text-ink-300" /> : <Bot className="w-3.5 h-3.5 text-north-300" />}
      </div>
      <div className={`rounded-xl px-4 py-2.5 max-w-[85%] text-sm whitespace-pre-wrap
        ${isUser ? 'bg-ink-800 text-ink-100 border border-ink-700' : 'bg-ink-900/60 text-ink-100 border border-ink-800'}`}>
        {msg.content || <span className="inline-flex items-center gap-1 text-ink-400 text-xs"><RefreshCcw className="w-3 h-3 animate-spin" /> thinking…</span>}
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// Overview — fit breakdown, deadlines, admit rates
// ----------------------------------------------------------------------------
function OverviewTab({ c, score, onFitChange }: { c: College; score: ReturnType<typeof rankColleges>[number]; onFitChange: (patch: Partial<College>) => void }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2" title="Fit breakdown" subtitle="Adjust 1–5 fit ratings to tune — academic fit is partly derived from SAT/GPA.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(score.breakdown).map(([k, v]) => (
            <ScoreBar key={k} value={v as number} label={k} rightLabel={(v as number).toFixed(0)} />
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-3">
          <Rating label="Major fit" value={c.userMajorFit} onChange={v => onFitChange({ userMajorFit: v as College['userMajorFit'] })} />
          <Rating label="Narrative fit" value={c.userNarrativeFit} onChange={v => onFitChange({ userNarrativeFit: v as College['userNarrativeFit'] })} />
          <Rating label="Values fit" value={c.userValuesFit} onChange={v => onFitChange({ userValuesFit: v as College['userValuesFit'] })} />
          <Rating label="Opportunity fit" value={c.userOppFit} onChange={v => onFitChange({ userOppFit: v as College['userOppFit'] })} />
          <Rating label="Practical fit" value={c.userPracticalFit} onChange={v => onFitChange({ userPracticalFit: v as College['userPracticalFit'] })} />
          <Rating label="Academic fit (manual)" value={c.userAcademicFit} onChange={v => onFitChange({ userAcademicFit: v as College['userAcademicFit'] })} />
        </div>
      </Card>

      <div className="space-y-6">
        <Card title="Deadlines" dense>
          <ul className="text-sm space-y-2">
            {Object.entries(c.deadlines).map(([plan, date]) => (
              <li key={plan} className="flex items-center justify-between gap-2">
                <Badge tone={plan === c.priorityPlan ? 'accent' : 'neutral'}>{plan}</Badge>
                <div className="text-right">
                  <div className="text-ink-200">{fmtDate(date as string)}</div>
                  <div className="text-[11px] text-ink-400">{fmtRelative(date as string)}</div>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Numbers" dense>
          <ul className="text-sm space-y-1.5">
            <li className="flex justify-between"><span className="text-ink-400">Overall admit</span><span className="font-mono">{c.admitRateOverall ? (c.admitRateOverall*100).toFixed(1)+'%' : '—'}</span></li>
            {c.admitRateInternational !== undefined && (
              <li className="flex justify-between"><span className="text-ink-400">International admit</span><span className="font-mono">{(c.admitRateInternational*100).toFixed(1)}%</span></li>
            )}
            <li className="flex justify-between"><span className="text-ink-400">Platform</span><span>{c.applicationFormat.platform}</span></li>
            <li className="flex justify-between"><span className="text-ink-400">Test policy</span><span>{c.applicationFormat.testPolicy}</span></li>
            <li className="flex justify-between"><span className="text-ink-400">Interview</span><span>{c.applicationFormat.interviewPolicy}</span></li>
            <li className="flex justify-between"><span className="text-ink-400">Teacher recs</span><span className="font-mono">{c.applicationFormat.teacherRecs}</span></li>
          </ul>
        </Card>

        <Card title="Notes" dense>
          <p className="text-sm text-ink-200">{c.notes}</p>
        </Card>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// Format — platform, activity spec, award spec, essays count, special notes
// ----------------------------------------------------------------------------
function FormatTab({ c }: { c: College }) {
  const f = c.applicationFormat;
  return (
    <div className="space-y-6">
      <Card title="Application format at a glance" subtitle={`Everything that makes this school's app different from the others.`}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SpecBox label="Platform" value={f.platform} />
          <SpecBox label="Activity slots" value={f.activitySpec.maxSlots.toString()} hint={`title ${f.activitySpec.titleMaxChars} / desc ${f.activitySpec.descMaxChars} chars`} />
          <SpecBox label="Award slots" value={f.awardSpec.maxSlots.toString()} hint={f.awardSpec.splitScholasticNonScholastic ? `${f.awardSpec.scholasticSlots}/${f.awardSpec.nonScholasticSlots} split` : 'unified list'} />
          <SpecBox label="Essays" value={f.essays.length.toString()} hint="see essays tab" />
          <SpecBox label="Test policy" value={f.testPolicy} />
          <SpecBox label="Interview" value={f.interviewPolicy} />
          <SpecBox label="Teacher recs" value={f.teacherRecs.toString()} />
          <SpecBox label="Counselor rec" value={f.counselorRec ? 'Yes' : 'No'} />
          <SpecBox label="Additional info" value={f.additionalInfo ? 'Available' : 'No'} />
        </div>
      </Card>

      <Card title="Activity format specifics" subtitle="Exactly how this school's activity section is structured.">
        <ul className="text-sm text-ink-200 space-y-2">
          <li className="flex items-start gap-2"><CheckOrX ok={f.activitySpec.requiresHoursPerWeek} />Requires hours/week</li>
          <li className="flex items-start gap-2"><CheckOrX ok={f.activitySpec.requiresWeeksPerYear} />Requires weeks/year</li>
          <li className="flex items-start gap-2"><CheckOrX ok={f.activitySpec.requiresGradeLevels} />Requires grade levels</li>
          <li className="flex items-start gap-2"><CheckOrX ok={f.activitySpec.hasElaborateOnOne} />Elaborate-on-one response{f.activitySpec.elaborateWordLimit ? ` (${f.activitySpec.elaborateWordLimit} words)` : ''}</li>
        </ul>
      </Card>

      <Card title="Special notes for this application">
        <ul className="text-sm text-ink-200 space-y-2 list-disc list-inside marker:text-north-500">
          {f.specialNotes.map((n, i) => <li key={i}>{n}</li>)}
        </ul>
      </Card>

      <Card title="Key major-fit programs to name in supplements" subtitle="Avoid generic 'Why X' — name these specifically.">
        <div className="flex flex-wrap gap-1.5">
          {c.majorFitKeywords.map(k => <Badge key={k} tone="accent">{k}</Badge>)}
        </div>
      </Card>
    </div>
  );
}

function SpecBox({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-ink-800 bg-ink-900/40 p-3">
      <div className="text-[10px] uppercase tracking-wider text-ink-400">{label}</div>
      <div className="text-lg font-semibold text-ink-100 mt-0.5">{value}</div>
      {hint && <div className="text-[11px] text-ink-400 mt-0.5">{hint}</div>}
    </div>
  );
}
function CheckOrX({ ok }: { ok: boolean }) {
  return ok
    ? <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
    : <div className="w-4 h-4 rounded-full border border-ink-600 shrink-0 mt-0.5" />;
}

// ----------------------------------------------------------------------------
// Activities mapping — shows her ECs filtered to this school's slot count
// ----------------------------------------------------------------------------
function ActivitiesMappingTab({ c, activities, actScores }: { c: College; activities: Activity[]; actScores: ReturnType<typeof rankActivities> }) {
  const spec = c.applicationFormat.activitySpec;
  const inSlots = actScores.slice(0, spec.maxSlots);
  const cut = actScores.slice(spec.maxSlots);

  return (
    <div className="space-y-6">
      <Card title={`Your top ${spec.maxSlots} activities for this application`}
        subtitle={`Title ≤ ${spec.titleMaxChars} chars, description ≤ ${spec.descMaxChars} chars. Red numbers indicate overages.`}>
        <div className="space-y-4">
          {inSlots.map((s, i) => {
            const a = activities.find(x => x.id === s.id)!;
            const titleOver = a.title.length > spec.titleMaxChars;
            const descOver = a.description.length > spec.descMaxChars;
            return (
              <div key={a.id} className="rounded-xl border border-ink-800 p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="text-xs font-mono text-north-400 w-6">#{i + 1}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-ink-100">{a.title}</span>
                      <Badge>{a.type}</Badge>
                      <CharCounter value={a.title} limit={spec.titleMaxChars} />
                    </div>
                  </div>
                  <ScoreChip score={s.score} />
                </div>
                <p className="text-sm text-ink-200 mt-2">{a.description || <span className="italic text-ink-400">No description</span>}</p>
                <div className="flex items-center gap-3 mt-2">
                  <CharCounter value={a.description} limit={spec.descMaxChars} />
                  <span className="text-[11px] text-ink-400">{a.hoursPerWeek}h/wk · {a.weeksPerYear}w/yr · {a.durationYears}y</span>
                </div>
                {(titleOver || descOver) && (
                  <div className="mt-3 rounded-lg border border-red-900/40 bg-red-900/10 p-2 text-xs text-red-200 flex items-start gap-2">
                    <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <span>{titleOver && 'Title is over limit. '}{descOver && 'Description is over limit. '}Rewrite before submitting to {c.shortName}.</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {cut.length > 0 && (
        <Card title={`Cut from ${c.shortName} (${cut.length} activities don't fit)`} subtitle="These go on schools that allow more slots, or into essays / awards.">
          <ul className="divide-y divide-ink-800">
            {cut.map((s, i) => {
              const a = activities.find(x => x.id === s.id)!;
              return (
                <li key={a.id} className="py-2 flex items-center gap-3">
                  <div className="text-xs font-mono text-ink-500 w-8">#{spec.maxSlots + i + 1}</div>
                  <div className="flex-1 min-w-0 text-sm text-ink-300 truncate">{a.title}</div>
                  <ScoreChip score={s.score} />
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      {spec.hasElaborateOnOne && (
        <Card title="Elaborate-on-one" subtitle={`${spec.elaborateWordLimit} word response on the activity you pick.`}>
          <p className="text-sm text-ink-200">
            Pick one of your top {spec.maxSlots} activities to elaborate on. Structure recommended by MIT strategy doc:
          </p>
          <ol className="list-decimal list-inside text-sm text-ink-200 mt-2 space-y-1">
            <li>Motivating scene (1 person, 1 sentence they couldn't say)</li>
            <li>Technical problem (the specific obstacle)</li>
            <li>Your specific contribution</li>
            <li>What you learned about yourself — not the system</li>
          </ol>
        </Card>
      )}
    </div>
  );
}

// ----------------------------------------------------------------------------
// Awards mapping
// ----------------------------------------------------------------------------
function AwardsMappingTab({ c, awards, awScores }: { c: College; awards: Award[]; awScores: ReturnType<typeof rankAwards> }) {
  const spec = c.applicationFormat.awardSpec;

  if (spec.splitScholasticNonScholastic) {
    const scholastic = awScores.filter(s => awards.find(a => a.id === s.id)?.category === 'Scholastic');
    const nonS = awScores.filter(s => awards.find(a => a.id === s.id)?.category === 'Non-Scholastic');
    return (
      <div className="space-y-6">
        <AwardsSlotList title={`Scholastic distinctions — top ${spec.scholasticSlots}`} items={scholastic.slice(0, spec.scholasticSlots ?? 5)} awards={awards} college={c} />
        {scholastic.length > (spec.scholasticSlots ?? 5) && (
          <CutList items={scholastic.slice(spec.scholasticSlots ?? 5)} awards={awards} kind="Scholastic" />
        )}
        <AwardsSlotList title={`Non-Scholastic distinctions — top ${spec.nonScholasticSlots}`} items={nonS.slice(0, spec.nonScholasticSlots ?? 5)} awards={awards} college={c} />
        {nonS.length > (spec.nonScholasticSlots ?? 5) && (
          <CutList items={nonS.slice(spec.nonScholasticSlots ?? 5)} awards={awards} kind="Non-Scholastic" />
        )}
      </div>
    );
  }

  // Unified honors list
  const inSlot = awScores.slice(0, spec.maxSlots);
  const cut = awScores.slice(spec.maxSlots);
  return (
    <div className="space-y-6">
      <AwardsSlotList title={`Honors — top ${spec.maxSlots}`} items={inSlot} awards={awards} college={c} />
      {cut.length > 0 && <CutList items={cut} awards={awards} kind="Honors" />}
    </div>
  );
}

function AwardsSlotList({ title, items, awards, college }: { title: string; items: ReturnType<typeof rankAwards>; awards: Award[]; college: College }) {
  const titleLimit = college.applicationFormat.awardSpec.titleMaxChars;
  return (
    <Card title={title}>
      <ul className="space-y-3">
        {items.map((s, i) => {
          const a = awards.find(x => x.id === s.id)!;
          return (
            <li key={a.id} className="flex items-start gap-3 rounded-lg border border-ink-800 p-3">
              <Trophy className="w-4 h-4 text-north-400 mt-0.5 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="text-xs font-mono text-ink-400">#{i + 1}</div>
                  <span className="font-medium text-ink-100">{a.title}</span>
                  <Badge>{a.level}</Badge>
                  <Badge tone={a.status === 'Earned' ? 'success' : 'warn'}>{a.status}</Badge>
                  <CharCounter value={a.title} limit={titleLimit} />
                </div>
                <div className="text-xs text-ink-400 mt-0.5">{a.issuingOrg} · {a.year}</div>
              </div>
              <ScoreChip score={s.score} />
            </li>
          );
        })}
        {items.length === 0 && <li className="text-sm text-ink-400">None yet.</li>}
      </ul>
    </Card>
  );
}
function CutList({ items, awards, kind }: { items: ReturnType<typeof rankAwards>; awards: Award[]; kind: string }) {
  return (
    <Card dense title={`Cut from ${kind} (${items.length} over slot limit)`}>
      <ul className="divide-y divide-ink-800 text-sm">
        {items.map(s => {
          const a = awards.find(x => x.id === s.id);
          return <li key={s.id} className="py-2 text-ink-300 truncate">{a?.title}</li>;
        })}
      </ul>
    </Card>
  );
}

// ----------------------------------------------------------------------------
// Essays — prompts with word counts
// ----------------------------------------------------------------------------
function EssaysTab({ c }: { c: College }) {
  return (
    <div className="space-y-6">
      <Card title={`Essay prompts for ${c.shortName}`} subtitle="Prompts rotate yearly — verify on the official site each August. Use this page to draft answers in the notes.">
        <div className="space-y-4">
          {c.applicationFormat.essays.map(e => (
            <div key={e.id} className="rounded-xl border border-ink-800 p-4">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <FileText className="w-4 h-4 text-north-400" />
                <span className="font-semibold text-ink-100">{e.label}</span>
                <Badge tone={e.required ? 'accent' : 'neutral'}>{e.required ? 'Required' : 'Optional'}</Badge>
                <Badge>{e.wordLimit} words</Badge>
              </div>
              <p className="text-sm text-ink-200 italic">"{e.prompt}"</p>
              {e.notes && (
                <div className="mt-2 text-xs text-ink-300 flex items-start gap-1.5">
                  <Sparkles className="w-3 h-3 text-north-400 mt-0.5" />
                  <span>{e.notes}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ----------------------------------------------------------------------------
// Strategy & Gaps
// ----------------------------------------------------------------------------
function StrategyTab({ c, score }: { c: College; score: ReturnType<typeof rankColleges>[number] }) {
  return (
    <div className="space-y-6">
      <Card title="Gap analysis" subtitle="Auto-generated from your fit ratings.">
        {score.gaps.length === 0 ? (
          <p className="text-sm text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> No obvious gaps — fit scores are all strong.
          </p>
        ) : (
          <ul className="text-sm text-ink-200 space-y-2">
            {score.gaps.map((g, i) => (
              <li key={i} className="flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                <span>{g}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Institutional values" subtitle="Engage with these concretely in your supplements.">
        <div className="flex flex-wrap gap-1.5">
          {c.institutionalValues.map(v => <Badge key={v} tone="accent">{v}</Badge>)}
        </div>
      </Card>

      <Card title="Deadlines" dense>
        <ul className="text-sm space-y-2">
          {Object.entries(c.deadlines).map(([plan, date]) => (
            <li key={plan} className="flex items-center justify-between">
              <Badge tone={plan === c.priorityPlan ? 'accent' : 'neutral'}>{plan}</Badge>
              <div className="text-right">
                <div className="text-ink-200">{fmtDate(date as string)}</div>
                <div className="text-[11px] text-ink-400 flex items-center gap-1"><Clock className="w-3 h-3" /> {fmtRelative(date as string)}</div>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function Rating({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="label">{label}</div>
      <div className="flex items-center gap-1">
        {[1,2,3,4,5].map(n => (
          <button key={n} onClick={() => onChange(n)}
            className={`w-7 h-7 rounded-md text-xs font-mono border ${value >= n ? 'bg-north-500/20 border-north-500/40 text-north-100' : 'bg-ink-900 border-ink-700 text-ink-400 hover:border-ink-500'}`}>
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
