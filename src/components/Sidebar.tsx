import React from 'react';
import { 
  LayoutDashboard, 
  SearchCode, 
  Terminal, 
  FileText, 
  TrendingUp, 
  Database, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck,
  Cpu,
  Rotate3d,
  MapPin,
  Bot,
  LogIn,
  LogOut,
  User as UserIcon
} from 'lucide-react';
import { User, signInWithPopup, signOut, googleAuthProvider, auth } from '../lib/firebase';

export type NavTab = 
  | 'overview' 
  | 'new_research' 
  | 'workspace' 
  | 'reports' 
  | 'market_intel' 
  | 'three_globe'
  | 'maps'
  | 'chatbot'
  | 'sources' 
  | 'settings';

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  activeResearchCount: number;
  completedReportsCount: number;
  user: User | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isCollapsed,
  setIsCollapsed,
  activeResearchCount,
  completedReportsCount,
  user,
}) => {
  const navItems = [
    { id: 'overview' as NavTab, label: 'Overview', icon: LayoutDashboard },
    { id: 'new_research' as NavTab, label: 'New Research', icon: SearchCode, highlight: true },
    { 
      id: 'workspace' as NavTab, 
      label: 'Research Workspace', 
      icon: Terminal, 
      badge: activeResearchCount > 0 ? `${activeResearchCount} Active` : undefined,
      badgeColor: 'text-cyan-400 bg-cyan-950/60 border border-cyan-800/60'
    },
    { 
      id: 'reports' as NavTab, 
      label: 'Reports Library', 
      icon: FileText, 
      badge: completedReportsCount > 0 ? `${completedReportsCount}` : undefined,
      badgeColor: 'text-slate-400 bg-slate-800'
    },
    { id: 'market_intel' as NavTab, label: 'Market Intelligence', icon: TrendingUp },
    { id: 'three_globe' as NavTab, label: '3D Orbital Matrix', icon: Rotate3d },
    { id: 'maps' as NavTab, label: 'Geospatial Maps', icon: MapPin },
    { id: 'chatbot' as NavTab, label: 'Gemini AI Partner', icon: Bot },
    { id: 'sources' as NavTab, label: 'Sources & Evidence', icon: Database },
    { id: 'settings' as NavTab, label: 'Settings', icon: Settings },
  ];

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err) {
      console.error('Google Sign-In failed:', err);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Sign-Out failed:', err);
    }
  };

  return (
    <aside 
      className={`relative flex flex-col border-r border-slate-800/80 bg-slate-950/95 backdrop-blur-md transition-all duration-300 z-30 select-none ${
        isCollapsed ? 'w-18' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-slate-800/80">
        <div 
          onClick={() => setActiveTab('overview')} 
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-500/40 transition-all">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-bold text-base tracking-wider text-slate-100 font-sans flex items-center gap-1.5">
                NEXUS<span className="text-cyan-400">INTEL</span>
              </span>
              <span className="text-[10px] uppercase tracking-widest text-slate-400 font-mono -mt-0.5">
                Autonomous Intelligence
              </span>
            </div>
          )}
        </div>

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors cursor-pointer"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all group relative cursor-pointer ${
                isActive
                  ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              } ${item.highlight && !isActive ? 'hover:text-cyan-300' : ''}`}
            >
              <Icon 
                className={`w-4 h-4 shrink-0 transition-colors ${
                  isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-200'
                }`} 
              />
              {!isCollapsed && (
                <div className="flex-1 flex items-center justify-between text-left truncate">
                  <span className="truncate">{item.label}</span>
                  {item.badge && (
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${item.badgeColor || 'bg-slate-800 text-slate-300'}`}>
                      {item.badge}
                    </span>
                  )}
                </div>
              )}

              {isCollapsed && (
                <div className="absolute left-full ml-3 px-2.5 py-1 bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-md shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                  {item.label}
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* Cloud SQL & Firebase Auth User Bar */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/60 space-y-2">
        {/* User Card */}
        {user ? (
          <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-900/60 border border-slate-800/80">
            <div className="flex items-center gap-2.5 min-w-0">
              {user.photoURL ? (
                <img src={user.photoURL} alt="Avatar" className="w-7 h-7 rounded-full object-cover shrink-0 border border-cyan-500/40" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-cyan-900/60 border border-cyan-700 flex items-center justify-center text-xs font-bold text-cyan-300 shrink-0">
                  {user.email?.[0].toUpperCase() || 'U'}
                </div>
              )}
              {!isCollapsed && (
                <div className="flex flex-col truncate">
                  <span className="text-xs font-semibold text-slate-200 truncate">
                    {user.displayName || user.email?.split('@')[0]}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-mono truncate">
                    Postgres Synced
                  </span>
                </div>
              )}
            </div>

            {!isCollapsed && (
              <button
                onClick={handleSignOut}
                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800/60 rounded transition-colors cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          <div>
            {!isCollapsed ? (
              <button
                onClick={handleSignIn}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-lg text-xs font-semibold shadow-md transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign in with Google</span>
              </button>
            ) : (
              <button
                onClick={handleSignIn}
                className="w-full flex justify-center p-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
                title="Sign in with Google"
              >
                <LogIn className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Database & System Indicators */}
        {!isCollapsed && (
          <div className="px-2 pt-1 flex items-center justify-between text-[10px] font-mono text-slate-400">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-cyan-400" />
              Cloud SQL + Firebase
            </span>
            <span className="text-emerald-400">Online</span>
          </div>
        )}
      </div>
    </aside>
  );
};
