export type ResearchDepth = 'quick' | 'standard' | 'deep';

export type ReportFormat = 
  | 'executive'
  | 'market_research'
  | 'competitive'
  | 'swot'
  | 'industry_intel'
  | 'investment'
  | 'tech_landscape'
  | 'custom';

export type ProjectStatus = 
  | 'pending'
  | 'planning'
  | 'searching'
  | 'extracting'
  | 'verifying'
  | 'synthesizing'
  | 'completed'
  | 'failed';

export type AgentStage = 
  | 'understanding_query'
  | 'developing_strategy'
  | 'generating_searches'
  | 'searching_web'
  | 'extracting_pages'
  | 'evaluating_credibility'
  | 'cross_referencing'
  | 'detecting_gaps'
  | 'followup_searches'
  | 'synthesizing_findings'
  | 'generating_report';

export type StageStatus = 'pending' | 'in_progress' | 'completed' | 'failed';

export interface StageInfo {
  id: AgentStage;
  label: string;
  agent: string;
  description: string;
  status: StageStatus;
  startedAt?: string;
  completedAt?: string;
}

export interface ResearchPlan {
  id: string;
  projectId: string;
  mainObjective: string;
  industry: string;
  geographicScope: string;
  timePeriod: string;
  dimensions: string[];
  subQueries: string[];
  iterations: number;
}

export type SourceCategory = 
  | 'official_company'
  | 'government_regulator'
  | 'academic_research'
  | 'financial_report'
  | 'business_press'
  | 'industry_analyst';

export type ReliabilityLevel = 'high' | 'moderate' | 'limited';

export interface ResearchSource {
  id: string;
  projectId: string;
  title: string;
  publisher: string;
  url: string;
  publicationDate?: string;
  retrievedAt: string;
  category: SourceCategory;
  relevanceScore: number; // 0 to 1
  reliability: ReliabilityLevel;
  extractedContent: string;
  keyFacts: string[];
}

export type EvidenceStatus = 
  | 'corroborated'
  | 'single_source'
  | 'conflicting'
  | 'unverified';

export interface EvidenceClaim {
  id: string;
  projectId: string;
  claim: string;
  dimension: string;
  sourceIds: string[];
  sourceTitles: string[];
  evidenceStatus: EvidenceStatus;
  confidenceLevel: 'high' | 'moderate' | 'limited';
  verificationNotes: string;
  discrepancyDetails?: string;
}

export interface CompetitorProfile {
  name: string;
  foundingYear?: string;
  headquarters?: string;
  fundingValuation?: string;
  businessModel: string;
  pricingStrategy: string;
  geographicPresence: string;
  keyStrengths: string[];
  risksOrWeaknesses: string[];
  marketShareEstimate?: string;
  recentDevelopments: string[];
}

export interface MarketIntelligenceData {
  competitors: CompetitorProfile[];
  swot: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  trends: Array<{
    title: string;
    description: string;
    category: 'technology' | 'consumer' | 'regulatory' | 'market_shift';
    impact: 'high' | 'medium';
  }>;
  opportunities: Array<{
    title: string;
    targetSegment: string;
    description: string;
    timeframe: string;
  }>;
  risks: Array<{
    category: string;
    description: string;
    severity: 'high' | 'medium' | 'low';
    mitigation: string;
  }>;
  chartData?: Array<{
    name: string;
    metricA: number;
    metricB?: number;
    labelA?: string;
    labelB?: string;
  }>;
}

export interface ReportSection {
  heading: string;
  content: string;
  citations: number[];
}

export interface ResearchReport {
  id: string;
  projectId: string;
  title: string;
  subtitle: string;
  category: string;
  generatedAt: string;
  executiveSummary: string;
  methodology: string;
  industryOverview: string;
  detailedFindings: ReportSection[];
  markdown: string;
}

export interface AgentActivity {
  id: string;
  projectId: string;
  agentName: string;
  activityDescription: string;
  status: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface FollowUpMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  sourceCitations?: Array<{ title: string; url: string }>;
  isLiveResearch?: boolean;
}

export interface ProjectStats {
  queriesExecuted: number;
  sourcesDiscovered: number;
  sourcesAnalyzed: number;
  claimsExtracted: number;
  claimsCorroborated: number;
  claimsConflicting: number;
  iterations: number;
  researchTimeSeconds: number;
}

export interface ResearchProject {
  id: string;
  title: string;
  originalQuery: string;
  category: string;
  depth: ResearchDepth;
  outputFormat: ReportFormat;
  geographicScope: string;
  timeRange: string;
  competitorCount: number;
  additionalInstructions?: string;
  status: ProjectStatus;
  createdAt: string;
  completedAt?: string;
  isDemo?: boolean;
  stats: ProjectStats;
  plan?: ResearchPlan;
  stages?: StageInfo[];
  sources: ResearchSource[];
  claims: EvidenceClaim[];
  marketIntel?: MarketIntelligenceData;
  report?: ResearchReport;
  activities: AgentActivity[];
  followUps: FollowUpMessage[];
}

export interface AppSettings {
  tavilyApiKeyConfigured: boolean;
  tavilyApiKeyMasked?: string;
  llmModel: string;
  defaultDepth: ResearchDepth;
  maxSearchIterations: number;
  maxSourcesPerQuery: number;
  autoGapFilling: boolean;
  strictVerification: boolean;
  cacheTavilyResults: boolean;
}
