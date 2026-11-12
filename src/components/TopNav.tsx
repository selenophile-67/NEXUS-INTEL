import React from 'react';
import { PlusCircle, Search, Radio, Sparkles } from 'lucide-react';
import { NavTab } from './Sidebar';

interface TopNavProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  activeProjectTitle?: string;
  isResearching: boolean;
  onOpenQuickSearch?: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  setActiveTab,
  activeProjectTitle,
  isResearching,
}) => {
  const getTabBreadcrumb = () => {
    switch (activeTab) {
      case 'overview': return 'Overview Dashboard';
      case 'new_research': return 'Autonomous Query Studio';
      case 'workspace': return 'Live Agent Workspace';
      case 'reports': return 'Intelligence Reports Library';
      case 'market_intel': return 'Market Intelligence Analysis';
      case 'three_globe': return '3D Orbital Intelligence Matrix';
      case 'maps': return 'Geospatial Facility Mapping';
      case 'chatbot': return 'Multi-Model Gemini Partner';
      case 'sources': return 'Source & Evidence Explorer';
      case 'settings': return 'System Engine Configuration';
      default: return 'Research Terminal';
    }
  };

  return (
    <header className="h-16 px-6 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md flex items-center justify-between gap-8 shrink-0 z-20">
      {/* Zone 1: Contextual Breadcrumb & Title */}
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-sm font-semibold text-slate-200 tracking-tight whitespace-nowrap shrink-0">
          NEXUS INTEL
        </span>
        <span className="text-slate-600 font-mono text-sm" aria-hidden="true">/</span>
        <span className="text-sm text-cyan-400 font-medium truncate">
          {getTabBreadcrumb()}
        </span>
        {activeProjectTitle && activeTab === 'workspace' && (
          <>
            <span className="text-slate-600 font-mono text-sm hidden md:inline" aria-hidden="true">/</span>
            <span className="text-xs text-slate-400 font-mono truncate max-w-xs hidden md:inline">
              {activeProjectTitle}
            </span>
          </>
        )}
      </div>

      {/* Zone 2: Status Indicator / Live Research Link */}
      <div className="hidden lg:flex items-center gap-4 text-xs font-mono text-slate-400">
        {isResearching ? (
          <button
            onClick={() => setActiveTab('workspace')}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/70 border border-cyan-800/80 text-cyan-300 hover:bg-cyan-900/60 transition-colors cursor-pointer"
          >
            <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>Agent Active & Investigating Live</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 text-slate-400">
            <span>Live Grounding:</span>
            <span className="text-emerald-400 font-medium">Search & Maps Active</span>
            <span aria-hidden="true">·</span>
            <span>Database:</span>
            <span className="text-cyan-400 font-medium">PostgreSQL (Cloud SQL)</span>
          </div>
        )}
      </div>

      {/* Zone 3: 1 Primary Action */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={() => setActiveTab('new_research')}
          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 rounded-lg shadow-md shadow-cyan-900/30 transition-all hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Investigation</span>
        </button>
      </div>
    </header>
  );
};
