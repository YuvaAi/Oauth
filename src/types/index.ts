export interface User {
  uid: string;
  email: string;
  displayName?: string;
}

export interface SEOAnalysis {
  id: string;
  userId?: string;
  url: string;
  timestamp: number;
  healthScore: number;
  categoryScores: {
    metaTags: number;
    pageSpeed: number;
    contentOptimization: number;
    technicalSEO: number;
    performance: number;
    accessibility: number;
    bestPractices: number;
    seo: number;
    onPageScore: number;
  };
  issues: SEOIssue[];
  suggestions: AISuggestion[];
  detailedSuggestions?: import('../services/seoSuggestionsService').DetailedSuggestion[];
  insightReport?: import('../services/seoInsightReportService').SEOInsightReport;
}

export interface SEOIssue {
  id: string;
  category: 'meta-tags' | 'performance' | 'keywords' | 'accessibility' | 'broken-links' | 'technical';
  severity: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  impact: number;
  element?: string;
  originalCode?: string;
}

export interface AISuggestion {
  id: string;
  issueId: string;
  type: 'meta-tag' | 'content-rewrite' | 'code-fix' | 'optimization';
  title: string;
  description: string;
  originalCode?: string;
  suggestedCode: string;
  explanation: string;
}

// Real Lighthouse data types
export interface LighthouseMetrics {
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  cumulativeLayoutShift: number;
  totalBlockingTime: number;
  speedIndex: number;
}

export interface LighthouseOpportunity {
  id: string;
  title: string;
  description: string;
  score: number;
  savings: number;
  details: string;
}

export interface ExportData {
  analysis: SEOAnalysis;
  format: 'json' | 'txt' | 'csv';
}

export interface ChartData {
  name: string;
  value: number;
  color: string;
}

export interface DevicePreviewSettings {
  userId: string;
  selectedDevice: 'desktop' | 'tablet' | 'mobile';
  lastUpdated: number;
}

export interface LighthouseAudit {
  id: string;
  url: string;
  timestamp: number;
  lighthouseData: any;
  categoryScores: {
    metaTags: number;
    pageSpeed: number;
    contentOptimization: number;
    technicalSEO: number;
    performance: number;
  };
  overallScore: number;
}

export type DeviceType = 'desktop' | 'tablet' | 'mobile';