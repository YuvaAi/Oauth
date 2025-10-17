import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Target, 
  TrendingUp, 
  Clock, 
  AlertTriangle, 
  AlertCircle, 
  Info,
  ChevronDown,
  ChevronRight,
  Copy,
  Check,
  Zap,
  Award
} from 'lucide-react';
import { SEOInsightReport as SEOInsightReportType } from '../../services/seoInsightReportService';
import { exportService } from '../../services/exportService';

interface SEOInsightReportProps {
  report: SEOInsightReportType;
}

const priorityColors = {
  'High': 'border-red-200 bg-red-50 text-red-800',
  'Medium': 'border-yellow-200 bg-yellow-50 text-yellow-800',
  'Low': 'border-blue-200 bg-blue-50 text-blue-800'
};

const priorityIcons = {
  'High': AlertTriangle,
  'Medium': AlertCircle,
  'Low': Info
};

const priorityBadgeColors = {
  'High': 'bg-red-100 text-red-800',
  'Medium': 'bg-yellow-100 text-yellow-800',
  'Low': 'bg-blue-100 text-blue-800'
};

export function SEOInsightReport({ report }: SEOInsightReportProps) {
  const [expandedIssues, setExpandedIssues] = useState<Set<string>>(new Set());
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const toggleExpanded = (issueId: string) => {
    const newExpanded = new Set(expandedIssues);
    if (newExpanded.has(issueId)) {
      newExpanded.delete(issueId);
    } else {
      newExpanded.add(issueId);
    }
    setExpandedIssues(newExpanded);
  };

  const handleCopyCode = (code: string, issueId: string) => {
    exportService.copyToClipboard(code);
    setCopiedCode(issueId);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const sortedIssues = [...report.issues].sort((a, b) => {
    const priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    }
    return b.pointsLost - a.pointsLost;
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl shadow-lg p-8"
    >
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-3 rounded-lg mr-4">
            <Target className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">SEO Insight Report</h2>
            <p className="text-gray-600">Detailed breakdown of {report.totalPointsToGain} points to reach 100/100</p>
          </div>
        </div>

        {/* Score Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">Current Score</p>
                <p className="text-2xl font-bold text-blue-900">{report.currentScore}/100</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500" />
            </div>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">Target Score</p>
                <p className="text-2xl font-bold text-green-900">{report.targetScore}/100</p>
              </div>
              <Award className="h-8 w-8 text-green-500" />
            </div>
          </div>
          
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 font-medium">Points to Gain</p>
                <p className="text-2xl font-bold text-orange-900">+{report.totalPointsToGain}</p>
              </div>
              <Zap className="h-8 w-8 text-orange-500" />
            </div>
          </div>
          
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Est. Time</p>
                <p className="text-2xl font-bold text-purple-900">{report.estimatedTotalTime}</p>
              </div>
              <Clock className="h-8 w-8 text-purple-500" />
            </div>
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-3">Priority Breakdown</h3>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
              <span className="text-sm text-gray-700">High Priority: {report.priorityBreakdown.high} issues</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
              <span className="text-sm text-gray-700">Medium Priority: {report.priorityBreakdown.medium} issues</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
              <span className="text-sm text-gray-700">Low Priority: {report.priorityBreakdown.low} issues</span>
            </div>
          </div>
        </div>
      </div>

      {/* Issues List */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Issues to Fix ({report.issues.length})</h3>
        
        {sortedIssues.map((issue, index) => {
          const isExpanded = expandedIssues.has(issue.id);
          const PriorityIcon = priorityIcons[issue.priority];
          
          return (
            <motion.div
              key={issue.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="border border-gray-200 rounded-xl overflow-hidden"
            >
              <div 
                className="p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => toggleExpanded(issue.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start flex-1">
                    <div className={`p-2 rounded-lg mr-4 ${priorityColors[issue.priority]}`}>
                      <PriorityIcon className="h-5 w-5" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-lg font-semibold text-gray-900">
                          ➤ Issue {index + 1} – {issue.title}
                        </h4>
                        <div className="flex items-center space-x-3">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${priorityBadgeColors[issue.priority]}`}>
                            {issue.priority} Impact
                          </span>
                          <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-bold">
                            -{issue.pointsLost} points
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-gray-700 mb-3">
                        <strong>Description:</strong> {issue.description}
                      </p>
                      
                      <div className="flex items-center text-sm text-gray-500 space-x-4">
                        <span>Category: {issue.category}</span>
                        <span>Time: {issue.estimatedTimeToFix}</span>
                      </div>
                    </div>
                  </div>
                  
                  <button className="ml-4 p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    {isExpanded ? (
                      <ChevronDown className="h-5 w-5 text-gray-500" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-gray-500" />
                    )}
                  </button>
                </div>
              </div>

              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="border-t border-gray-200 p-6 bg-gray-50"
                >
                  {/* Why It Matters */}
                  <div className="mb-6">
                    <h5 className="font-semibold text-gray-900 mb-2">Why It Matters:</h5>
                    <p className="text-gray-700">{issue.whyItMatters}</p>
                  </div>

                  {/* How to Fix */}
                  <div className="mb-6">
                    <h5 className="font-semibold text-gray-900 mb-3">How to Fix:</h5>
                    <div className="space-y-2">
                      {issue.howToFix.map((step, stepIndex) => (
                        <div key={stepIndex} className="flex items-start">
                          <div className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center text-xs font-semibold mr-3 mt-0.5 flex-shrink-0">
                            {stepIndex + 1}
                          </div>
                          <p className="text-gray-700">{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Code Example */}
                  {issue.codeExample && (
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-3">
                        <h5 className="font-semibold text-gray-900">Example Code:</h5>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyCode(issue.codeExample!, issue.id);
                          }}
                          className="flex items-center space-x-2 px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                          {copiedCode === issue.id ? (
                            <>
                              <Check className="h-4 w-4 text-green-600" />
                              <span className="text-green-600">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4" />
                              <span>Copy Code</span>
                            </>
                          )}
                        </button>
                      </div>
                      <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
                        <pre className="text-gray-100 text-sm">
                          <code>{issue.codeExample}</code>
                        </pre>
                      </div>
                    </div>
                  )}

                  {/* Config Example */}
                  {issue.configExample && (
                    <div className="mb-6">
                      <h5 className="font-semibold text-gray-900 mb-3">Configuration Example:</h5>
                      <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
                        <pre className="text-gray-100 text-sm">
                          <code>{issue.configExample}</code>
                        </pre>
                      </div>
                    </div>
                  )}

                  {/* Implementation Tips */}
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h5 className="font-semibold text-yellow-900 mb-2">💡 Implementation Tips</h5>
                    <ul className="text-sm text-yellow-800 space-y-1">
                      <li>• Always backup your website before making changes</li>
                      <li>• Test changes on a staging environment first</li>
                      <li>• Monitor your site's performance after implementation</li>
                      <li>• Use Google Search Console to track improvements</li>
                    </ul>
                  </div>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Action Plan Summary */}
      <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg">
        <h3 className="font-bold text-gray-900 mb-4">🎯 Recommended Action Plan</h3>
        <div className="space-y-2 text-sm text-gray-700">
          <p><strong>Phase 1 (Week 1):</strong> Fix all High Priority issues ({report.priorityBreakdown.high} issues) - Expected gain: ~{Math.round(report.totalPointsToGain * 0.6)} points</p>
          <p><strong>Phase 2 (Week 2):</strong> Address Medium Priority issues ({report.priorityBreakdown.medium} issues) - Expected gain: ~{Math.round(report.totalPointsToGain * 0.3)} points</p>
          <p><strong>Phase 3 (Week 3):</strong> Complete Low Priority optimizations ({report.priorityBreakdown.low} issues) - Expected gain: ~{Math.round(report.totalPointsToGain * 0.1)} points</p>
        </div>
        <div className="mt-4 p-3 bg-white rounded-lg">
          <p className="text-sm text-gray-600">
            <strong>Total Estimated Time:</strong> {report.estimatedTotalTime} | 
            <strong> Expected Final Score:</strong> {report.targetScore}/100 🎉
          </p>
        </div>
      </div>
    </motion.div>
  );
}