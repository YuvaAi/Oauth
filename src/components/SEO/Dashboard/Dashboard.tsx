import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TabNavigation, TabType } from '../Navigation/TabNavigation';
import { LLMOptimizationTab } from '../Navigation/LLMOptimizationTab';
import { TraditionalSEOTab } from '../Navigation/TraditionalSEOTab';
import { WebsiteAnalyzeSEOTab } from '../Navigation/WebsiteAnalyzeSEOTab';
import { AISuggestionModal } from '../Analysis/AISuggestionModal';
import { UrlAnalyzer } from './UrlAnalyzer';
import { LighthouseStatus } from '../Analysis/LighthouseStatus';
import { SEOAnalysis, SEOIssue, AISuggestion } from '../../types';
import { seoAnalysisService } from '../../services/seoAnalysisService';
import { useAuth } from '../../hooks/useAuth';

export function Dashboard() {
  const [analysis, setAnalysis] = useState<SEOAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<SEOIssue | null>(null);
  const [appliedFixes, setAppliedFixes] = useState<AISuggestion[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>('ai-seo');
  const { user } = useAuth();

  const handleAnalyze = async (url: string, forceReAnalyze: boolean = false) => {
    setLoading(true);
    setAnalysis(null);
    
    try {
      const result = await seoAnalysisService.analyzeWebsite(url, user?.uid, forceReAnalyze);
      setAnalysis(result);
      // Set default tab to Traditional SEO when analysis completes
      setActiveTab('traditional-seo');
    } catch (error) {
      console.error('Analysis failed:', error);
      // In a real app, you'd show an error message to the user
    } finally {
      setLoading(false);
    }
  };

  const handleIssueClick = (issue: SEOIssue) => {
    setSelectedIssue(issue);
  };

  const handleApplyFix = (suggestion: AISuggestion) => {
    setAppliedFixes(prev => [...prev, suggestion]);
    // In a real app, you'd also persist this to Firebase
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Show URL Analyzer when no analysis */}
        {!analysis && !loading && (
          <div className="space-y-8">
            {/* Header */}
            <div className="text-center">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">SEO Optimizer</h1>
              <p className="text-xl text-gray-600 mb-8">AI-Powered Website Analysis</p>
            </div>

            {/* URL Analyzer */}
            <div className="max-w-2xl mx-auto">
              <UrlAnalyzer onAnalyze={handleAnalyze} loading={loading} />
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">AI-Powered</h3>
                <p className="text-gray-600">Google Gemini AI analysis</p>
              </div>
              
              <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Comprehensive</h3>
                <p className="text-gray-600">Deep SEO insights & fixes</p>
              </div>
              
              <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Actionable</h3>
                <p className="text-gray-600">Ready-to-use code fixes</p>
              </div>
            </div>

            {/* Lighthouse Status */}
            <div className="max-w-2xl mx-auto">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Lighthouse Analysis Status</h2>
                <LighthouseStatus />
              </div>
            </div>
          </div>
        )}

        {/* Show Loading State */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md mx-auto">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-6"></div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Analyzing Your Website</h2>
              <p className="text-gray-600">
                Performing comprehensive SEO audit with AI-powered insights...
              </p>
              <div className="mt-6 bg-gray-100 rounded-lg p-4">
                <div className="text-sm text-gray-600 space-y-2">
                  <div>🌐 Launching headless browser...</div>
                  <div>🤖 Checking robots.txt permissions...</div>
                  <div>🔍 Crawling website pages...</div>
                  <div>📊 Extracting real website data...</div>
                  <div>💡 Analyzing SEO issues...</div>
                  <div>⚡ Generating specific code fixes...</div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Show Results with Tabs when analysis is complete */}
        {analysis && !loading && (
          <>
            {/* Header */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">SEO Analysis Results</h1>
                  <p className="text-gray-600 mt-2">Analysis completed for <span className="font-medium text-blue-600">{analysis.url}</span></p>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => handleAnalyze(analysis.url, true)}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span>Re-Analyze</span>
                  </button>
                  <button
                    onClick={() => {
                      setAnalysis(null);
                      setActiveTab('traditional-seo');
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span>New Analysis</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="mb-6">
              <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />
            </div>

            {/* Tab Content */}
            {activeTab === 'ai-seo' ? (
              <LLMOptimizationTab analysis={analysis} loading={loading} url={analysis.url} />
            ) : activeTab === 'website-analyze-seo' ? (
              <WebsiteAnalyzeSEOTab url={analysis.url} loading={loading} />
            ) : (
              <TraditionalSEOTab
                analysis={analysis}
                loading={loading}
                selectedIssue={selectedIssue}
                appliedFixes={appliedFixes}
                onAnalyze={handleAnalyze}
                onSelectIssue={setSelectedIssue}
                onApplyFix={handleApplyFix}
              />
            )}
          </>
        )}

        {/* AI Suggestion Modal */}
        <AnimatePresence>
          {selectedIssue && (
            <AISuggestionModal
              issue={selectedIssue}
              onClose={() => setSelectedIssue(null)}
              onApply={handleApplyFix}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}