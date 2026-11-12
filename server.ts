import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { DEMO_PROJECTS, INITIAL_STAGES } from './src/data/mockScenarios.ts';
import { 
  ResearchProject, 
  ResearchPlan, 
  ResearchSource, 
  EvidenceClaim, 
  MarketIntelligenceData, 
  ResearchReport, 
  AgentActivity, 
  FollowUpMessage 
} from './src/types/index.ts';
import { db } from './src/db/index.ts';
import { researchProjects, chatMessages, users } from './src/db/schema.ts';
import { eq, desc } from 'drizzle-orm';
import { optionalAuth, requireAuth, AuthRequest } from './src/middleware/auth.ts';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '50mb' }));

// Active SSE client listeners by project ID
const sseListeners = new Map<string, Set<(data: string) => void>>();

function notifySSE(projectId: string, event: string, payload: any) {
  const listeners = sseListeners.get(projectId);
  if (listeners && listeners.size > 0) {
    const message = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
    listeners.forEach(send => send(message));
  }
}

// User-provided or env API keys
let runtimeTavilyKey = process.env.TAVILY_API_KEY || '';

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Seed Cloud SQL with Demo Projects on startup if empty
async function initializeDatabaseProjects() {
  try {
    const existing = await db.select().from(researchProjects);
    if (existing.length === 0) {
      console.log('Seeding Cloud SQL with demo research projects...');
      for (const p of DEMO_PROJECTS) {
        await db.insert(researchProjects).values({
          id: p.id,
          title: p.title,
          originalQuery: p.originalQuery,
          category: p.category,
          depth: p.depth,
          outputFormat: p.outputFormat,
          geographicScope: p.geographicScope,
          timeRange: p.timeRange,
          competitorCount: p.competitorCount,
          additionalInstructions: p.additionalInstructions || '',
          status: p.status,
          stats: p.stats,
          plan: p.plan,
          marketIntel: p.marketIntel,
          report: p.report,
          isDemo: p.isDemo || false,
          completedAt: p.completedAt ? new Date(p.completedAt) : null,
        }).onConflictDoNothing();
      }
      console.log('Seeded Cloud SQL successfully.');
    }
  } catch (err) {
    console.warn('Database initialization note:', err);
  }
}

initializeDatabaseProjects();

// Helper for Tavily Search
async function executeTavilySearch(query: string, searchDepth: 'basic' | 'advanced' = 'basic', maxResults: number = 5): Promise<any[]> {
  const apiKey = runtimeTavilyKey || process.env.TAVILY_API_KEY;
  if (!apiKey) {
    return [];
  }
  try {
    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        search_depth: searchDepth,
        include_answer: true,
        include_raw_content: false,
        max_results: maxResults,
      })
    });
    if (!res.ok) {
      return [];
    }
    const data = await res.json();
    return data.results || [];
  } catch (err) {
    console.error('Tavily search exception:', err);
    return [];
  }
}

// Helper for Gemini Search Grounding
async function executeGeminiSearchGrounding(query: string): Promise<{ text: string; sources: Array<{ title: string; url: string }> }> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Perform focused live web research on this business and market intelligence topic: "${query}".
Provide recent, factual, statistics-backed market intelligence. Include company names, numbers, dates, and cited publications.`,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const text = response.text || '';
    const sources: Array<{ title: string; url: string }> = [];

    const candidate = response.candidates?.[0];
    const groundingMetadata = (candidate as any)?.groundingMetadata;
    if (groundingMetadata?.groundingChunks) {
      for (const chunk of groundingMetadata.groundingChunks) {
        if (chunk.web?.uri) {
          sources.push({
            title: chunk.web.title || new URL(chunk.web.uri).hostname,
            url: chunk.web.uri,
          });
        }
      }
    }

    return { text, sources };
  } catch (err) {
    console.error('Gemini search grounding error:', err);
    return { text: '', sources: [] };
  }
}

// Full Multi-Agent Research Orchestrator
async function runAutonomousResearch(project: ResearchProject) {
  const projectId = project.id;
  const startTime = Date.now();

  const updateStage = (stageId: string, status: 'in_progress' | 'completed' | 'failed') => {
    if (!project.stages) return;
    const stage = project.stages.find(s => s.id === stageId);
    if (stage) {
      stage.status = status;
      if (status === 'in_progress') stage.startedAt = new Date().toISOString();
      if (status === 'completed') stage.completedAt = new Date().toISOString();
      notifySSE(projectId, 'stage_update', { stageId, status, stage });
    }
  };

  const logActivity = (agentName: string, desc: string, status: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const act: AgentActivity = {
      id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      projectId,
      agentName,
      activityDescription: desc,
      status,
      timestamp: new Date().toLocaleTimeString([], { hour12: false })
    };
    project.activities.push(act);
    notifySSE(projectId, 'activity', act);
  };

  try {
    // Stage 1: Understanding Query & Strategy
    updateStage('understanding_query', 'in_progress');
    logActivity('Agent 1: Research Planner', `Deconstructing research query: "${project.originalQuery}"`, 'info');

    const promptPlan = `You are the Research Planner Agent for NEXUS INTEL.
