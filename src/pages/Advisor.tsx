import { useMemo, useRef, useState, useEffect } from 'react';
import { Key, MessageSquare, RefreshCcw, Send, Settings, Sparkles, Trash2, User, Bot } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Card from '../components/Card';
import { Badge } from '../components/Badge';
import { useStore } from '../store/useStore';
import { useAdvisor } from '../store/advisorStore';
import { AGENTS, streamChat } from '../lib/advisor';
import type { AgentId, ChatMessage, Provider } from '../lib/advisor';

const ANTHROPIC_MODELS = [
  'claude-sonnet-4-5',
  'claude-sonnet-4-5-20250929',
  'claude-opus-4-5',
  'claude-haiku-4-5',
  'claude-3-7-sonnet-latest',
  'claude-3-5-sonnet-latest',
];
const OPENAI_MODELS = ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'o1-mini'];

export default function Advisor() {
  const state = useStore();
  const advisor = useAdvisor();
  const { config, chats, activeAgent, setProvider, setApiKey, setModel, setActiveAgent, pushMessage, appendToLast, clearChat } = advisor;

  const agent = useMemo(() => AGENTS.find(a => a.id === activeAgent)!, [activeAgent]);
  const history = chats[activeAgent];

  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(!config.apiKey);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [history.length, activeAgent]);

  const send = async (override?: string) => {
    const msg = (override ?? input).trim();
    if (!msg || busy) return;
    if (!config.apiKey) {
      setErr('No API key set. Open Settings and paste your Anthropic or OpenAI key.');
      setShowSettings(true);
      return;
    }

    setErr(null);
    setInput('');
    const userMsg: ChatMessage = { role: 'user', content: msg, ts: Date.now() };
    pushMessage(activeAgent, userMsg);
    // seed an empty assistant message we stream into
    pushMessage(activeAgent, { role: 'assistant', content: '', ts: Date.now() });

    setBusy(true);
    try {
      const system = agent.buildSystem(state);
      // After pushing user + empty assistant, the history for the API call is everything except the empty assistant.
      const apiHistory = [...history, userMsg];
      await streamChat(
        config,
        system,
        apiHistory,
        (delta) => appendToLast(activeAgent, delta),
      );
    } catch (e: any) {
      setErr(e?.message ?? 'Request failed');
      appendToLast(activeAgent, `\n\n[error: ${e?.message ?? 'unknown'}]`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Engine · AI Advisor"
        title="Multi-agent college strategy chat"
        subtitle={`Each agent sees a narrow slice of your Northstar state. Running on ${config.provider === 'anthropic' ? 'Claude' : 'OpenAI'} · ${config.model}`}
        right={
          <div className="flex items-center gap-2">
            <button onClick={() => setShowSettings(v => !v)} className="btn-ghost">
              <Settings className="w-4 h-4" /> {config.apiKey ? 'Settings' : 'Set API key'}
            </button>
            <button onClick={() => { if (confirm(`Clear ${agent.name} chat?`)) clearChat(activeAgent); }} className="btn-ghost">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {showSettings && (
        <Card title="Provider & API key" subtitle="Stored in localStorage on this device only. Do not deploy this app publicly with your key embedded.">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="block">
              <span className="label">Provider</span>
              <select className="input" value={config.provider} onChange={e => setProvider(e.target.value as Provider)}>
                <option value="anthropic">Anthropic (Claude)</option>
                <option value="openai">OpenAI (GPT)</option>
              </select>
            </label>
            <label className="block md:col-span-2">
              <span className="label flex items-center gap-1.5"><Key className="w-3 h-3" /> API key</span>
              <input className="input font-mono text-xs" type="password" placeholder={config.provider === 'anthropic' ? 'sk-ant-…' : 'sk-…'} value={config.apiKey} onChange={e => setApiKey(e.target.value)} />
            </label>
            <label className="block md:col-span-3">
              <span className="label">Model</span>
              <input className="input font-mono text-xs" list="advisor-models" value={config.model} onChange={e => setModel(e.target.value)} />
              <datalist id="advisor-models">
                {(config.provider === 'anthropic' ? ANTHROPIC_MODELS : OPENAI_MODELS).map(m => <option key={m} value={m} />)}
              </datalist>
            </label>
          </div>
          <p className="text-[11px] text-ink-400 mt-3">
            Anthropic calls use the <span className="font-mono">anthropic-dangerous-direct-browser-access</span> header. This exposes your key to any page that can read the Northstar tab — fine for localhost, not safe if you deploy this somewhere public.
          </p>
        </Card>
      )}

      {/* Agent tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {AGENTS.map(a => (
          <button key={a.id} onClick={() => setActiveAgent(a.id)}
            className={`card p-4 text-left card-hover ${activeAgent === a.id ? 'border-north-500/40 bg-north-500/5' : ''}`}>
            <div className="flex items-center gap-2">
              <Sparkles className={`w-4 h-4 ${activeAgent === a.id ? 'text-north-400' : 'text-ink-400'}`} />
              <span className="font-semibold text-ink-100 text-sm">{a.name}</span>
            </div>
            <div className="text-[11px] text-ink-400 mt-1">{a.tagline}</div>
            <div className="text-xs text-ink-300 mt-2 line-clamp-2">{a.blurb}</div>
            <div className="text-[10px] text-ink-500 mt-2 font-mono">{chats[a.id].length} msg</div>
          </button>
        ))}
      </div>

      {/* Chat panel */}
      <Card
        title={agent.name}
        subtitle={agent.tagline}
        actions={
          <Badge tone={config.apiKey ? 'success' : 'warn'}>
            {config.apiKey ? `Connected · ${config.provider}` : 'No API key'}
          </Badge>
        }
      >
        <div className="flex flex-col min-h-[32rem]">
          <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 pr-2 max-h-[60vh]">
            {history.length === 0 && (
              <EmptyState agent={agent.id} onUse={send} />
            )}
            {history.map((m, i) => (
              <Bubble key={i} msg={m} />
            ))}
          </div>

          {err && (
            <div className="mt-3 text-xs text-red-300 bg-red-900/20 border border-red-900/40 rounded-lg p-2">
              {err}
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-ink-800 flex gap-2">
            <textarea
              className="input min-h-[3rem] resize-none flex-1"
              placeholder={config.apiKey ? `Ask the ${agent.name}…` : 'Set an API key first (Settings)'}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
              }}
              disabled={busy}
            />
            <button onClick={() => send()} disabled={busy || !input.trim()} className="btn-primary self-stretch">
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

function EmptyState({ agent, onUse }: { agent: AgentId; onUse: (prompt: string) => void }) {
  const spec = AGENTS.find(a => a.id === agent)!;
  return (
    <div className="text-center py-6">
      <MessageSquare className="w-6 h-6 text-ink-500 mx-auto mb-2" />
      <div className="text-sm text-ink-300 max-w-md mx-auto mb-4">
        {spec.blurb}
      </div>
      <div className="flex flex-wrap gap-1.5 justify-center">
        {spec.suggestedPrompts.map(p => (
          <button key={p} onClick={() => onUse(p)}
            className="chip border-ink-700 bg-ink-900 text-ink-200 hover:border-north-500/40 hover:text-north-200">
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}
