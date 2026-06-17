import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, User, Activity as ActivityIcon, Trophy, Sparkles,
  Building2, Target, FolderGit2, Network, MessageSquare, Star,
} from 'lucide-react';
import { useStore } from '../store/useStore';

const NAV = [
  { to: '/',              label: 'Dashboard',     icon: LayoutDashboard },
  { to: '/profile',       label: 'Profile',       icon: User },
  { to: '/activities',    label: 'Activities',    icon: ActivityIcon },
  { to: '/awards',        label: 'Awards',        icon: Trophy },
  { to: '/skills',        label: 'Skills',        icon: Sparkles },
  { to: '/colleges',      label: 'Colleges',      icon: Building2 },
  { to: '/opportunities', label: 'Opportunities', icon: Target },
  { to: '/portfolio',     label: 'Portfolio',     icon: FolderGit2 },
  { to: '/narrative',     label: 'Narrative',     icon: Network },
  { to: '/advisor',       label: 'AI Advisor',    icon: MessageSquare },
] as const;

export default function Sidebar() {
  const profile = useStore(s => s.profile);
  return (
    <aside className="w-64 shrink-0 border-r border-ink-800 bg-ink-950/60 backdrop-blur-sm sticky top-0 h-screen flex flex-col">
      <div className="px-5 py-6 border-b border-ink-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-north-500/15 border border-north-500/30 flex items-center justify-center">
            <Star className="w-4 h-4 text-north-400 fill-north-400" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight">Northstar OS</div>
            <div className="text-[10px] uppercase tracking-wider text-ink-400">v0.1 · personal</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition
               ${isActive
                 ? 'bg-north-500/10 text-north-200 border border-north-500/20'
                 : 'text-ink-200 hover:bg-ink-800/70 border border-transparent'}`
            }
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-5 py-4 border-t border-ink-800">
        <div className="text-xs text-ink-300">{profile.fullName}</div>
        <div className="text-[11px] text-ink-400">Grade {profile.grade} · Class of {profile.graduationYear}</div>
      </div>
    </aside>
  );
}