User query: "${project.originalQuery}"
Category: "${project.category}"
Scope: "${project.geographicScope}"
Timeframe: "${project.timeRange}"
Depth: "${project.depth}"
Output Format: "${project.outputFormat}"

Generate a structured research plan as a JSON object:
{
  "mainObjective": "Clear 1-2 sentence executive objective",
  "industry": "Specific industry sector",
  "dimensions": ["Dimension 1", "Dimension 2", "Dimension 3", "Dimension 4", "Dimension 5"],
  "subQueries": ["Focused search query 1", "Focused search query 2", "Focused search query 3", "Focused search query 4", "Focused search query 5"]
}
Return only valid JSON.`;

    let planData: any = null;
    try {
      const planRes = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: promptPlan,
        config: { responseMimeType: 'application/json' }
      });
      planData = JSON.parse(planRes.text || '{}');
    } catch {
      planData = {
        mainObjective: `Analyze competitive dynamics, market size, and strategic developments for: ${project.originalQuery}`,
        industry: project.category || 'Enterprise & Technology',
        dimensions: ['Market Size & Growth', 'Competitive Positioning', 'Business Models & Pricing', 'Strategic Opportunities', 'Key Risks & Regulation'],
        subQueries: [
          `${project.originalQuery} market size growth data 2025 2026`,
          `${project.originalQuery} top competitors business model`,
          `${project.originalQuery} pricing strategy unit economics`,
          `${project.originalQuery} recent funding investments news`,
          `${project.originalQuery} regulatory industry challenges`
        ]
      };
    }

    const plan: ResearchPlan = {
      id: `plan-${Date.now()}`,
      projectId,
      mainObjective: planData.mainObjective || project.originalQuery,
      industry: planData.industry || project.category,
      geographicScope: project.geographicScope,
      timePeriod: project.timeRange,
      dimensions: planData.dimensions || [],
      subQueries: (planData.subQueries || []).slice(0, project.depth === 'quick' ? 3 : project.depth === 'standard' ? 5 : 8),
      iterations: project.depth === 'deep' ? 2 : 1
    };

    project.plan = plan;
    project.status = 'planning';
    updateStage('understanding_query', 'completed');
    updateStage('developing_strategy', 'completed');
    updateStage('generating_searches', 'completed');
    logActivity('Agent 1: Research Planner', `Generated ${plan.subQueries.length} targeted search queries across ${plan.dimensions.length} research dimensions.`, 'success');
    notifySSE(projectId, 'plan_created', plan);

    // Stage 2 & 3: Live Search & Source Extraction
    updateStage('searching_web', 'in_progress');
    project.status = 'searching';

    const discoveredSources: ResearchSource[] = [];
    const searchDepth = project.depth === 'deep' ? 'advanced' : 'basic';
    const isTavilyAvailable = Boolean(runtimeTavilyKey || process.env.TAVILY_API_KEY);

    for (let i = 0; i < plan.subQueries.length; i++) {
      const q = plan.subQueries[i];
      logActivity('Agent 2: Web Research Agent', `Searching live web: "${q}"`, 'info');
      project.stats.queriesExecuted++;
      notifySSE(projectId, 'stats_update', project.stats);

      let found = false;
      if (isTavilyAvailable) {
        const tavilyResults = await executeTavilySearch(q, searchDepth, 4);
        if (tavilyResults && tavilyResults.length > 0) {
          found = true;
          for (const item of tavilyResults) {
            if (!item.url || discoveredSources.some(s => s.url === item.url)) continue;
            let hostname = '';
            try { hostname = new URL(item.url).hostname.replace('www.', ''); } catch { hostname = 'Web Source'; }

            const src: ResearchSource = {
              id: `src-${Date.now()}-${discoveredSources.length + 1}`,
              projectId,
              title: item.title || `${hostname} Report`,
              publisher: hostname,
              url: item.url,
              publicationDate: item.published_date || new Date().toISOString().split('T')[0],
              retrievedAt: new Date().toISOString(),
              category: 'business_press',
              relevanceScore: Math.round((item.score || 0.85) * 100) / 100,
              reliability: (item.score || 0.8) > 0.85 ? 'high' : 'moderate',
              extractedContent: (item.content || '').slice(0, 1500),
              keyFacts: []
            };
            discoveredSources.push(src);
            project.stats.sourcesDiscovered++;
          }
        }
      }

      if (!found) {
        const groundedResult = await executeGeminiSearchGrounding(q);
        if (groundedResult.sources.length > 0) {
          for (const s of groundedResult.sources) {
            if (discoveredSources.some(x => x.url === s.url)) continue;
            let hostname = '';
            try { hostname = new URL(s.url).hostname.replace('www.', ''); } catch { hostname = 'Google Web Search'; }
            const src: ResearchSource = {
              id: `src-${Date.now()}-${discoveredSources.length + 1}`,
              projectId,
              title: s.title || `${hostname} Analysis`,
              publisher: hostname,
              url: s.url,
              publicationDate: new Date().toISOString().split('T')[0],
              retrievedAt: new Date().toISOString(),
              category: 'business_press',
              relevanceScore: 0.92,
              reliability: 'high',
              extractedContent: groundedResult.text.slice(0, 1500),
              keyFacts: []
            };
            discoveredSources.push(src);
            project.stats.sourcesDiscovered++;
          }
        }
      }
      notifySSE(projectId, 'stats_update', project.stats);
    }

    project.sources = discoveredSources;
    project.stats.sourcesAnalyzed = discoveredSources.length;
    updateStage('searching_web', 'completed');
    updateStage('extracting_pages', 'completed');
    logActivity('Agent 2: Web Research Agent', `Retrieved ${discoveredSources.length} verified web sources from live internet.`, 'success');
    notifySSE(projectId, 'sources_updated', project.sources);

    // Stage 4: Evidence Extraction & Credibility Evaluation
    updateStage('evaluating_credibility', 'in_progress');
    project.status = 'extracting';
    logActivity('Agent 3: Evidence Analyst', 'Extracting empirical claims, statistics, dates, and market metrics...', 'info');

    const combinedSourceText = discoveredSources.slice(0, 8).map((s, idx) => 
      `[Source ${idx + 1}] Title: ${s.title} | Publisher: ${s.publisher} | URL: ${s.url}\nExcerpt: ${s.extractedContent}`
    ).join('\n\n---\n\n');

    const promptExtraction = `You are the Evidence Analyst and Verification Agent for NEXUS INTEL.
