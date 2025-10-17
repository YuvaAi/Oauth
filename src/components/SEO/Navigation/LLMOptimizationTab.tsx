import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Brain, TrendingUp, AlertCircle, CheckCircle, RefreshCw, MessageCircle } from 'lucide-react';
import { advancedLlmAnalysisService, AdvancedLLMAnalysis } from '../../services/advancedLlmAnalysisService';
import { LLMQAChat } from '../LLM/LLMQAChat';
import { AISuggestionModal } from '../Analysis/AISuggestionModal';
import { LLMSuggestion } from '../../services/llmSuggestionService';

interface LLMOptimizationTabProps {
  analysis?: any; // Will be properly typed later
  loading?: boolean;
  url?: string;
}

export function LLMOptimizationTab({ analysis, loading, url }: LLMOptimizationTabProps) {
  const [llmAnalysis, setLlmAnalysis] = useState<AdvancedLLMAnalysis | null>(null);
  const [llmLoading, setLlmLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisStatus, setAnalysisStatus] = useState<string>('');
  const [analysisProgress, setAnalysisProgress] = useState<number>(0);
  const [isUsingFallback, setIsUsingFallback] = useState(false);
  const [showProgressBar, setShowProgressBar] = useState(false);
  const [lastAnalyzedUrl, setLastAnalyzedUrl] = useState<string | null>(null);
  const [showQAChat, setShowQAChat] = useState(false);
  const [selectedRecommendation, setSelectedRecommendation] = useState<LLMSuggestion | null>(null);
  const [analysisCache, setAnalysisCache] = useState<Map<string, AdvancedLLMAnalysis>>(new Map());

  // Load LLM analysis when URL changes
  useEffect(() => {
    if (url && url !== lastAnalyzedUrl) {
      setLastAnalyzedUrl(url);
      loadLLMAnalysis(url);
    }
  }, [url, lastAnalyzedUrl]);

  const loadLLMAnalysis = async (targetUrl: string) => {
    // Check cache first
    if (analysisCache.has(targetUrl)) {
      console.log(`📋 Using cached LLM analysis for: ${targetUrl}`);
      setLlmAnalysis(analysisCache.get(targetUrl)!);
      return;
    }

    setLlmLoading(true);
    setError(null);
    setAnalysisStatus('Starting progressive analysis...');
    setAnalysisProgress(0);
    setIsUsingFallback(false);
    setShowProgressBar(true);
    
    try {
      console.log(`🔍 Using progressive LLM analysis for: ${targetUrl}`);
      
      // Progressive analysis with real-time updates
      const result = await advancedLlmAnalysisService.analyzeWebsite(targetUrl, (status: string, progress: number) => {
        setAnalysisStatus(status);
        setAnalysisProgress(progress);
      });
      
      // Check if this was a fallback analysis by looking at the detailedAnalysis
      const isFallback = !result.detailedAnalysis || Object.keys(result.detailedAnalysis).length === 0;
      setIsUsingFallback(isFallback);
      
      if (isFallback) {
        setAnalysisStatus('Analysis completed using intelligent fallback');
        setError('Content fetching failed, but using smart domain-based analysis');
      } else {
        setAnalysisStatus('Analysis completed with real content');
        setError(null);
      }
      
      setLlmAnalysis(result);
      
      // Cache the analysis
      setAnalysisCache(prev => new Map(prev).set(targetUrl, result));
      console.log(`💾 Cached progressive LLM analysis for: ${targetUrl}`);
    } catch (err) {
      console.error('Failed to load LLM analysis:', err);
      setError('Analysis failed. Please check the URL and try again.');
      setAnalysisStatus('Analysis failed');
      setIsUsingFallback(true);
      setAnalysisProgress(100);
      
      // Try fallback with advanced service
      try {
        setAnalysisStatus('Attempting fallback analysis...');
        const fallback = await advancedLlmAnalysisService.analyzeWebsite(targetUrl, (status: string, progress: number) => {
          setAnalysisStatus(status);
          setAnalysisProgress(progress);
        });
        setLlmAnalysis(fallback);
        setAnalysisCache(prev => new Map(prev).set(targetUrl, fallback));
        setAnalysisStatus('Fallback analysis completed');
        setIsUsingFallback(true);
      } catch (fallbackErr) {
        console.error('Fallback analysis also failed:', fallbackErr);
        setError('All analysis methods failed. Please try again later.');
        setAnalysisStatus('Complete analysis failure');
      }
      
      console.log(`💾 Cached fallback LLM analysis for: ${targetUrl}`);
    } finally {
      setLlmLoading(false);
      setShowProgressBar(false);
    }
  };

  const handleRefresh = () => {
    if (url) {
      // Clear cache for this URL to force re-analysis
      setAnalysisCache(prev => {
        const newCache = new Map(prev);
        newCache.delete(url);
        return newCache;
      });
      setLlmAnalysis(null);
      loadLLMAnalysis(url);
    }
  };

  const handleRecommendationClick = (recommendation: LLMSuggestion) => {
    setSelectedRecommendation(recommendation);
  };

  const handleCloseModal = () => {
    setSelectedRecommendation(null);
  };

  const data = llmAnalysis;

  // Show loading state
  if (loading || llmLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="animate-pulse">
              <div className="h-6 bg-gray-200 rounded mb-4"></div>
              <div className="h-32 bg-gray-200 rounded mb-4"></div>
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="animate-pulse">
              <div className="h-6 bg-gray-200 rounded mb-4"></div>
              <div className="space-y-3">
                <div className="h-16 bg-gray-200 rounded"></div>
                <div className="h-16 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show fallback when no data is available
  if (!data) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
      >
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Brain className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">LLM Optimization Analysis</h2>
          </div>
          <p className="text-gray-600 mb-4">
            Analyze your website's AI-friendliness and get recommendations for better LLM visibility.
          </p>
          <div className="text-center py-8">
            <Brain className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Analysis Available</h3>
            <p className="text-gray-600">
              Enter a website URL in the Traditional SEO tab to get started with LLM optimization analysis.
            </p>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <Brain className="h-6 w-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">LLM Optimization Analysis</h2>
            </div>
            <div className="flex items-center space-x-3">
              {url && (
                <button
                  onClick={handleRefresh}
                  disabled={llmLoading}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors"
                >
                  <RefreshCw className={`h-4 w-4 ${llmLoading ? 'animate-spin' : ''}`} />
                  <span>Refresh Analysis</span>
                </button>
              )}
            </div>
          </div>
          <p className="text-gray-600">
            Analyze your website's AI-friendliness and get recommendations for better LLM visibility.
          </p>
          
          {/* Analysis Status with Progress */}
          {analysisStatus && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                  <p className="text-sm text-blue-800 font-medium">{analysisStatus}</p>
                </div>
                {showProgressBar && (
                  <span className="text-xs text-blue-600 font-medium">{analysisProgress}%</span>
                )}
              </div>
              
              {/* Progress Bar */}
              {showProgressBar && (
                <div className="w-full bg-blue-100 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${analysisProgress}%` }}
                  ></div>
                </div>
              )}
              
              {/* Progress Steps */}
              {showProgressBar && (
                <div className="mt-2 text-xs text-blue-600">
                  {analysisProgress < 30 && "🔍 Analyzing domain and URL patterns..."}
                  {analysisProgress >= 30 && analysisProgress < 60 && "🌐 Fetching content for enhanced classification..."}
                  {analysisProgress >= 60 && analysisProgress < 75 && "🧠 Performing dynamic content classification..."}
                  {analysisProgress >= 75 && analysisProgress < 90 && "📝 Analyzing content and generating insights..."}
                  {analysisProgress >= 90 && analysisProgress < 100 && "📊 Generating final results..."}
                  {analysisProgress === 100 && "✅ Analysis complete!"}
                </div>
              )}
            </div>
          )}
          
          {/* Error/Warning Messages */}
          {error && (
            <div className={`mt-4 p-3 border rounded-lg ${
              isUsingFallback 
                ? 'bg-yellow-50 border-yellow-200' 
                : 'bg-red-50 border-red-200'
            }`}>
              <p className={`text-sm ${
                isUsingFallback ? 'text-yellow-800' : 'text-red-800'
              }`}>
                {error}
              </p>
              {isUsingFallback && (
                <p className="text-xs text-yellow-700 mt-1">
                  Analysis uses dynamic classification based on domain patterns and content analysis for realistic scoring.
                </p>
              )}
            </div>
          )}

          {/* Classification Details */}
          {llmAnalysis && !llmLoading && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <p className="text-sm text-green-800 font-medium">Website Classification</p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-green-700">
                <div>
                  <span className="font-medium">Type:</span> {llmAnalysis.contentInsights?.topicRelevance || 'General'}
                </div>
                <div>
                  <span className="font-medium">Readiness:</span> {llmAnalysis.technicalInsights?.llmReadiness || 'Partially ready'}
                </div>
                <div>
                  <span className="font-medium">Authority:</span> {llmAnalysis.contentInsights?.authorityStrength || 'Moderate'}
                </div>
                <div>
                  <span className="font-medium">Engagement:</span> {llmAnalysis.contentInsights?.engagementLevel || 'Medium'}
                </div>
              </div>
            </div>
          )}
        </div>

      {/* LLM Optimization Score */}
      <div className="bg-white rounded-lg shadow-sm p-6 transition-all duration-300 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <TrendingUp className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">LLM Optimization Score</h3>
          </div>
          {llmAnalysis?.confidence && (
            <div className="flex items-center gap-2">
              <span className={`px-2 py-1 text-xs rounded-full ${
                llmAnalysis.confidence.level === 'HIGH' 
                  ? 'bg-green-100 text-green-800' 
                  : llmAnalysis.confidence.level === 'MEDIUM'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-orange-100 text-orange-800'
              }`}>
                {llmAnalysis.confidence.level} Confidence ({llmAnalysis.confidence.score}%)
              </span>
              {isUsingFallback && (
                <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">
                  Fallback
                </span>
              )}
            </div>
          )}
        </div>

        {/* Overall Score Circle */}
        <div className="flex justify-center mb-6">
          <div className="relative w-32 h-32">
            <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#E5E7EB"
                strokeWidth="8"
                fill="none"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke={data.overallScore < 50 ? "#EF4444" : data.overallScore < 80 ? "#F59E0B" : "#10B981"}
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${(data.overallScore / 100) * 251.2} 251.2`}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{data.overallScore}</div>
                <div className="text-sm text-gray-500">Overall Score</div>
              </div>
            </div>
          </div>
        </div>

        {/* Score Breakdown */}
        <div className="space-y-4">
          {Object.entries(data.scores).map(([key, score]) => (
            <div key={key} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </span>
                <span className="text-sm font-semibold text-gray-900">{score}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-1000 ${
                    score < 50 ? 'bg-red-500' : score < 80 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${score}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Confidence Details */}
        {llmAnalysis?.confidence && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-blue-900 mb-1">
                  Analysis Confidence: {llmAnalysis.confidence.level} ({llmAnalysis.confidence.score}%)
                </h4>
                <p className="text-sm text-blue-800">
                  {llmAnalysis.confidence.details}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Alert Message */}
        <div className={`mt-6 p-4 border rounded-lg ${
          isUsingFallback 
            ? 'bg-yellow-50 border-yellow-200' 
            : 'bg-green-50 border-green-200'
        }`}>
          <div className="flex items-start space-x-3">
            {isUsingFallback ? (
              <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            ) : (
              <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
            )}
            <div>
              <p className={`text-sm ${
                isUsingFallback ? 'text-yellow-800' : 'text-green-800'
              }`}>
                {isUsingFallback 
                  ? 'This analysis is based on domain patterns and URL structure. For more accurate results, ensure the website allows content access.'
                  : 'Analysis completed successfully with real content extraction.'
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* LLM Recommendations - Horizontal Layout */}
      <div className="bg-white rounded-lg shadow-sm p-6 transition-all duration-300 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Brain className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">LLM Recommendations</h3>
          </div>
          <span className="text-sm text-gray-500">{data.recommendations.length} items</span>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4 mb-6">
          <select className="text-sm border border-gray-300 rounded-md px-3 py-2 transition-colors focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            <option>All Priorities</option>
            <option>High Priority</option>
            <option>Medium Priority</option>
            <option>Low Priority</option>
          </select>
          <select className="text-sm border border-gray-300 rounded-md px-3 py-2 transition-colors focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            <option>All Categories</option>
            <option>Structured Data</option>
            <option>Content</option>
            <option>Metadata</option>
          </select>
        </div>

        {/* Recommendations List - Vertical Layout */}
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {data.recommendations.map((rec: any, index: number) => (
            <motion.div
              key={rec.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleRecommendationClick(rec)}
              className="cursor-pointer border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-300 hover:border-blue-300"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="font-medium text-gray-900">{rec.title}</h4>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      rec.priority === 'HIGH' 
                        ? 'bg-red-100 text-red-800' 
                        : rec.priority === 'MEDIUM'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {rec.priority}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{rec.description}</p>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      {rec.category}
                    </span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      {rec.status}
                    </span>
                  </div>
                </div>
                <div className="ml-4">
                  {rec.status === 'pending' ? (
                    <AlertCircle className="h-5 w-5 text-yellow-500" />
                  ) : (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Bottom Row - Full Width Analysis Section */}
      <div className="bg-white rounded-lg shadow-sm p-6 transition-all duration-300">
        <div className="flex items-center space-x-3 mb-6">
          <Brain className="h-6 w-6 text-blue-600" />
          <h3 className="text-xl font-semibold text-gray-900">LLM Optimization Analysis</h3>
        </div>
        
        {/* Advanced Analysis View */}
        <div className="space-y-6">
          {/* Content Insights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="text-lg font-medium text-gray-900">Content Insights</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Readability</span>
                  <span className="text-sm font-semibold text-blue-800">{data.contentInsights.readability}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Topic Relevance</span>
                  <span className="text-sm font-semibold text-blue-800">{data.contentInsights.topicRelevance}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Engagement Level</span>
                  <span className="text-sm font-semibold text-blue-800">{data.contentInsights.engagementLevel}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Authority Strength</span>
                  <span className="text-sm font-semibold text-blue-800">{data.contentInsights.authorityStrength}</span>
                </div>
              </div>
            </div>

            {/* Technical Insights */}
            <div className="space-y-4">
              <h4 className="text-lg font-medium text-gray-900">Technical Insights</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Structured Data Quality</span>
                  <span className="text-sm font-semibold text-purple-800">{data.technicalInsights.structuredDataQuality}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Semantic Optimization</span>
                  <span className="text-sm font-semibold text-purple-800">{data.technicalInsights.semanticOptimization}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">LLM Readiness</span>
                  <span className="text-sm font-semibold text-purple-800">{data.technicalInsights.llmReadiness}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Improvement Potential */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-gray-900">Improvement Potential</h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
                <div className="text-2xl font-bold text-green-800">{data.improvementPotential.contentScore}%</div>
                <div className="text-sm text-green-600">Content Score</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                <div className="text-2xl font-bold text-blue-800">{data.improvementPotential.technicalScore}%</div>
                <div className="text-sm text-blue-600">Technical Score</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
                <div className="text-2xl font-bold text-purple-800">{data.improvementPotential.authorityScore}%</div>
                <div className="text-sm text-purple-600">Authority Score</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg">
                <div className="text-2xl font-bold text-orange-800">{data.improvementPotential.overallPotential}%</div>
                <div className="text-sm text-orange-600">Overall Potential</div>
              </div>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-4">
              <h4 className="text-lg font-medium text-gray-900">Key Metrics</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Schema Markup</span>
                  <span className={`text-sm font-semibold ${data.metrics.schemaMarkup ? 'text-green-600' : 'text-red-600'}`}>
                    {data.metrics.schemaMarkup ? 'Present' : 'Missing'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">FAQ Structure</span>
                  <span className={`text-sm font-semibold ${data.metrics.faqStructure ? 'text-green-600' : 'text-red-600'}`}>
                    {data.metrics.faqStructure ? 'Present' : 'Missing'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">E-E-A-T Signals</span>
                  <span className={`text-sm font-semibold ${data.metrics.eEATSignals ? 'text-green-600' : 'text-red-600'}`}>
                    {data.metrics.eEATSignals ? 'Strong' : 'Weak'}
                  </span>
                </div>
              </div>
            </div>

            {/* Content Gaps */}
            <div className="space-y-4">
              <h4 className="text-lg font-medium text-gray-900">Content Gaps</h4>
              <div className="space-y-2">
                {data.metrics.contentGaps.map((gap: string, index: number) => (
                  <div key={index} className="flex items-start space-x-2 p-3 bg-yellow-50 rounded-lg">
                    <AlertCircle className="h-4 w-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-yellow-800">{gap}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Semantic Keywords */}
            <div className="space-y-4">
              <h4 className="text-lg font-medium text-gray-900">Semantic Keywords</h4>
              <div className="flex flex-wrap gap-2">
                {data.metrics.semanticKeywords.map((keyword: string, index: number) => (
                  <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Q&A Chat Section */}
      {showQAChat && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-6"
        >
          <LLMQAChat 
            websiteContext={{
              websiteUrl: url,
              websiteContent: data?.content || '',
              currentIssues: data?.recommendations?.map((r: any) => r.title) || [],
              userIndustry: 'General'
            }}
          />
        </motion.div>
      )}

      {/* Ask Questions Button Section */}
      <div className="bg-white rounded-lg shadow-sm p-6 transition-all duration-300">
        <div className="text-center">
          <div className="mb-4">
            <MessageCircle className="h-12 w-12 text-green-600 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Need Help with LLM Optimization?</h3>
            <p className="text-gray-600 mb-6">
              Ask our AI assistant specific questions about improving your website's visibility in AI-powered search engines.
            </p>
          </div>
          <button
            onClick={() => setShowQAChat(!showQAChat)}
            className="flex items-center space-x-2 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors mx-auto"
          >
            <MessageCircle className="h-5 w-5" />
            <span>{showQAChat ? 'Hide Q&A Chat' : 'Ask Questions'}</span>
          </button>
        </div>
      </div>

      {/* AI Suggestion Modal for LLM Recommendations */}
      {selectedRecommendation && (
        <AISuggestionModal
          issue={selectedRecommendation}
          onClose={handleCloseModal}
          type="llm-recommendation"
        />
      )}

    </motion.div>
  );
}
