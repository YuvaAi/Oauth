import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronDown, 
  ChevronRight, 
  Lightbulb, 
  Clock, 
  TrendingUp, 
  Code, 
  FileText,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  Copy,
  Check
} from 'lucide-react';
import { DetailedSuggestion } from '../../services/seoSuggestionsService';
import { exportService } from '../../services/exportService';

interface DetailedSuggestionsProps {
  suggestions: DetailedSuggestion[];
}

const priorityColors = {
  high: 'border-red-200 bg-red-50',
  medium: 'border-yellow-200 bg-yellow-50',
  low: 'border-blue-200 bg-blue-50'
};

const priorityIcons = {
  high: AlertTriangle,
  medium: AlertCircle,
  low: CheckCircle
};

const priorityTextColors = {
  high: 'text-red-800',
  medium: 'text-yellow-800',
  low: 'text-blue-800'
};

export function DetailedSuggestions({ suggestions }: DetailedSuggestionsProps) {
  const [expandedSuggestions, setExpandedSuggestions] = useState<Set<string>>(new Set());
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const toggleExpanded = (suggestionId: string) => {
    const newExpanded = new Set(expandedSuggestions);
    if (newExpanded.has(suggestionId)) {
      newExpanded.delete(suggestionId);
    } else {
      newExpanded.add(suggestionId);
    }
    setExpandedSuggestions(newExpanded);
  };

  const handleCopyCode = (code: string, suggestionId: string) => {
    exportService.copyToClipboard(code);
    setCopiedCode(suggestionId);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const groupedSuggestions = suggestions.reduce((acc, suggestion) => {
    if (!acc[suggestion.category]) {
      acc[suggestion.category] = [];
    }
    acc[suggestion.category].push(suggestion);
    return acc;
  }, {} as Record<string, DetailedSuggestion[]>);

  const categoryNames = {
    'meta-tags': 'Meta Tags Optimization',
    'performance': 'Performance Improvements',
    'keywords': 'Keyword Optimization',
    'accessibility': 'Accessibility Enhancements',
    'technical': 'Technical SEO Fixes',
    'broken-links': 'Link Management',
    'content': 'Content Optimization'
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl shadow-lg p-8"
    >
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <div className="bg-blue-100 p-3 rounded-lg mr-4">
            <Lightbulb className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Detailed SEO Recommendations</h2>
            <p className="text-gray-600">Step-by-step fixes with code examples and implementation guides</p>
          </div>
        </div>
        
        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">How to Use These Recommendations</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Start with <span className="font-semibold text-red-700">High Priority</span> issues for maximum impact</li>
            <li>• Follow the step-by-step instructions for each fix</li>
            <li>• Copy and customize the provided code examples</li>
            <li>• Test changes before deploying to production</li>
            <li>• Monitor your SEO performance after implementation</li>
          </ul>
        </div>
      </div>

      <div className="space-y-6">
        {Object.entries(groupedSuggestions).map(([category, categorySuggestions]) => (
          <div key={category} className="border border-gray-200 rounded-xl overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                {categoryNames[category as keyof typeof categoryNames] || category}
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                {categorySuggestions.length} recommendation{categorySuggestions.length !== 1 ? 's' : ''}
              </p>
            </div>

            <div className="divide-y divide-gray-200">
              {categorySuggestions.map((suggestion, index) => {
                const isExpanded = expandedSuggestions.has(suggestion.id);
                const PriorityIcon = priorityIcons[suggestion.priority];
                
                return (
                  <motion.div
                    key={suggestion.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className="p-6"
                  >
                    <div 
                      className="flex items-start justify-between cursor-pointer"
                      onClick={() => toggleExpanded(suggestion.id)}
                    >
                      <div className="flex items-start flex-1">
                        <div className={`p-2 rounded-lg mr-4 ${priorityColors[suggestion.priority]}`}>
                          <PriorityIcon className={`h-5 w-5 ${priorityTextColors[suggestion.priority]}`} />
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="text-lg font-semibold text-gray-900">{suggestion.title}</h4>
                            <div className="flex items-center space-x-4 text-sm text-gray-500">
                              <div className="flex items-center">
                                <Clock className="h-4 w-4 mr-1" />
                                <span>{suggestion.timeToImplement}</span>
                              </div>
                              <div className="flex items-center">
                                <TrendingUp className="h-4 w-4 mr-1" />
                                <span className={`font-medium ${
                                  suggestion.priority === 'high' ? 'text-red-600' : 
                                  suggestion.priority === 'medium' ? 'text-yellow-600' : 'text-blue-600'
                                }`}>
                                  {suggestion.priority.toUpperCase()} PRIORITY
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          <p className="text-gray-600 mb-3">{suggestion.explanation}</p>
                          
                          <div className="bg-green-50 p-3 rounded-lg">
                            <p className="text-sm text-green-800">
                              <strong>Expected Impact:</strong> {suggestion.estimatedImpact}
                            </p>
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

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="mt-6 pl-16"
                        >
                          {/* Step-by-Step Instructions */}
                          <div className="mb-6">
                            <h5 className="font-semibold text-gray-900 mb-3 flex items-center">
                              <FileText className="h-4 w-4 mr-2" />
                              Step-by-Step Implementation
                            </h5>
                            <div className="space-y-2">
                              {suggestion.stepByStepFix.map((step, stepIndex) => (
                                <div key={stepIndex} className="flex items-start">
                                  <div className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center text-xs font-semibold mr-3 mt-0.5 flex-shrink-0">
                                    {stepIndex + 1}
                                  </div>
                                  <p className="text-gray-700">{step.replace(/^\d+\.\s*/, '')}</p>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Code Example */}
                          {suggestion.codeExample && (
                            <div className="mb-6">
                              <div className="flex items-center justify-between mb-3">
                                <h5 className="font-semibold text-gray-900 flex items-center">
                                  <Code className="h-4 w-4 mr-2" />
                                  Code Example
                                </h5>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCopyCode(suggestion.codeExample!, suggestion.id);
                                  }}
                                  className="flex items-center space-x-2 px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                >
                                  {copiedCode === suggestion.id ? (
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
                                  <code>{suggestion.codeExample}</code>
                                </pre>
                              </div>
                            </div>
                          )}

                          {/* Content Example */}
                          {suggestion.contentExample && (
                            <div className="mb-6">
                              <h5 className="font-semibold text-gray-900 mb-3 flex items-center">
                                <FileText className="h-4 w-4 mr-2" />
                                Content Example
                              </h5>
                              <div className="bg-gray-50 rounded-lg p-4">
                                <pre className="text-gray-800 text-sm whitespace-pre-wrap">
                                  {suggestion.contentExample}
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
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {suggestions.length === 0 && (
        <div className="text-center py-12">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Great Job!</h3>
          <p className="text-gray-600">No major SEO issues found. Your website is well-optimized!</p>
        </div>
      )}
    </motion.div>
  );
}