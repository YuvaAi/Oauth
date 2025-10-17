import React from 'react';
import { motion } from 'framer-motion';
import { HealthScore } from '../Dashboard/HealthScore';
import { CategoryScores } from '../Dashboard/CategoryScores';
import { CollapsibleIssueBreakdown } from '../Analysis/CollapsibleIssueBreakdown';
import { AISuggestionModal } from '../Analysis/AISuggestionModal';
import { ExportPanel } from '../Analysis/ExportPanel';
import { IssueDistributionChart } from '../Charts/IssueDistributionChart';
import { TrafficSourceChart } from '../Charts/TrafficSourceChart';
import { DevicePreview } from '../Preview/DevicePreview';
import { DetailedSuggestions } from '../Analysis/DetailedSuggestions';
import { SEOInsightReport } from '../Analysis/SEOInsightReport';
import { CircularScoreDisplay } from '../Dashboard/CircularScoreDisplay';
import { SimulatedTrafficDashboard } from '../Dashboard/SimulatedTrafficDashboard';
import { SEOAnalysis, SEOIssue, AISuggestion } from '../../types';

interface TraditionalSEOTabProps {
  analysis: SEOAnalysis | null;
  loading: boolean;
  selectedIssue: SEOIssue | null;
  appliedFixes: AISuggestion[];
  onAnalyze: (url: string, forceReAnalyze?: boolean) => void;
  onSelectIssue: (issue: SEOIssue | null) => void;
  onApplyFix: (fix: AISuggestion) => void;
}

export function TraditionalSEOTab({
  analysis,
  loading,
  selectedIssue,
  appliedFixes,
  onAnalyze,
  onSelectIssue,
  onApplyFix
}: TraditionalSEOTabProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      {/* Analysis Results */}
      {analysis && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-8"
        >
          {/* Main Analysis Grid - 3 Columns */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - SEO Health Score */}
            <div className="lg:col-span-1">
              <HealthScore score={analysis.healthScore || 0} url={analysis.url} />
            </div>
            
            {/* Middle Column - Category Breakdown */}
            <div className="lg:col-span-1">
              <CategoryScores categoryScores={analysis.categoryScores} />
            </div>
            
            {/* Right Column - Issue Breakdown */}
            <div className="lg:col-span-1">
              <CollapsibleIssueBreakdown issues={analysis.issues || []} onIssueClick={onSelectIssue} />
            </div>
          </div>

          {/* Website Audit Report - Full Width */}
          <CircularScoreDisplay
            scores={{
              onPageScore: analysis.categoryScores.onPageScore || analysis.healthScore,
              performance: analysis.categoryScores.performance,
              accessibility: analysis.categoryScores.accessibility,
              seo: analysis.categoryScores.seo,
              bestPractices: analysis.categoryScores.bestPractices
            }}
            url={analysis.url}
          />

          {/* Charts Section - 2 Columns */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <IssueDistributionChart issues={analysis.issues || []} />
            <TrafficSourceChart />
          </div>

          {/* Organic Traffic Analysis - Full Width */}
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Organic Traffic Analysis</h2>
              <p className="text-gray-600 mb-6">
                Comprehensive traffic simulation based on domain analysis and industry benchmarks.
                No authentication required - works instantly for any website.
              </p>
            </div>
            {analysis.url && <SimulatedTrafficDashboard url={analysis.url} />}
          </div>

          {/* Website Preview - Full Width */}
          {analysis.url && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Website Preview</h2>
              <DevicePreview url={analysis.url} />
            </div>
          )}

          {/* SEO Insight Report - Full Width */}
          {analysis.insightReport && (
            <SEOInsightReport report={analysis.insightReport} />
          )}

          {/* Detailed SEO Recommendations - Full Width */}
          {analysis.detailedSuggestions && analysis.detailedSuggestions.length > 0 && (
            <DetailedSuggestions suggestions={analysis.detailedSuggestions} />
          )}

          {/* Export Analysis - Full Width */}
          <ExportPanel analysis={analysis} />
        </motion.div>
      )}

      {/* AI Suggestion Modal */}
      {selectedIssue && (
        <AISuggestionModal
          issue={selectedIssue}
          onClose={() => onSelectIssue(null)}
          onApplyFix={onApplyFix}
        />
      )}
    </motion.div>
  );
}
