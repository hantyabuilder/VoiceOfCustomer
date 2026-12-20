export type AgentId = 'agent1' | 'agent2' | 'agent3' | 'agent4';

export type AgentStatus = 'idle' | 'running' | 'completed' | 'error';

export type SentimentLabel = 'Positif' | 'Netral' | 'Negatif';

export type ReviewCategoryName =
  | 'Kualitas Produk'
  | 'Fitur/Fungsi'
  | 'Harga'
  | 'Pengiriman/Kemasan'
  | 'Layanan CS';

export interface CategoryQuote {
  text: string;
  sentiment: SentimentLabel;
  sourceHint?: string;
}

export interface CategoryBreakdown {
  category: ReviewCategoryName;
  totalMentions: number;
  positive: number;
  neutral: number;
  negative: number;
  summary: string;
  quotes: CategoryQuote[];
}

export interface Agent1Result {
  totalReviewsProcessed: number;
  executiveSummary: string;
  overallSentiment: {
    positiveCount: number;
    neutralCount: number;
    negativeCount: number;
    positivePct: number;
    neutralPct: number;
    negativePct: number;
  };
  dominantCategory: string;
  categories: CategoryBreakdown[];
  dataNotes: string;
}

export type IssueDomain = 'Cacat Inti Produk' | 'Keluhan Operasional';
export type UrgencyLevel = 'Kritis' | 'Tinggi' | 'Sedang' | 'Rendah';

export interface PainPointItem {
  rank: number;
  title: string;
  domain: IssueDomain;
  frequencyCount: number;
  frequencyPct: number;
  urgency: UrgencyLevel;
  rootCauseHypothesis: string;
  businessImpact: string;
  affectedCategory: string;
  sampleQuotes: string[];
}

export interface Agent2Result {
  headlineFinding: string;
  coreProductDefectCount: number;
  operationalIssueCount: number;
  topPainPoints: PainPointItem[];
  operationalVsProductSummary: string;
}

export type ImpactLevel = 'Tinggi' | 'Sedang' | 'Rendah';

export interface ExpectationGapItem {
  title: string;
  wishPattern: string;
  customerDemand: string;
  differentiationOpportunity: string;
  competitorBenchmarkNote: string;
  potentialImpact: ImpactLevel;
  estimatedMentions: number;
  targetSegment: string;
  sampleQuotes: string[];
}

export interface Agent3Result {
  marketPositionSummary: string;
  perceivedStrengths: string[];
  gaps: ExpectationGapItem[];
}

export type RoadmapQuadrant =
  | 'Quick Wins'
  | 'Long-Term Projects'
  | 'Taktis/Fill-Ins'
  | 'Pantau/Prioritas Rendah';

export type TeamOwner = 'Produk' | 'Operasional' | 'Pemasaran';

export interface RoadmapInitiative {
  id: string;
  title: string;
  quadrant: RoadmapQuadrant;
  owner: TeamOwner;
  impactScore: number; // 1 to 10
  easeScore: number; // 1 to 10
  timeframe: string;
  rationale: string;
  actionSteps: string[];
  successMetric: string;
}

export interface MarketingMessage {
  angle: string;
  headline: string;
  bodyCopy: string;
  targetAudience: string;
  proofPoint: string;
}

export interface ObjectionHandler {
  customerConcern: string;
  recommendedResponse: string;
}

export interface Agent4Result {
  strategicSummary: string;
  initiatives: RoadmapInitiative[];
  marketingMessages: MarketingMessage[];
  objectionHandlers: ObjectionHandler[];
  thirtyDayPriorityBrief: string;
}

export interface AgentStateMap {
  agent1: AgentStatus;
  agent2: AgentStatus;
  agent3: AgentStatus;
  agent4: AgentStatus;
}

export interface AgentTimingMap {
  agent1?: number;
  agent2?: number;
  agent3?: number;
  agent4?: number;
}

export interface AgentErrorMap {
  agent1?: string;
  agent2?: string;
  agent3?: string;
  agent4?: string;
}

export interface AnalysisRunRecord {
  id: string;
  createdAt: string;
  productContext: string;
  rawReviews: string;
  reviewCountEstimate: number;
  agent1: Agent1Result | null;
  agent2: Agent2Result | null;
  agent3: Agent3Result | null;
  agent4: Agent4Result | null;
  timings: AgentTimingMap;
}
