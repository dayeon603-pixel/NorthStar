import { useMemo, useState } from 'react';
import { Calendar, ExternalLink, Filter, Flame, Plus, RefreshCcw, Sparkles, Target, Trophy, Wand2, X } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Card from '../components/Card';
import { Badge, ScoreChip, TierChip } from '../components/Badge';
import ScoreBar from '../components/ScoreBar';
import { useStore } from '../store/useStore';
import { useAdvisor } from '../store/advisorStore';
import { rankOpportunities, categorizeOpportunities } from '../lib/scoring';
import { fmtDate, fmtRelative } from '../lib/format';
import { uid } from '../lib/format';
import { buildOpportunitySuggestSystem, streamChat } from '../lib/advisor';
import type { Opportunity, OpportunityType, PrestigeTier } from '../types';

const TYPES: OpportunityType[] = [
  'Research Program','Competition','Olympiad','Conference','Journal',
  'Hackathon','Fellowship','Internship','Summer Program','Scholarship',
];
const PRESTIGES: PrestigeTier[] = ['S','A','B','C','D'];

export default function Opportunities() {
  const state = useStore();
  const { opportunities, career, profile, addOpportunity, updateOpportunity } = state;
  const { config } = useAdvisor();
  const scored = useMemo(
    () => rankOpportunities(opportunities, career, profile.timeAvailabilityHrsPerWeek),
    [opportunities, career, profile.timeAvailabilityHrsPerWeek],
  );
  const byId = new Map(opportunities.map(o => [o.id, o]));
  const cats = useMemo(() => categorizeOpportunities(scored, byId), [scored, byId]);

  const [typeFilter, setTypeFilter] = useState<OpportunityType | 'All'>('All');
  const [prestigeFilter, setPrestigeFilter] = useState<PrestigeTier | 'All'>('All');
  const [hideExpired, setHideExpired] = useState(true);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  // AI-suggest panel
  const [suggestQuery, setSuggestQuery] = useState('');
  const [suggestOut, setSuggestOut] = useState('');
  const [suggestBusy, setSuggestBusy] = useState(false);
  const [suggestErr, setSuggestErr] = useState<string | null>(null);

  const runSuggest = async (query: string) => {
    if (!config.apiKey) { setSuggestErr('Set an API key on the Advisor page first.'); return; }
    setSuggestBusy(true);
    setSuggestOut('');
    setSuggestErr(null);
    try {
      const system = buildOpportunitySuggestSystem(state);
      const ask = query.trim() ||
        `Based on my profile, suggest 6-8 specific opportunities (summer programs, competitions, journals, fellowships) that I should consider for the next 12 months. Prioritize ones I haven't already logged.`;
      await streamChat(
        config, system,
        [{ role: 'user', content: ask, ts: Date.now() }],
        (delta) => setSuggestOut(prev => prev + delta),
      );
    } catch (e: any) {
      setSuggestErr(e?.message ?? 'Request failed');
    } finally {
      setSuggestBusy(false);
    }
  };

  const filtered = scored.filter(s => {
    const o = byId.get(s.id)!;
    if (typeFilter !== 'All' && o.type !== typeFilter) return false;
    if (prestigeFilter !== 'All' && o.prestige !== prestigeFilter) return false;
    if (hideExpired && s.daysUntilDeadline < 0) return false;
    if (search && !(`${o.title} ${o.organizer}`.toLowerCase().includes(search.toLowerCase()))) return false;
    return true;
  });

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Engine 5 · Opportunity Intelligence"
        title="Ranked opportunities with direct-apply links"
        subtitle="Scored by profile fit, priority, prestige, timing, feasibility. Apply Now opens the registration page directly."
        right={
          <button onClick={() => setShowAdd(v => !v)} className="btn-primary">
            <Plus className="w-4 h-4" /> Add opportunity
          </button>
        }
      />

      {/* AI suggest panel */}
      <Card
        title="Suggest opportunities for me"
        subtitle="Describe what you want (e.g. 'BCI summer programs for international HS juniors') or leave blank — the coach will suggest based on your profile."
        actions={<Wand2 className="w-4 h-4 text-north-400" />}
      >
        <div className="flex gap-2">
          <input
            className="input flex-1"
            placeholder="e.g. neuroscience journals for HS · Stanford-feeder summer programs · humanities competitions…"
            value={suggestQuery}
            onChange={e => setSuggestQuery(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') runSuggest(suggestQuery); }}
          />
          <button onClick={() => runSuggest(suggestQuery)} disabled={suggestBusy} className="btn-primary">
            {suggestBusy ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {suggestBusy ? 'Thinking…' : 'Suggest'}
          </button>
        </div>
        {suggestErr && <div className="mt-3 text-xs text-red-300 bg-red-900/20 border border-red-900/40 rounded-lg p-2">{suggestErr}</div>}
        {suggestOut && (
          <div className="mt-4 rounded-lg border border-ink-800 bg-ink-950/50 p-4 text-sm text-ink-100 whitespace-pre-wrap font-sans">
            {suggestOut}
            <div className="mt-3 pt-3 border-t border-ink-800 text-[11px] text-ink-400">
              To save any of these, click "Add opportunity" above and paste in the details.
            </div>
          </div>
        )}
        {!config.apiKey && (
          <div className="mt-3 text-[11px] text-ink-400">
            AI suggest needs an API key — set it on the Advisor page.
          </div>
        )}
      </Card>

      {showAdd && (
        <AddOpportunityForm
          onCancel={() => setShowAdd(false)}
          onSubmit={(o) => { addOpportunity(o); setShowAdd(false); }}
        />
      )}

      {/* Filters */}
      <Card dense>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-ink-300 text-xs"><Filter className="w-3.5 h-3.5" /> Filter</div>
          <select className="input max-w-[11rem]" value={typeFilter} onChange={e => setTypeFilter(e.target.value as OpportunityType | 'All')}>
            <option value="All">All types</option>
            {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select className="input max-w-[9rem]" value={prestigeFilter} onChange={e => setPrestigeFilter(e.target.value as PrestigeTier | 'All')}>
            <option value="All">All tiers</option>
            {PRESTIGES.map(t => <option key={t} value={t}>Tier {t}</option>)}
          </select>
          <input className="input max-w-[16rem]" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} />
          <label className="flex items-center gap-2 text-xs text-ink-300 cursor-pointer">
            <input type="checkbox" checked={hideExpired} onChange={e => setHideExpired(e.target.checked)} className="accent-north-500" />
            Hide expired
          </label>
        </div>
      </Card>

      {/* Category strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <CatTile label="Highest priority" count={cats['Highest Priority'].length} icon={<Flame className="w-4 h-4 text-red-400" />} />
        <CatTile label="High prestige" count={cats['High Prestige'].length} icon={<Trophy className="w-4 h-4 text-amber-400" />} />
        <CatTile label="Easy wins" count={cats['Easy Wins'].length} icon={<Sparkles className="w-4 h-4 text-emerald-400" />} />
        <CatTile label="Stretch" count={cats['Stretch Opportunities'].length} icon={<Target className="w-4 h-4 text-sky-400" />} />
        <CatTile label="Portfolio" count={cats['Portfolio Builders'].length} icon={<Trophy className="w-4 h-4 text-north-400" />} />
        <CatTile label="Long-term" count={cats['Long-Term Targets'].length} icon={<Calendar className="w-4 h-4 text-ink-300" />} />
      </div>

      {/* Opportunity cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map(s => <OppCard key={s.id} s={s} o={byId.get(s.id)!} onUpdate={(patch) => updateOpportunity(s.id, patch)} />)}
      </div>
    </div>
  );
}

function AddOpportunityForm({ onSubmit, onCancel }:
  { onSubmit: (o: Opportunity) => void; onCancel: () => void }) {
  const [form, setForm] = useState({
    title: '', organizer: '', type: 'Competition' as OpportunityType,
    description: '', eligibility: '',
    deadline: '', registrationLink: '', officialLink: '',
    prestige: 'B' as PrestigeTier, difficulty: 3, timeRequirementHrs: 40,
    locationMode: 'Virtual' as Opportunity['locationMode'],
  });
  const canSubmit = form.title.trim().length > 0 && !!form.deadline;

  return (
    <Card title="Add opportunity" subtitle="Everything optional except title + deadline. Edit later for finer ranking.">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <L label="Title"><input className="input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></L>
        <L label="Organizer"><input className="input" value={form.organizer} onChange={e => setForm({ ...form, organizer: e.target.value })} /></L>
        <L label="Type">
          <select className="input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value as OpportunityType })}>
            {(['Hackathon','Summer Program','Research Program','Journal','Competition','Olympiad','Conference','Fellowship','Internship','Scholarship'] as OpportunityType[]).map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </L>
        <L label="Deadline"><input className="input font-mono" type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} /></L>
        <L label="Prestige tier">
          <select className="input" value={form.prestige} onChange={e => setForm({ ...form, prestige: e.target.value as PrestigeTier })}>
            {(['S','A','B','C','D'] as PrestigeTier[]).map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </L>
        <L label="Time req (hrs)"><input className="input font-mono" type="number" value={form.timeRequirementHrs} onChange={e => setForm({ ...form, timeRequirementHrs: Number(e.target.value) })} /></L>
        <L label="Location mode">
          <select className="input" value={form.locationMode} onChange={e => setForm({ ...form, locationMode: e.target.value as Opportunity['locationMode'] })}>
            <option>In-Person</option><option>Virtual</option><option>Hybrid</option>
          </select>
        </L>
        <L label="Registration link"><input className="input font-mono text-xs" value={form.registrationLink} onChange={e => setForm({ ...form, registrationLink: e.target.value })} placeholder="https://…" /></L>
        <L label="Official link"><input className="input font-mono text-xs" value={form.officialLink} onChange={e => setForm({ ...form, officialLink: e.target.value })} placeholder="https://…" /></L>
      </div>
      <div className="grid grid-cols-1 gap-3 mt-3">
        <L label="Description"><textarea className="input min-h-[3rem]" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></L>
        <L label="Eligibility"><input className="input" value={form.eligibility} onChange={e => setForm({ ...form, eligibility: e.target.value })} /></L>
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onCancel} className="btn-ghost"><X className="w-4 h-4" /> Cancel</button>
        <button disabled={!canSubmit}
          onClick={() => onSubmit({
            id: uid('op'),
            title: form.title, organizer: form.organizer, type: form.type,
            description: form.description, eligibility: form.eligibility,
            deadline: form.deadline,
            subjectTags: [],
            prestige: form.prestige,
            difficulty: form.difficulty as Opportunity['difficulty'],
            timeRequirementHrs: form.timeRequirementHrs,
            registrationLink: form.registrationLink || form.officialLink,
            officialLink: form.officialLink || form.registrationLink,
            locationMode: form.locationMode,
            userReadiness: 3, userGapFillingValue: 3, userStrategicAlignment: 3, userFutureLeverage: 3,
            status: 'Saved',
            notes: '',
          })}
          className="btn-primary"><Plus className="w-4 h-4" /> Add</button>
      </div>
    </Card>
  );
}

function L({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="label">{label}</span>{children}</label>;
}

function CatTile({ label, count, icon }: { label: string; count: number; icon: React.ReactNode }) {
  return (
    <div className="card p-3 flex items-center gap-3">
      {icon}
      <div className="min-w-0">
        <div className="text-xs uppercase tracking-wider text-ink-400 truncate">{label}</div>
        <div className="text-lg font-semibold font-mono">{count}</div>
      </div>
    </div>
  );
}

function OppCard({ s, o, onUpdate }: { s: ReturnType<typeof rankOpportunities>[number]; o: Opportunity; onUpdate: (patch: Partial<Opportunity>) => void }) {
  return (
    <div className="card p-5 space-y-3 card-hover">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <TierChip tier={o.prestige} />
            <Badge>{o.type}</Badge>
            <Badge tone={o.status === 'Applied' || o.status === 'Participating' ? 'success' : o.status === 'Saved' ? 'accent' : 'neutral'}>{o.status}</Badge>
          </div>
          <h3 className="mt-2 font-semibold text-ink-100 leading-tight">{o.title}</h3>
          <p className="text-xs text-ink-400 mt-0.5">by {o.organizer}</p>
        </div>
        <ScoreChip score={s.score} />
      </div>

      <p className="text-sm text-ink-200 line-clamp-3">{o.description}</p>

      <div className="text-xs text-ink-400">Eligibility: <span className="text-ink-200">{o.eligibility}</span></div>

      <div className="grid grid-cols-3 gap-2">
        <ScoreBar value={s.breakdown.profileFit} rightLabel="fit" />
        <ScoreBar value={s.priorityScore} rightLabel="priority" />
        <ScoreBar value={s.breakdown.timing} rightLabel="timing" />
      </div>

      <div className="flex items-center justify-between text-xs text-ink-400 pt-2 border-t border-ink-800/70">
        <div>
          <Calendar className="w-3 h-3 inline mr-1" /> {fmtDate(o.deadline)}
          <span className={`ml-2 ${s.daysUntilDeadline <= 30 ? 'text-amber-300' : ''}`}>{fmtRelative(o.deadline)}</span>
        </div>
        <div className="flex items-center gap-2">
          <select className="input !py-1 !px-2 !text-xs w-[8rem]" value={o.status} onChange={e => onUpdate({ status: e.target.value as Opportunity['status'] })}>
            {(['Not Started','Saved','Applied','Participating','Completed','Skipped'] as const).map(x => <option key={x} value={x}>{x}</option>)}
          </select>
          <a href={o.registrationLink} target="_blank" rel="noreferrer" className="btn-primary">Apply <ExternalLink className="w-3 h-3" /></a>
          <a href={o.officialLink} target="_blank" rel="noreferrer" className="btn-ghost">Details</a>
        </div>
      </div>
    </div>
  );
}