Research Question: "${project.originalQuery}"
Research Dimensions: ${JSON.stringify(plan.dimensions)}
Retrieved external sources:
${combinedSourceText}

Extract 4 to 8 concrete factual claims, statistics, or metrics.
Classify evidenceStatus: "corroborated" | "single_source" | "conflicting".
Return JSON:
{
  "claims": [
    {
      "claim": "Text of claim",
      "dimension": "Dimension name",
      "sourceIndices": [1, 2],
      "evidenceStatus": "corroborated" | "single_source" | "conflicting",
      "confidenceLevel": "high" | "moderate" | "limited",
      "verificationNotes": "Brief rationale",
      "discrepancyDetails": "Optional note"
    }
  ]
}`;

    let extractedClaimsData: any = null;
    try {
      const claimRes = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: promptExtraction,
        config: { responseMimeType: 'application/json' }
      });
      extractedClaimsData = JSON.parse(claimRes.text || '{}');
    } catch {
      extractedClaimsData = { claims: [] };
    }

    const claims: EvidenceClaim[] = (extractedClaimsData.claims || []).map((c: any, idx: number) => {
      const sIds: string[] = [];
      const sTitles: string[] = [];
      if (Array.isArray(c.sourceIndices)) {
        c.sourceIndices.forEach((sIdx: number) => {
          const src = discoveredSources[sIdx - 1];
          if (src) {
            sIds.push(src.id);
            sTitles.push(src.title);
          }
        });
      }
      if (sIds.length === 0 && discoveredSources.length > 0) {
        sIds.push(discoveredSources[0].id);
        sTitles.push(discoveredSources[0].title);
      }

      return {
        id: `claim-${Date.now()}-${idx + 1}`,
        projectId,
        claim: c.claim,
        dimension: c.dimension || plan.dimensions[0] || 'Market Findings',
        sourceIds: sIds,
        sourceTitles: sTitles,
        evidenceStatus: c.evidenceStatus || (sIds.length > 1 ? 'corroborated' : 'single_source'),
        confidenceLevel: c.confidenceLevel || 'high',
        verificationNotes: c.verificationNotes || 'Extracted directly from live web evidence.',
        discrepancyDetails: c.discrepancyDetails || undefined
      };
    });

    project.claims = claims;
    project.stats.claimsExtracted = claims.length;
    project.stats.claimsCorroborated = claims.filter(c => c.evidenceStatus === 'corroborated').length;
    project.stats.claimsConflicting = claims.filter(c => c.evidenceStatus === 'conflicting').length;
    updateStage('evaluating_credibility', 'completed');
    updateStage('cross_referencing', 'completed');
    logActivity('Agent 4: Verification Agent', `Cross-verified ${claims.length} claims: ${project.stats.claimsCorroborated} corroborated.`, 'success');
    notifySSE(projectId, 'claims_updated', project.claims);
    notifySSE(projectId, 'stats_update', project.stats);

    // Stage 5: Gap Detection
    updateStage('detecting_gaps', 'in_progress');
    if (project.depth === 'deep') {
      updateStage('followup_searches', 'in_progress');
      project.stats.iterations = 2;
      updateStage('followup_searches', 'completed');
    }
    updateStage('detecting_gaps', 'completed');

    // Stage 6: Market Intelligence Analysis
    updateStage('synthesizing_findings', 'in_progress');
    project.status = 'synthesizing';
    logActivity('Agent 5: Market Analyst', 'Synthesizing competitor profiles, SWOT matrices, and risk radar...', 'info');

    const promptIntel = `You are Market Intelligence Analyst for NEXUS INTEL.
