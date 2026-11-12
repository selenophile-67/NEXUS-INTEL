import React, { useState, useEffect, useRef } from 'react';
import { Sidebar, NavTab } from './components/Sidebar';
import { TopNav } from './components/TopNav';
import { OverviewView } from './components/OverviewView';
import { NewResearchView } from './components/NewResearchView';
import { WorkspaceView } from './components/WorkspaceView';
import { ReportsLibraryView } from './components/ReportsLibraryView';
import { MarketIntelligenceView } from './components/MarketIntelligenceView';
import { SourcesEvidenceView } from './components/SourcesEvidenceView';
import { SettingsView } from './components/SettingsView';
import { ThreeIntelligenceGlobe } from './components/ThreeIntelligenceGlobe';
import { MapsIntelligenceView } from './components/MapsIntelligenceView';
import { GeminiChatbotView } from './components/GeminiChatbotView';
import { ResearchProject, ResearchDepth, ReportFormat } from './types';
import { auth, onAuthStateChanged, User } from './lib/firebase';

// Google Maps Tier 1 Quota Defense Listener (as per google-maps-platform skill)
if (typeof window !== 'undefined') {
  (window as any).gm_authFailure = () => {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  };
  const origError = console.error;
  console.error = (...args: unknown[]) => {
    origError.apply(console, args);
    const msg = args.map((a) => String(a)).join(' ');
    if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [projects, setProjects] = useState<ResearchProject[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | undefined>();
  const [isStartingResearch, setIsStartingResearch] = useState(false);
  const [isResearching, setIsResearching] = useState(false);
  const [presetQuery, setPresetQuery] = useState<{ query: string; category: string; depth?: ResearchDepth } | null>(null);
  const [user, setUser] = useState<User | null>(null);

  const activeEventSourceRef = useRef<EventSource | null>(null);

  // Monitor Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Fetch projects from Cloud SQL backend
  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/projects');
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
        if (data.length > 0 && !activeProjectId) {
          setActiveProjectId(data[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    }
  };

  useEffect(() => {
    fetchProjects();
    return () => {
      if (activeEventSourceRef.current) {
        activeEventSourceRef.current.close();
      }
    };
  }, []);

  const activeProject = projects.find(p => p.id === activeProjectId) || projects[0] || null;

  // Real-time SSE Connection Handler
  const connectSSE = (projectId: string) => {
    if (activeEventSourceRef.current) {
      activeEventSourceRef.current.close();
    }

    setIsResearching(true);
    const es = new EventSource(`/api/research/stream?id=${projectId}`);
    activeEventSourceRef.current = es;

    const updateProjectInState = (updater: (prevProject: ResearchProject) => ResearchProject) => {
      setProjects(prev => prev.map(p => p.id === projectId ? updater(p) : p));
    };

    es.addEventListener('stage_update', (e: any) => {
      try {
        const { stageId, status, stage } = JSON.parse(e.data);
        updateProjectInState(p => {
          const updatedStages = (p.stages || []).map(s => s.id === stageId ? { ...s, ...stage, status } : s);
          return { ...p, stages: updatedStages };
        });
      } catch (err) {
        console.error('stage_update parse error:', err);
      }
    });

    es.addEventListener('activity', (e: any) => {
      try {
        const act = JSON.parse(e.data);
        updateProjectInState(p => ({
          ...p,
          activities: [...(p.activities || []), act]
        }));
      } catch (err) {
        console.error('activity parse error:', err);
      }
    });

    es.addEventListener('stats_update', (e: any) => {
      try {
        const stats = JSON.parse(e.data);
        updateProjectInState(p => ({
          ...p,
          stats: { ...p.stats, ...stats }
        }));
      } catch (err) {
        console.error('stats_update parse error:', err);
      }
    });

    es.addEventListener('plan_created', (e: any) => {
      try {
        const plan = JSON.parse(e.data);
        updateProjectInState(p => ({ ...p, plan, status: 'planning' }));
      } catch (err) {
        console.error('plan_created parse error:', err);
      }
    });

    es.addEventListener('sources_updated', (e: any) => {
      try {
        const sources = JSON.parse(e.data);
        updateProjectInState(p => ({ ...p, sources }));
      } catch (err) {
        console.error('sources_updated parse error:', err);
      }
    });

    es.addEventListener('claims_updated', (e: any) => {
      try {
        const claims = JSON.parse(e.data);
        updateProjectInState(p => ({ ...p, claims }));
      } catch (err) {
        console.error('claims_updated parse error:', err);
      }
    });

    es.addEventListener('market_intel_updated', (e: any) => {
      try {
        const marketIntel = JSON.parse(e.data);
        updateProjectInState(p => ({ ...p, marketIntel }));
      } catch (err) {
        console.error('market_intel_updated parse error:', err);
      }
    });

    es.addEventListener('report_completed', (e: any) => {
      try {
        const { project, report } = JSON.parse(e.data);
        updateProjectInState(p => ({
          ...p,
          ...project,
          report,
          status: 'completed',
          completedAt: new Date().toISOString()
        }));
        setIsResearching(false);
        es.close();
      } catch (err) {
        console.error('report_completed parse error:', err);
      }
    });

    es.addEventListener('research_failed', (e: any) => {
      try {
        updateProjectInState(p => ({ ...p, status: 'failed' }));
        setIsResearching(false);
        es.close();
      } catch (err) {
        console.error('research_failed parse error:', err);
      }
    });

    es.onerror = (err) => {
      console.warn('SSE stream error/closed:', err);
    };
  };

  const handleStartResearch = async (params: {
    query: string;
    category: string;
    depth: ResearchDepth;
    outputFormat: ReportFormat;
    geographicScope: string;
    timeRange: string;
    competitorCount: number;
    additionalInstructions: string;
  }) => {
    setIsStartingResearch(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (user) {
        try {
          const token = await user.getIdToken();
          headers['Authorization'] = `Bearer ${token}`;
        } catch {}
      }

      const res = await fetch('/api/research/start', {
        method: 'POST',
        headers,
        body: JSON.stringify(params)
      });

      if (!res.ok) {
        const err = await res.json();
        alert(`Failed to launch research: ${err.error || 'Unknown error'}`);
        setIsStartingResearch(false);
        return;
      }

      const data = await res.json();
      const newProj: ResearchProject = data.project;

      setProjects(prev => [newProj, ...prev]);
      setActiveProjectId(newProj.id);
      setActiveTab('workspace');
      setIsStartingResearch(false);

      connectSSE(newProj.id);
    } catch (err) {
      console.error('Research initialization error:', err);
      setIsStartingResearch(false);
    }
  };

  const handleSelectProject = (projectId: string, tabToOpen: NavTab = 'workspace') => {
    setActiveProjectId(projectId);
    setActiveTab(tabToOpen);
  };

  const handleDeleteProject = async (id: string) => {
    try {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setProjects(prev => prev.filter(p => p.id !== id));
        if (activeProjectId === id) {
          const remaining = projects.filter(p => p.id !== id);
          setActiveProjectId(remaining.length > 0 ? remaining[0].id : undefined);
        }
      }
    } catch (err) {
      console.error('Delete project failed:', err);
    }
  };

  const handleLaunchQueryPreset = (query: string, category: string, depth?: ResearchDepth) => {
    setPresetQuery({ query, category, depth });
    setActiveTab('new_research');
  };

  const handleResetDemos = async () => {
    try {
      const res = await fetch('/api/demo-projects/reset', { method: 'POST' });
      if (res.ok) {
        await fetchProjects();
        alert('Demonstration scenarios reloaded in Cloud SQL.');
      }
    } catch (err) {
      console.error('Failed to reset demos:', err);
    }
  };

  const activeCount = projects.filter(p => p.status !== 'completed' && p.status !== 'failed').length;
  const completedCount = projects.filter(p => p.status === 'completed' && p.report).length;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Collapsible Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        activeResearchCount={activeCount}
        completedReportsCount={completedCount}
        user={user}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-slate-950">
        <TopNav
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          activeProjectTitle={activeProject?.title}
          isResearching={isResearching}
        />

        <main className="flex-1 overflow-y-auto">
          {activeTab === 'overview' && (
            <OverviewView
              projects={projects}
              setActiveTab={setActiveTab}
              onSelectProject={handleSelectProject}
              onLaunchQueryPreset={handleLaunchQueryPreset}
            />
          )}

          {activeTab === 'new_research' && (
            <NewResearchView
              onStartResearch={handleStartResearch}
              initialQuery={presetQuery?.query || ''}
              initialCategory={presetQuery?.category || 'Artificial Intelligence'}
              initialDepth={presetQuery?.depth || 'standard'}
              isStarting={isStartingResearch}
            />
          )}

          {activeTab === 'workspace' && (
            <WorkspaceView
              project={activeProject}
              setActiveTab={setActiveTab}
              onOpenReport={(pId) => handleSelectProject(pId, 'reports')}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsLibraryView
              projects={projects}
              selectedProjectId={activeProjectId}
              onSelectProject={(pId) => setActiveProjectId(pId)}
              onDeleteProject={handleDeleteProject}
              onRerunQuery={(q, c, d) => handleLaunchQueryPreset(q, c, d)}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'market_intel' && (
            <MarketIntelligenceView
              projects={projects}
              selectedProjectId={activeProjectId}
              onSelectProject={(pId) => setActiveProjectId(pId)}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'three_globe' && (
            <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-4">
              <ThreeIntelligenceGlobe />
            </div>
          )}

          {activeTab === 'maps' && (
            <MapsIntelligenceView />
          )}

          {activeTab === 'chatbot' && (
            <GeminiChatbotView />
          )}

          {activeTab === 'sources' && (
            <SourcesEvidenceView
              projects={projects}
              selectedProjectId={activeProjectId}
              onSelectProject={(pId) => setActiveProjectId(pId)}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              onResetDemos={handleResetDemos}
            />
          )}
        </main>
      </div>
    </div>
  );
}
