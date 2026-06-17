import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Download, Flame, Mail, Target as TargetIcon, TrendingUp, Trophy } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Card from '../components/Card';
import ScoreBar from '../components/ScoreBar';
import { Badge, ScoreChip, TierChip } from '../components/Badge';
import { useStore } from '../store/useStore';
import { rankActivities, rankAwards, rankColleges, rankOpportunities } from '../lib/scoring';
import { buildNarrativeGraph } from '../lib/narrative';
import { fmtDate, fmtRelative } from '../lib/format';
import { buildMailto, collectDeadlines, downloadIcs } from '../lib/reminders';

export default function Dashboard() {
  const state = useStore();
  const { activities, awards, colleges, opportunities, career, academic, profile, skills } = state;

  const actScores = useMemo(() => rankActivities(activities, career), [activities, career]);
  const awScores  = useMemo(() => rankAwards(awards, career),        [awards, career]);
  const colScores = useMemo(() => rankColleges(colleges, academic),  [colleges, academic]);
  const oppScores = useMemo(
    () => rankOpportunities(opportunities, career, profile.timeAvailabilityHrsPerWeek),
    [opportunities, career, profile.timeAvailabilityHrsPerWeek],
  );
  const graph = useMemo(() => buildNarrativeGraph(activities, awards, skills, career), [activities, awards, skills, career]);

  const topActivities = actScores.slice(0, 5);
  const topAwards = awScores.slice(0, 5);
  const topColleges = colScores.slice(0, 5);
  const topOpps = oppScores.filter(o => o.daysUntilDeadline >= 0).slice(0, 6);

  // Upcoming deadlines (next 90d)
  const upcoming = [
    ...opportunities.map(o => ({ kind: 'Opportunity', title: o.title, date: o.deadline, link: '/opportunities', days: Math.round((new Date(o.deadline).getTime() - Date.now()) / 86_400_000) })),
    ...colleges.flatMap(c => Object.entries(c.deadlines).map(([plan, date]) => ({
      kind: `${c.shortName} (${plan})`, title: `${c.shortName} · ${plan}`, date: date as string, link: `/colleges/${c.id}`,
      days: Math.round((new Date(date as string).getTime() - Date.now()) / 86_400_000),
    }))),
  ].filter(d => Number.isFinite(d.days) && d.days >= 0 && d.days <= 540)
   .sort((a, b) => a.days - b.days)
   .slice(0, 8);

  const avgActScore = actScores.length ? actScores.reduce((s, a) => s + a.score, 0) / actScores.length : 0;
  const avgAwScore  = awScores.length  ? awScores.reduce((s, a) => s + a.score, 0) / awScores.length : 0;

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Northstar OS — Dashboard"
        title={`Good evening, ${profile.preferredName || profile.fullName.split(' ')[0]}.`}
        subtitle={career.thematicFocus}
        right={
          <div className="flex items-center gap-2">
            <Badge tone="accent">Grade {profile.grade} · {profile.graduationYear}</Badge>
            <Badge>APs completed {academic.apsCompleted}/{academic.apsPlanned}</Badge>
          </div>
        }
      />

      {/* KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Kpi label="Avg EC score"     value={avgActScore.toFixed(1)} sub={`${actScores.filter(a => a.classification === 'Core').length} Core`} icon={<Flame className="w-4 h-4 text-north-400" />} />
        <Kpi label="Avg award score"  value={avgAwScore.toFixed(1)}  sub={`${awards.filter(a => a.status === 'Earned').length}/${awards.length} earned`} icon={<Trophy className="w-4 h-4 text-north-400" />} />
        <Kpi label="Target colleges"  value={colleges.length.toString()} sub={`${colleges.filter(c => c.tier === 'Reach').length} reach · ${colleges.filter(c => c.tier === 'Target').length} target`} icon={<TargetIcon className="w-4 h-4 text-north-400" />} />
        <Kpi label="Narrative align." value={graph.alignmentWithMajor.toFixed(0) + '%'} sub={graph.dominantNarrative ?? '—'} icon={<TrendingUp className="w-4 h-4 text-north-400" />} />
      </div>

      {/* Two-column: Top priorities + Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card
          className="lg:col-span-2"
          title="Top priorities this month"
          subtitle="Highest-priority opportunities ranked by the priority engine."
          actions={<Link to="/opportunities" className="btn-ghost">All opportunities <ArrowRight className="w-4 h-4" /></Link>}
        >
          <ul className="divide-y divide-ink-800">
            {topOpps.map(s => {
              const o = opportunities.find(x => x.id === s.id)!;
              return (
                <li key={s.id} className="py-3 flex items-start gap-4">
                  <div className="w-10 pt-0.5">
                    <TierChip tier={o.prestige} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-ink-100 truncate">{o.title}</span>
                      <Badge>{o.type}</Badge>
                      <span className="text-[11px] text-ink-400">by {o.organizer}</span>
                    </div>
                    <div className="mt-1.5">
                      <ScoreBar value={s.priorityScore} rightLabel={`priority ${s.priorityScore.toFixed(0)}`} />
                    </div>
                  </div>
                  <div className="text-right shrink-0 text-xs text-ink-300">
                    <div>{fmtDate(o.deadline)}</div>
                    <div className={s.daysUntilDeadline <= 30 ? 'text-amber-300' : 'text-ink-400'}>{fmtRelative(o.deadline)}</div>
                  </div>
                </li>
              );
            })}
            {topOpps.length === 0 && <EmptyLine>No upcoming opportunities.</EmptyLine>}
          </ul>
        </Card>

        <Card
          title="Upcoming deadlines"
          subtitle="Next 18 months"
          actions={
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => downloadIcs(collectDeadlines(colleges, opportunities))}
                className="btn-ghost !py-1 !px-2 text-xs"
                title="Download .ics — subscribe in Google Calendar for native Gmail reminders"
              >
                <Download className="w-3 h-3" /> .ics
              </button>
              <a
                href={buildMailto(collectDeadlines(colleges, opportunities), profile.email)}
                className="btn-ghost !py-1 !px-2 text-xs"
                title="Draft email summary of next 60d deadlines"
              >
                <Mail className="w-3 h-3" /> Email me
              </a>
            </div>
          }
        >
          <ul className="space-y-3">
            {upcoming.map((d, i) => (
              <li key={i}>
                <Link to={d.link} className="flex items-start justify-between gap-3 p-2.5 -mx-2.5 rounded-lg hover:bg-ink-800/50">
                  <div className="min-w-0">
                    <div className="text-sm text-ink-100 truncate">{d.title}</div>
                    <div className="text-[11px] text-ink-400">{d.kind}</div>
                  </div>
                  <div className="text-right text-xs shrink-0">
                    <div className="text-ink-200">{fmtDate(d.date)}</div>
                    <div className={d.days <= 30 ? 'text-amber-300' : 'text-ink-400'}>{fmtRelative(d.date)}</div>
                  </div>
                </Link>
              </li>
            ))}
            {upcoming.length === 0 && <EmptyLine>No deadlines in the next 18 months.</EmptyLine>}
          </ul>
        </Card>
      </div>

      {/* Three columns: Top ECs / Top Awards / Top Colleges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Top activities" subtitle="Ranked by the EC engine" actions={<Link to="/activities" className="btn-ghost">All <ArrowRight className="w-3 h-3" /></Link>}>
          <ul className="space-y-3">
            {topActivities.map((s, i) => {
              const a = activities.find(x => x.id === s.id)!;
              return (
                <li key={s.id}>
                  <div className="flex items-center gap-3">
                    <div className="text-[11px] font-mono text-ink-400 w-5">#{i+1}</div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm text-ink-100 truncate">{a.title}</div>
                    </div>
                    <ScoreChip score={s.score} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card title="Top awards" subtitle="Scholastic + non-scholastic" actions={<Link to="/awards" className="btn-ghost">All <ArrowRight className="w-3 h-3" /></Link>}>
          <ul className="space-y-3">
            {topAwards.map((s, i) => {
              const a = awards.find(x => x.id === s.id)!;
              return (
                <li key={s.id}>
                  <div className="flex items-center gap-3">
                    <div className="text-[11px] font-mono text-ink-400 w-5">#{i+1}</div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm text-ink-100 truncate">{a.title}</div>
                      <div className="text-[11px] text-ink-400">{a.category} · {a.level} · {a.status}</div>
                    </div>
                    <ScoreChip score={s.score} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card title="Top college fits" subtitle="Fit = academic + major + narrative" actions={<Link to="/colleges" className="btn-ghost">All <ArrowRight className="w-3 h-3" /></Link>}>
          <ul className="space-y-3">
            {topColleges.map((s, i) => {
              const c = colleges.find(x => x.id === s.id)!;
              return (
                <li key={s.id}>
                  <Link to={`/colleges/${c.id}`} className="flex items-center gap-3 hover:bg-ink-800/50 -mx-2 px-2 py-1 rounded-lg">
                    <div className="text-[11px] font-mono text-ink-400 w-5">#{i+1}</div>
                    <div className="text-lg">{c.logoEmoji}</div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm text-ink-100 truncate">{c.shortName}</div>
                      <div className="text-[11px] text-ink-400">{c.tier} · {c.priorityPlan}</div>
                    </div>
                    <ScoreChip score={s.score} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      {/* Narrative insights */}
      <Card title="Narrative intelligence" subtitle="Engine 2 output — derived from ECs, awards, and skills">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="section-title mb-2">Dominant narrative</div>
            <div className="text-lg font-medium text-north-200">{graph.dominantNarrative ?? '—'}</div>
            <div className="text-xs text-ink-400 mt-1">Thematic density {(graph.thematicDensity * 100).toFixed(0)}%</div>
          </div>
          <div>
            <div className="section-title mb-2">Secondary narratives</div>
            <div className="flex flex-wrap gap-1.5">
              {graph.secondaryNarratives.map(t => <Badge key={t}>{t}</Badge>)}
            </div>
          </div>
          <div>
            <div className="section-title mb-2">Flags</div>
            <ul className="text-xs text-ink-300 space-y-1">
              {graph.incoherentElements.length > 0 && (
                <li className="flex items-start gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400 mt-0.5" />
                  <span>{graph.incoherentElements.length} element(s) with no shared theme</span>
                </li>
              )}
              {graph.missingLinks.length > 0 && (
                <li className="flex items-start gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400 mt-0.5" />
                  <span>{graph.missingLinks.length} missing link(s) — unfilled evidence/award connections</span>
                </li>
              )}
              {graph.fragmentation < 0.15 && graph.missingLinks.length === 0 && (
                <li className="text-emerald-300">Graph is well-connected. No major fragmentation.</li>
              )}
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}

function Kpi({ label, value, sub, icon }: { label: string; value: string; sub?: string; icon?: React.ReactNode }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <div className="text-xs uppercase tracking-wider text-ink-400">{label}</div>
        {icon}
      </div>
      <div className="text-2xl font-semibold text-ink-100 mt-1 font-mono">{value}</div>
      {sub && <div className="text-[11px] text-ink-400 mt-0.5">{sub}</div>}
    </div>
  );
}

function EmptyLine({ children }: { children: React.ReactNode }) {
  return <li className="py-3 text-sm text-ink-400">{children}</li>;
}