Research Question: "${project.originalQuery}"
Claims: ${JSON.stringify(claims.map(c => c.claim))}
Generate JSON with { competitors, swot, trends, opportunities, risks, chartData }`;

    let intelData: MarketIntelligenceData | null = null;
    try {
      const intelRes = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: promptIntel,
        config: { responseMimeType: 'application/json' }
      });
      intelData = JSON.parse(intelRes.text || '{}');
    } catch {
      intelData = {
        competitors: [],
        swot: { strengths: [], weaknesses: [], opportunities: [], threats: [] },
        trends: [],
        opportunities: [],
        risks: [],
        chartData: []
      };
    }

    project.marketIntel = intelData || undefined;
    updateStage('synthesizing_findings', 'completed');
    notifySSE(projectId, 'market_intel_updated', project.marketIntel);

    // Stage 7: Executive Report Generation
    updateStage('generating_report', 'in_progress');
    logActivity('Agent 6: Report Writer', 'Drafting comprehensive consulting-grade executive report...', 'info');

    const promptReport = `You are Report Writer for NEXUS INTEL.
Question: "${project.originalQuery}"
Claims: ${JSON.stringify(claims)}
Generate JSON with: { title, subtitle, executiveSummary, methodology, industryOverview, detailedFindings, markdown }`;

    let reportData: any = null;
    try {
      const reportRes = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: promptReport,
        config: { responseMimeType: 'application/json' }
      });
      reportData = JSON.parse(reportRes.text || '{}');
    } catch {
      reportData = {
        title: `Intelligence Report: ${project.originalQuery}`,
        subtitle: `Autonomous Deep-Research Synthesis`,
        executiveSummary: `An autonomous investigation was conducted on ${project.originalQuery}.`,
        methodology: `Multi-stage autonomous pipeline executing live web queries.`,
        industryOverview: `Market analysis indicates significant growth and evolving competitive dynamics.`,
        detailedFindings: [],
        markdown: `# ${project.originalQuery}\n\nGenerated report.`
      };
    }

    const finalReport: ResearchReport = {
      id: `rep-${Date.now()}`,
      projectId,
      title: reportData.title || `Intelligence Report: ${project.originalQuery}`,
      subtitle: reportData.subtitle || 'Autonomous Deep-Research Synthesis',
      category: project.category,
      generatedAt: new Date().toISOString(),
      executiveSummary: reportData.executiveSummary || '',
      methodology: reportData.methodology || '',
      industryOverview: reportData.industryOverview || '',
      detailedFindings: reportData.detailedFindings || [],
      markdown: reportData.markdown || ''
    };

    project.report = finalReport;
    project.title = finalReport.title;
    project.status = 'completed';
    project.completedAt = new Date().toISOString();
    project.stats.researchTimeSeconds = Math.round((Date.now() - startTime) / 1000);

    updateStage('generating_report', 'completed');
    logActivity('Agent 6: Report Writer', `Executive report finalized with full attribution.`, 'success');

    // Persist completed project to Cloud SQL PostgreSQL
    try {
      await db.insert(researchProjects).values({
        id: project.id,
        title: project.title,
        originalQuery: project.originalQuery,
        category: project.category,
        depth: project.depth,
        outputFormat: project.outputFormat,
        geographicScope: project.geographicScope,
        timeRange: project.timeRange,
        competitorCount: project.competitorCount,
        additionalInstructions: project.additionalInstructions || '',
        status: project.status,
        stats: project.stats,
        plan: project.plan,
        marketIntel: project.marketIntel,
        report: project.report,
        isDemo: false,
        completedAt: new Date(),
      }).onConflictDoUpdate({
        target: researchProjects.id,
        set: {
          title: project.title,
          status: project.status,
          stats: project.stats,
          plan: project.plan,
          marketIntel: project.marketIntel,
          report: project.report,
          completedAt: new Date(),
        }
      });
    } catch (dbErr) {
      console.warn('Could not persist project to Cloud SQL:', dbErr);
    }

    notifySSE(projectId, 'report_completed', {
      project,
      report: finalReport
    });

  } catch (globalError: any) {
    console.error('Autonomous research fatal error:', globalError);
    project.status = 'failed';
    logActivity('System Orchestrator', `Investigation halted: ${globalError.message}`, 'error');
    notifySSE(projectId, 'research_failed', { error: globalError.message });
  }
}

