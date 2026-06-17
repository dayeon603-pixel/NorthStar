import { create } from 'zustand';
import type { AdvisorConfig, AgentId, ChatMessage, Provider } from '../lib/advisor';

const LS_KEY = 'northstar-advisor:v1';

interface AdvisorState {
  config: AdvisorConfig;
  chats: Record<AgentId, ChatMessage[]>;
  collegeChats: Record<string, ChatMessage[]>;       // keyed by college id
  activeAgent: AgentId;

  setProvider: (p: Provider) => void;
  setApiKey: (k: string) => void;
  setModel: (m: string) => void;
  setActiveAgent: (id: AgentId) => void;
  pushMessage: (agent: AgentId, m: ChatMessage) => void;
  appendToLast: (agent: AgentId, text: string) => void;
  clearChat: (agent: AgentId) => void;

  pushCollegeMessage: (collegeId: string, m: ChatMessage) => void;
  appendToLastCollege: (collegeId: string, text: string) => void;
  clearCollegeChat: (collegeId: string) => void;

  clearAll: () => void;
}

const DEFAULT_CONFIG: AdvisorConfig = {
  provider: 'anthropic',
  apiKey: '',
  model: 'claude-sonnet-4-5',
};

const EMPTY_CHATS: Record<AgentId, ChatMessage[]> = {
  strategy: [], narrative: [], opportunity: [], academic: [],
};

function load(): Partial<AdvisorState> | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
function save(s: { config: AdvisorConfig; chats: Record<AgentId, ChatMessage[]>; activeAgent: AgentId }) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch { /* noop */ }
}

export const useAdvisor = create<AdvisorState>((set, get) => {
  const saved = load();
  const initial = {
    config: { ...DEFAULT_CONFIG, ...(saved?.config ?? {}) },
    chats: { ...EMPTY_CHATS, ...(saved?.chats ?? {}) },
    collegeChats: (saved as any)?.collegeChats ?? {},
    activeAgent: saved?.activeAgent ?? 'strategy' as AgentId,
  };

  const persist = () => save({
    config: get().config,
    chats: get().chats,
    collegeChats: get().collegeChats,
    activeAgent: get().activeAgent,
  } as any);

  return {
    ...initial,
    setProvider: (p) => { set(s => ({ config: { ...s.config, provider: p } })); persist(); },
    setApiKey:   (k) => { set(s => ({ config: { ...s.config, apiKey: k } }));   persist(); },
    setModel:    (m) => { set(s => ({ config: { ...s.config, model: m } }));    persist(); },
    setActiveAgent: (id) => { set({ activeAgent: id }); persist(); },
    pushMessage: (agent, m) => {
      set(s => ({ chats: { ...s.chats, [agent]: [...s.chats[agent], m] } }));
      persist();
    },
    appendToLast: (agent, text) => {
      set(s => {
        const list = s.chats[agent];
        if (!list.length) return s;
        const last = list[list.length - 1];
        if (last.role !== 'assistant') return s;
        const updated = [...list.slice(0, -1), { ...last, content: last.content + text }];
        return { chats: { ...s.chats, [agent]: updated } };
      });
      persist();
    },
    clearChat: (agent) => { set(s => ({ chats: { ...s.chats, [agent]: [] } })); persist(); },

    pushCollegeMessage: (collegeId, m) => {
      set(s => {
        const prev = s.collegeChats[collegeId] ?? [];
        return { collegeChats: { ...s.collegeChats, [collegeId]: [...prev, m] } };
      });
      persist();
    },
    appendToLastCollege: (collegeId, text) => {
      set(s => {
        const prev = s.collegeChats[collegeId] ?? [];
        if (!prev.length) return s;
        const last = prev[prev.length - 1];
        if (last.role !== 'assistant') return s;
        const updated = [...prev.slice(0, -1), { ...last, content: last.content + text }];
        return { collegeChats: { ...s.collegeChats, [collegeId]: updated } };
      });
      persist();
    },
    clearCollegeChat: (collegeId) => {
      set(s => {
        const next = { ...s.collegeChats };
        delete next[collegeId];
        return { collegeChats: next };
      });
      persist();
    },
    clearAll: () => { set({ chats: { ...EMPTY_CHATS }, collegeChats: {} }); persist(); },
  };
});
