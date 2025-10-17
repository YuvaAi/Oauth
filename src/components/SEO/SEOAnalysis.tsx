import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Globe, Target, Zap, Shield, TrendingUp, AlertCircle, CheckCircle, ExternalLink, RefreshCw, Eye, Clock, Settings, Share2 } from 'lucide-react';
import { seoAnalysisService } from '../../services/seoAnalysisService';
import { websiteAnalyzeSeoApiService } from '../../services/websiteAnalyzeSeoApiService';
import { SEOAnalysis as SEOAnalysisType } from '../../types';

interface SEOAnalysisProps {
  onClose?: () => void;
}

export const SEOAnalysis: React.FC<SEOAnalysisProps> = ({ onClose }) => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<SEOAnalysisType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'traditional' | 'website-analyze'>('traditional');

  const handleAnalyze = async () => {
    if (!url.trim()) {
      setError('Please enter a valid URL');
      return;
    }

    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      console.log(`🔍 Starting SEO analysis for: ${url}`);
      
      // Use the comprehensive SEO analysis service
      const analysisResult = await seoAnalysisService.analyzeWebsite(url);
      setAnalysis(analysisResult);
      
      console.log(`✅ SEO analysis completed for ${url}`);
    } catch (err) {
      console.error('SEO analysis failed:', err);
      setError('Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-50 border-red-300 text-red-900';
      case 'warning': return 'bg-yellow-50 border-yellow-300 text-yellow-900';
      default: return 'bg-blue-50 border-blue-300 text-blue-900';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return '🔴';
      case 'warning': return '🟡';
      default: return '🔵';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'meta-tags': return <Target className="h-4 w-4" />;
      case 'performance': return <Zap className="h-4 w-4" />;
      case 'keywords': return <Search className="h-4 w-4" />;
      case 'accessibility': return <Shield className="h-4 w-4" />;
      case 'technical': return <Settings className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">SEO Analysis</h1>
          <p className="text-xl text-gray-600">Analyze keywords, traffic, and site SEO health</p>
        </div>

        {/* URL Input */}
        {!analysis && (
          <div className="max-w-2xl mx-auto mb-8">
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Search className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Website Analysis</h2>
                  <p className="text-gray-600">Enter your website URL to get started</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
                    Website URL
                  </label>
                  <input
                    type="url"
                    id="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center">
                      <AlertCircle className="w-5 h-5 text-red-600 mr-2" />
                      <span className="text-red-800">{error}</span>
                    </div>
                  </div>
                )}
                
                <button
                  onClick={handleAnalyze}
                  disabled={loading || !url.trim()}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5" />
                      <span>Analyze Website</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-20">
            <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md mx-auto">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-6"></div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Analyzing Your Website</h2>
              <p className="text-gray-600">
                Performing comprehensive SEO audit with AI-powered insights...
              </p>
              <div className="mt-6 bg-gray-100 rounded-lg p-4">
                <div className="text-sm text-gray-600 space-y-2">
                  <div className="flex items-center justify-center space-x-2">
                    <ExternalLink className="h-4 w-4" />
                    <span>Connecting to website...</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2">
                    <Eye className="h-4 w-4" />
                    <span>Scanning website structure...</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2">
                    <Target className="h-4 w-4" />
                    <span>Analyzing SEO metrics...</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2">
                    <Zap className="h-4 w-4" />
                    <span>Generating AI recommendations...</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Analysis Results */}
        {analysis && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Header with Re-analyze Button */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">SEO Analysis Results</h1>
                  <p className="text-gray-600 mt-2">Analysis completed for <span className="font-medium text-blue-600">{analysis.url}</span></p>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={handleAnalyze}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Re-Analyze</span>
                  </button>
                  <button
                    onClick={() => {
                      setAnalysis(null);
                      setUrl('');
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                  >
                    <Search className="w-4 h-4" />
                    <span>New Analysis</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Overall Score */}
            <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold mb-2">SEO Health Score</h2>
                  <p className="text-blue-100">Comprehensive analysis with AI-powered insights</p>
                  <div className="mt-2 text-sm text-blue-200">
                    Last updated: {new Date(analysis.timestamp).toLocaleTimeString()}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-6xl font-bold">{analysis.healthScore}</div>
                  <div className="text-blue-100">out of 100</div>
                  <div className="mt-2">
                    {analysis.healthScore >= 80 ? (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-500 text-white">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Excellent
                      </span>
                    ) : analysis.healthScore >= 60 ? (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-500 text-white">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Good
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-500 text-white">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Needs Work
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Category Scores */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(analysis.categoryScores).map(([category, score]) => (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-gray-600">
                      {category === 'metaTags' && <Target className="h-6 w-6" />}
                      {category === 'pageSpeed' && <Zap className="h-6 w-6" />}
                      {category === 'contentOptimization' && <Globe className="h-6 w-6" />}
                      {category === 'technicalSEO' && <Shield className="h-6 w-6" />}
                      {category === 'performance' && <TrendingUp className="h-6 w-6" />}
                      {category === 'accessibility' && <CheckCircle className="h-6 w-6" />}
                      {category === 'bestPractices' && <Shield className="h-6 w-6" />}
                      {category === 'seo' && <Search className="h-6 w-6" />}
                    </div>
                    <div className={`text-2xl font-bold ${getScoreColor(score as number).split(' ')[0]}`}>
                      {score}
                    </div>
                  </div>
                  <h4 className="font-semibold text-gray-900 capitalize">
                    {category.replace(/([A-Z])/g, ' $1').trim()}
                  </h4>
                </motion.div>
              ))}
            </div>

            {/* Issues */}
            {analysis.issues.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                  <AlertCircle className="h-6 w-6 text-orange-600 mr-2" />
                  Issues Found ({analysis.issues.length})
                </h3>
                <div className="space-y-3">
                  {analysis.issues.map((issue) => (
                    <motion.div
                      key={issue.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`border-l-4 rounded-r-lg p-4 ${getSeverityColor(issue.severity)}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="text-lg">{getSeverityIcon(issue.severity)}</span>
                            <div className="text-gray-600">{getCategoryIcon(issue.category)}</div>
                            <h4 className="font-semibold">{issue.title}</h4>
                            <span className="text-xs font-bold px-2 py-1 rounded bg-white">
                              {issue.severity.toUpperCase()}
                            </span>
                          </div>
                          <p className="text-sm mt-1">{issue.description}</p>
                          {issue.element && (
                            <p className="text-xs mt-2 font-medium text-gray-600">
                              Element: {issue.element}
                            </p>
                          )}
                        </div>
                        <span className="text-xs font-bold px-2 py-1 rounded bg-white">
                          Impact: {issue.impact}%
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* AI Suggestions */}
            {analysis.suggestions && analysis.suggestions.length > 0 && (
              <div className="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200 rounded-xl p-6">
                <h3 className="text-xl font-bold text-purple-900 mb-4 flex items-center">
                  <Zap className="h-6 w-6 mr-2" />
                  AI-Powered Suggestions ({analysis.suggestions.length})
                </h3>
                <div className="space-y-4">
                  {analysis.suggestions.map((suggestion) => (
                    <motion.div
                      key={suggestion.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white rounded-lg p-4 border border-purple-200"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                            <Zap className="w-4 h-4 text-purple-600" />
                          </div>
                          <h4 className="font-semibold text-gray-900">{suggestion.title}</h4>
                          <span className="text-xs font-bold px-2 py-1 rounded bg-purple-100 text-purple-800">
                            {suggestion.type.toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 mb-3">{suggestion.description}</p>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <h5 className="text-sm font-medium text-gray-900 mb-2">Suggested Code:</h5>
                        <pre className="text-xs text-gray-800 bg-gray-100 p-2 rounded overflow-x-auto">
                          <code>{suggestion.suggestedCode}</code>
                        </pre>
                      </div>
                      <p className="text-xs text-gray-600 mt-2 italic">{suggestion.explanation}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* General Recommendations */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-6">
              <h3 className="text-xl font-bold text-green-900 mb-4 flex items-center">
                <TrendingUp className="h-6 w-6 mr-2" />
                General Recommendations
              </h3>
              <ul className="space-y-2">
                <li className="flex items-start text-green-800">
                  <CheckCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Optimize your meta descriptions for better click-through rates</span>
                </li>
                <li className="flex items-start text-green-800">
                  <CheckCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Compress images to improve page load speed</span>
                </li>
                <li className="flex items-start text-green-800">
                  <CheckCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Add structured data markup for rich snippets</span>
                </li>
                <li className="flex items-start text-green-800">
                  <CheckCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Improve internal linking structure</span>
                </li>
                <li className="flex items-start text-green-800">
                  <CheckCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Create and submit an XML sitemap</span>
                </li>
                <li className="flex items-start text-green-800">
                  <CheckCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  <span>Add social media meta tags for better sharing</span>
                </li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => {
                  setAnalysis(null);
                  setUrl('');
                }}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <Search className="w-4 h-4" />
                <span>New Analysis</span>
              </button>
              <button
                onClick={() => {
                  // Export functionality could be added here
                  console.log('Export analysis results');
                }}
                className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <Share2 className="w-4 h-4" />
                <span>Export Report</span>
              </button>
              {onClose && (
                <button
                  onClick={onClose}
                  className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                >
                  Close
                </button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