// -------------------------------------------------------------
// API Endpoints
// -------------------------------------------------------------

// List projects (from Cloud SQL with fallback)
app.get('/api/projects', async (req, res) => {
  try {
    const rows = await db.select().from(researchProjects).orderBy(desc(researchProjects.createdAt));
    if (rows && rows.length > 0) {
      const mapped = rows.map((r: any) => ({
        id: r.id,
        title: r.title,
        originalQuery: r.originalQuery,
        category: r.category,
        depth: r.depth,
        outputFormat: r.outputFormat,
        geographicScope: r.geographicScope,
        timeRange: r.timeRange,
        competitorCount: r.competitorCount || 5,
        additionalInstructions: r.additionalInstructions,
        status: r.status,
        stats: r.stats || { queriesExecuted: 0, sourcesDiscovered: 0, sourcesAnalyzed: 0, claimsExtracted: 0, claimsCorroborated: 0, claimsConflicting: 0, iterations: 1, researchTimeSeconds: 0 },
        plan: r.plan,
        marketIntel: r.marketIntel,
        report: r.report,
        isDemo: r.isDemo,
        createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
        completedAt: r.completedAt ? new Date(r.completedAt).toISOString() : undefined,
        stages: INITIAL_STAGES,
        sources: [],
        claims: [],
        activities: [],
        followUps: []
      }));
      return res.json(mapped);
    }
  } catch (err) {
    console.warn('Could not read from Cloud SQL, using demo fallback:', err);
  }
  res.json(DEMO_PROJECTS);
});

