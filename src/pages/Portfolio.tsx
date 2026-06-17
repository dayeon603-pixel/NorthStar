import { ExternalLink, Plus, Trash2, FolderGit2 as GithubIcon } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Card from '../components/Card';
import { Badge } from '../components/Badge';
import { useStore } from '../store/useStore';
import { uid } from '../lib/format';
import type { PortfolioAsset, PortfolioAssetKind } from '../types';

const SECTIONS: PortfolioAsset['section'][] = ['About','Projects','Research','EC evidence','Awards','Resume','Media'];
const KINDS: PortfolioAssetKind[] = ['GitHub Repo','Website','PDF','Video','Certificate','Press','Image','Other'];

export default function Portfolio() {
  const { portfolio, activities, addPortfolioAsset, updatePortfolioAsset, deletePortfolioAsset } = useStore();

  const grouped = SECTIONS.map(sec => ({
    sec,
    items: portfolio.filter(p => p.section === sec),
  }));

  const handleAdd = () => {
    addPortfolioAsset({
      id: uid('pf'),
      title: 'New asset',
      kind: 'GitHub Repo',
      url: '',
      description: '',
      linkedActivityIds: [],
      linkedAwardIds: [],
      section: 'Projects',
    });
  };

  const hasSeededFromActivities = portfolio.length > 0;

  const seedFromActivities = () => {
    activities.forEach(a => {
      a.evidenceLinks.forEach(link => {
        if (!link) return;
        addPortfolioAsset({
          id: uid('pf'),
          title: `${a.title} — evidence`,
          kind: link.includes('github.com') ? 'GitHub Repo' : 'Website',
          url: link,
          description: a.description,
          linkedActivityIds: [a.id],
          linkedAwardIds: a.linkedAwardIds,
          section: a.themes.includes('Research') ? 'Research' : 'Projects',
        });
      });
    });
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Engine 7 · Portfolio & Integration"
        title="Portfolio assets"
        subtitle="Centralized storage for GitHub repos, PDFs, press, videos, certificates."
        right={
          <div className="flex items-center gap-2">
            {!hasSeededFromActivities && (
              <button onClick={seedFromActivities} className="btn-ghost">Seed from activities</button>
            )}
            <button onClick={handleAdd} className="btn-primary"><Plus className="w-4 h-4" /> Add asset</button>
          </div>
        }
      />

      {grouped.map(({ sec, items }) => (
        <Card key={sec} title={sec} subtitle={`${items.length} asset(s)`}>
          {items.length === 0 ? (
            <p className="text-sm text-ink-400 italic">Nothing here yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {items.map(p => (
                <div key={p.id} className="rounded-lg border border-ink-800 p-3 bg-ink-900/30">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {p.kind === 'GitHub Repo' ? <GithubIcon className="w-4 h-4 text-ink-300" /> : <ExternalLink className="w-4 h-4 text-ink-300" />}
                        <input className="input !py-1" value={p.title} onChange={e => updatePortfolioAsset(p.id, { title: e.target.value })} />
                      </div>
                    </div>
                    <button onClick={() => deletePortfolioAsset(p.id)} className="text-ink-400 hover:text-red-300">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="mt-2 space-y-2">
                    <input className="input !py-1 text-xs font-mono" value={p.url} placeholder="https://..." onChange={e => updatePortfolioAsset(p.id, { url: e.target.value })} />
                    <div className="flex flex-wrap gap-2">
                      <select className="input !py-1 !text-xs w-auto" value={p.kind} onChange={e => updatePortfolioAsset(p.id, { kind: e.target.value as PortfolioAssetKind })}>
                        {KINDS.map(k => <option key={k} value={k}>{k}</option>)}
                      </select>
                      <select className="input !py-1 !text-xs w-auto" value={p.section} onChange={e => updatePortfolioAsset(p.id, { section: e.target.value as PortfolioAsset['section'] })}>
                        {SECTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <textarea className="input text-xs min-h-[3rem]" rows={2} value={p.description} onChange={e => updatePortfolioAsset(p.id, { description: e.target.value })} />
                    {p.linkedActivityIds.map(aid => {
                      const a = activities.find(x => x.id === aid);
                      return a ? <Badge key={aid}>{a.title}</Badge> : null;
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}