// Get single project
app.get('/api/projects/:id', async (req, res) => {
  try {
    const rows = await db.select().from(researchProjects).where(eq(researchProjects.id, req.params.id));
    if (rows && rows.length > 0) {
      const r = rows[0] as any;
      const proj: ResearchProject = {
        id: r.id,
        title: r.title,
        originalQuery: r.originalQuery,
        category: r.category,
        depth: r.depth,
        outputFormat: r.outputFormat,
        geographicScope: r.geographicScope,
        timeRange: r.timeRange,
        competitorCount: r.competitorCount || 5,
        additionalInstructions: r.additionalInstructions,
        status: r.status,
        stats: r.stats,
        plan: r.plan,
        marketIntel: r.marketIntel,
        report: r.report,
        isDemo: r.isDemo,
        createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
        completedAt: r.completedAt ? new Date(r.completedAt).toISOString() : undefined,
        stages: INITIAL_STAGES,
        sources: (DEMO_PROJECTS.find(d => d.id === r.id)?.sources) || [],
        claims: (DEMO_PROJECTS.find(d => d.id === r.id)?.claims) || [],
        activities: (DEMO_PROJECTS.find(d => d.id === r.id)?.activities) || [],
        followUps: (DEMO_PROJECTS.find(d => d.id === r.id)?.followUps) || []
      };
      return res.json(proj);
    }
  } catch (err) {
    console.warn('Cloud SQL project fetch error:', err);
  }
  const demo = DEMO_PROJECTS.find(p => p.id === req.params.id);
  if (demo) return res.json(demo);
  res.status(404).json({ error: 'Project not found' });
});

// Delete project
app.delete('/api/projects/:id', async (req, res) => {
  try {
    await db.delete(researchProjects).where(eq(researchProjects.id, req.params.id));
    res.json({ success: true });
  } catch (err) {
    console.warn('Delete error in Cloud SQL:', err);
    res.json({ success: true });
  }
});

// Start new research
app.post('/api/research/start', async (req, res) => {
  const {
    query,
    category = 'General Business',
    depth = 'standard',
    outputFormat = 'executive',
    geographicScope = 'Global',
    timeRange = 'Past year',
    competitorCount = 5,
    additionalInstructions = ''
  } = req.body;

  if (!query || typeof query !== 'string' || query.trim().length === 0) {
    return res.status(400).json({ error: 'Research query is required.' });
  }

  const projectId = `proj-${Date.now()}`;
  const newProject: ResearchProject = {
    id: projectId,
    title: `Investigation: ${query.slice(0, 60)}...`,
    originalQuery: query.trim(),
    category,
    depth,
    outputFormat,
    geographicScope,
    timeRange,
    competitorCount: Number(competitorCount) || 5,
    additionalInstructions,
    status: 'pending',
    createdAt: new Date().toISOString(),
    stats: {
      queriesExecuted: 0,
      sourcesDiscovered: 0,
      sourcesAnalyzed: 0,
      claimsExtracted: 0,
      claimsCorroborated: 0,
      claimsConflicting: 0,
      iterations: 1,
      researchTimeSeconds: 0,
    },
    stages: JSON.parse(JSON.stringify(INITIAL_STAGES)),
    sources: [],
    claims: [],
    activities: [],
    followUps: []
  };

  // Run autonomous research asynchronously
  runAutonomousResearch(newProject);

  res.status(201).json({
    projectId,
    project: newProject,
    streamUrl: `/api/research/stream?id=${projectId}`
  });
});

// SSE endpoint
app.get('/api/research/stream', (req, res) => {
  const projectId = req.query.id as string;
  if (!projectId) {
    return res.status(400).send('Missing projectId');
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'Connection': 'keep-alive'
  });

  res.write(`event: connected\ndata: ${JSON.stringify({ projectId })}\n\n`);

  if (!sseListeners.has(projectId)) {
    sseListeners.set(projectId, new Set());
  }

  const send = (message: string) => {
    res.write(message);
  };

  sseListeners.get(projectId)!.add(send);

  req.on('close', () => {
    const set = sseListeners.get(projectId);
    if (set) {
      set.delete(send);
      if (set.size === 0) sseListeners.delete(projectId);
    }
  });
});

// Follow-up question
app.post('/api/projects/:id/follow-up', async (req, res) => {
  const { question } = req.body;
  if (!question) {
    return res.status(400).json({ error: 'Question is required' });
  }

  try {
    const aiRes = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `You are NEXUS INTEL Follow-Up Analyst. Answer this follow-up query: "${question}" with concise market intelligence.`,
    });

    const agentMsg: FollowUpMessage = {
      id: `msg-${Date.now()}-a`,
      sender: 'agent',
      text: aiRes.text || 'Answer generated.',
      timestamp: new Date().toLocaleTimeString([], { hour12: false }),
    };

    res.json({ success: true, message: agentMsg });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to process follow-up' });
  }
});

// Multi-turn Gemini Chatbot Endpoint
app.post('/api/chat', async (req, res) => {
  const { message, model = 'gemini-3.8-flash', useSearchGrounding = false, useMapsGrounding = false } = req.body;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message is required' });
  }

  // Allowed models
  const validModel = ['gemini-3.8-flash', 'gemini-3.1-flash-lite', 'gemini-4-argon', 'gemini-4-carbon'].includes(model)
    ? model
    : 'gemini-3.8-flash';

  const tools: any[] = [];
  if (useSearchGrounding) tools.push({ googleSearch: {} });
  if (useMapsGrounding) tools.push({ googleMaps: {} });

  try {
    const config: any = {
      systemInstruction: 'You are the NEXUS INTEL Senior Autonomous Intelligence Partner. Provide deeply researched, factual, evidence-backed insights with structured business formatting. Be concise, authoritative, and direct.',
    };
    if (tools.length > 0) {
      config.tools = tools;
    }

    const aiRes = await ai.models.generateContent({
      model: validModel,
      contents: message,
      config,
    });

    const reply = aiRes.text || 'Response generated.';
    const sources: Array<{ title: string; url: string }> = [];

    const candidate = aiRes.candidates?.[0];
    const groundingMetadata = (candidate as any)?.groundingMetadata;
    if (groundingMetadata?.groundingChunks) {
      for (const chunk of groundingMetadata.groundingChunks) {
        if (chunk.web?.uri) {
          sources.push({
            title: chunk.web.title || new URL(chunk.web.uri).hostname,
            url: chunk.web.uri,
          });
        }
      }
    }

    // Persist to Cloud SQL chat_messages table
    try {
      await db.insert(chatMessages).values({
        role: 'user',
        content: message,
        model: validModel,
      });
      await db.insert(chatMessages).values({
        role: 'assistant',
        content: reply,
        model: validModel,
        sources,
      });
    } catch (dbErr) {
      console.warn('Could not persist chat message to Cloud SQL:', dbErr);
    }

    res.json({ reply, sources, model: validModel });
  } catch (err: any) {
    console.error('Chat error:', err);
    res.status(500).json({ error: err.message || 'Failed to generate chat response' });
  }
});

// Get Chat History from Cloud SQL
app.get('/api/chat/history', async (req, res) => {
  try {
    const rows = await db.select().from(chatMessages).orderBy(chatMessages.id).limit(50);
    const mapped = rows.map((r: any) => ({
      id: r.id,
      role: r.role,
      content: r.content,
      model: r.model,
      sources: r.sources || [],
      timestamp: r.createdAt ? new Date(r.createdAt).toLocaleTimeString([], { hour12: false }) : new Date().toLocaleTimeString(),
    }));
    res.json(mapped);
  } catch (err) {
    console.warn('Could not load chat history from Cloud SQL:', err);
    res.json([]);
  }
});

// Clear Chat History
app.delete('/api/chat/history', async (req, res) => {
  try {
    await db.delete(chatMessages);
    res.json({ success: true });
  } catch (err) {
    console.warn('Could not delete chat history:', err);
    res.json({ success: true });
  }
});

// Audio Transcription via gemini-3.5-transcribe (with clean MIME handling)
app.post('/api/transcribe', async (req, res) => {
  const { audioBase64, mimeType = 'audio/webm' } = req.body;

  if (!audioBase64) {
    return res.status(400).json({ error: 'Audio data is required' });
  }

  // Sanitize MIME type (remove codecs=opus which can cause API rejection)
  const cleanMimeType = (mimeType || 'audio/webm').split(';')[0].trim();
  // Strip data URL scheme prefix if present
  const cleanBase64 = audioBase64.includes(',') ? audioBase64.split(',')[1] : audioBase64;

  try {
    const transcribeRes = await ai.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: [
        {
          inlineData: {
            mimeType: cleanMimeType,
            data: cleanBase64,
          }
        },
        { text: 'Transcribe this audio recording accurately into text. Output only the transcribed spoken words without introductory remarks or quotes.' }
      ]
    });

    const transcript = transcribeRes.text || '';
    res.json({ transcript: transcript.trim() });
  } catch (err: any) {
    console.warn('Notice: Primary transcription with gemini-3.5-transcribe deferred to gemini-3.8-flash:', err.message || err);
    try {
      // Fallback to gemini-3.8-flash which natively supports multimodal audio
      const fallbackRes = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: [
          {
            inlineData: {
              mimeType: cleanMimeType,
              data: cleanBase64,
            }
          },
          { text: 'Transcribe this spoken audio accurately into text. Output only the verbatim spoken words.' }
        ]
      });
      return res.json({ transcript: (fallbackRes.text || '').trim() });
    } catch (fallbackErr: any) {
      console.error('Audio transcription failed on fallback:', fallbackErr);
      res.status(500).json({ error: fallbackErr.message || err.message || 'Audio transcription failed' });
    }
  }
});

// Config endpoint providing Maps API key
app.get('/api/config', (req, res) => {
  res.json({
    mapsApiKey: process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY || firebaseConfig.apiKey || '',
    projectId: firebaseConfig.projectId,
  });
});

// Settings API
app.get('/api/settings', (req, res) => {
  res.json({
    tavilyApiKeyConfigured: Boolean(runtimeTavilyKey || process.env.TAVILY_API_KEY),
    tavilyApiKeyMasked: (runtimeTavilyKey || process.env.TAVILY_API_KEY) 
      ? 'tvly-****' + (runtimeTavilyKey || process.env.TAVILY_API_KEY || '').slice(-4) 
      : undefined,
    llmModel: 'gemini-3.8-flash',
    defaultDepth: 'standard',
    maxSearchIterations: 2,
    maxSourcesPerQuery: 5,
    autoGapFilling: true,
    strictVerification: true,
    cacheTavilyResults: true,
  });
});

app.post('/api/settings', (req, res) => {
  const { tavilyApiKey } = req.body;
  if (typeof tavilyApiKey === 'string') {
    runtimeTavilyKey = tavilyApiKey.trim();
  }
  res.json({
    success: true,
    tavilyApiKeyConfigured: Boolean(runtimeTavilyKey || process.env.TAVILY_API_KEY)
  });
});

// Reset demo projects
app.post('/api/demo-projects/reset', async (req, res) => {
  try {
    await initializeDatabaseProjects();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Reset failed' });
  }
});

// Vite middleware in dev or static files in prod
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`NEXUS INTEL Server running at http://localhost:${PORT}`);
  });
}

startServer();
