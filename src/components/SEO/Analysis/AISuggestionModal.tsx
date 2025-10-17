import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  X, 
  Sparkles, 
  Copy, 
  Download, 
  Check, 
  Code, 
  Lightbulb
} from 'lucide-react';
import { SEOIssue, AISuggestion } from '../../types';
import { seoAnalysisService } from '../../services/seoAnalysisService';
import { exportService } from '../../services/exportService';
import { LLMSuggestion, llmSuggestionService, LLMSuggestionResponse } from '../../services/llmSuggestionService';

interface AISuggestionModalProps {
  issue: SEOIssue | LLMSuggestion | null;
  onClose: () => void;
  onApply?: (suggestion: AISuggestion) => void;
  type?: 'seo-issue' | 'llm-recommendation';
}

export function AISuggestionModal({ issue, onClose, onApply, type = 'seo-issue' }: AISuggestionModalProps) {
  const [suggestion, setSuggestion] = useState<AISuggestion | null>(null);
  const [llmSuggestion, setLlmSuggestion] = useState<LLMSuggestionResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    if (issue) {
      generateAISuggestion();
    }
  }, [issue]);

  const generateAISuggestion = async () => {
    if (!issue) return;
    
    setLoading(true);
    try {
      if (type === 'llm-recommendation' && 'title' in issue) {
        const llmSuggestionResponse = await llmSuggestionService.generateSuggestion(issue as LLMSuggestion);
        setLlmSuggestion(llmSuggestionResponse);
      } else if (type === 'seo-issue' && 'id' in issue) {
        const aiSuggestion = await seoAnalysisService.generateAIFix(issue.id, issue.category);
        setSuggestion(aiSuggestion);
      }
    } catch (error) {
      console.error('Failed to generate AI suggestion:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (type === 'seo-issue' && suggestion) {
      exportService.copyToClipboard(suggestion.suggestedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else if (type === 'llm-recommendation' && llmSuggestion) {
      const content = `${llmSuggestion.whatIsTheIssue}\n\n${llmSuggestion.whyItMatters}\n\nHow to fix:\n${llmSuggestion.howToFix.join('\n')}`;
      navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleApply = () => {
    if (suggestion && onApply) {
      onApply(suggestion);
      setApplied(true);
      setTimeout(() => setApplied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (!suggestion) return;
    
    const content = `# ${suggestion.title}

## Description
${suggestion.description}

## Code
\`\`\`html
${suggestion.suggestedCode}
\`\`\`

## Explanation
${suggestion.explanation}
`;
    
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${suggestion.title.toLowerCase().replace(/\s+/g, '-')}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!issue) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className={`bg-gradient-to-r px-6 py-4 ${
          type === 'llm-recommendation' 
            ? 'from-indigo-600 to-purple-600' 
            : 'from-blue-600 to-blue-700'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-white bg-opacity-20 p-2 rounded-lg">
                <div className="relative">
                  <Sparkles className="h-5 w-5 text-white" />
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-400 rounded-full"></div>
                </div>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">
                  {type === 'llm-recommendation' ? 'LLM Optimization Guide' : 'Gemini AI Fix'}
                </h2>
                <p className="text-blue-100 text-sm">
                  {type === 'llm-recommendation' && 'title' in issue ? issue.title : 
                   type === 'seo-issue' && 'title' in issue ? issue.title : 'Issue'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-blue-100 p-2 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Generating AI Solution...
              </h3>
              <p className="text-gray-600">
                Google Gemini AI is analyzing your issue and creating optimized solutions
              </p>
            </div>
          ) : (suggestion || llmSuggestion) ? (
            <div className="space-y-6">
              {/* Issue Summary */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-2">
                  {type === 'llm-recommendation' ? 'Recommendation Summary' : 'Issue Summary'}
                </h3>
                <p className="text-gray-700">
                  {type === 'llm-recommendation' && 'description' in issue ? issue.description :
                   type === 'seo-issue' && 'description' in issue ? issue.description : 'No description available'}
                </p>
                <div className="flex items-center mt-2 space-x-4 text-sm">
                  {type === 'llm-recommendation' && 'category' in issue && 'priority' in issue ? (
                    <>
                      <span className="text-gray-500">Category: {issue.category}</span>
                      <span className="text-gray-500">Priority: {issue.priority}</span>
                      <span className={`font-medium ${
                        issue.priority === 'HIGH' ? 'text-red-600' : 
                        issue.priority === 'MEDIUM' ? 'text-yellow-600' : 'text-green-600'
                      }`}>
                        {issue.priority}
                      </span>
                    </>
                  ) : type === 'seo-issue' && 'category' in issue && 'severity' in issue ? (
                    <>
                      <span className="text-gray-500">Category: {issue.category}</span>
                      <span className="text-gray-500">Impact: {issue.impact}%</span>
                      <span className={`font-medium ${
                        issue.severity === 'critical' ? 'text-red-600' : 
                        issue.severity === 'warning' ? 'text-yellow-600' : 'text-blue-600'
                      }`}>
                        {issue.severity.toUpperCase()}
                      </span>
                    </>
                  ) : null}
                </div>
              </div>

              {/* AI Solution */}
              {type === 'seo-issue' && suggestion ? (
                <>
                  <div>
                    <div className="flex items-center mb-4">
                      <Lightbulb className="h-5 w-5 text-yellow-500 mr-2" />
                      <h3 className="text-lg font-semibold text-gray-900">{suggestion.title}</h3>
                    </div>
                    <p className="text-gray-700 mb-4">{suggestion.description}</p>
                  </div>

                  {/* Code Preview */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        <Code className="h-5 w-5 text-gray-500 mr-2" />
                        <h4 className="font-semibold text-gray-900">Suggested Code</h4>
                      </div>
                      <button
                        onClick={handleCopy}
                        className="flex items-center space-x-2 px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                      >
                        {copied ? (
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
                        <code>{suggestion.suggestedCode}</code>
                      </pre>
                    </div>
                  </div>

                  {/* Explanation */}
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-900 mb-2">How This Helps</h4>
                    <p className="text-blue-800">{suggestion.explanation}</p>
                  </div>
                </>
              ) : type === 'llm-recommendation' && llmSuggestion ? (
                <>
                  {/* What is the Issue */}
                  <div className="bg-red-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-red-900 mb-2">What is the Issue?</h4>
                    <p className="text-red-800">{llmSuggestion.whatIsTheIssue}</p>
                  </div>

                  {/* Why it Matters */}
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-900 mb-2">Why it Matters for LLM Search</h4>
                    <p className="text-blue-800">{llmSuggestion.whyItMatters}</p>
                  </div>

                  {/* How to Fix */}
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-green-900 mb-2">How to Fix</h4>
                    <ul className="space-y-2">
                      {llmSuggestion.howToFix.map((step, index) => (
                        <li key={index} className="flex items-start">
                          <span className="flex-shrink-0 w-6 h-6 bg-green-600 text-white text-sm rounded-full flex items-center justify-center mr-3 mt-0.5">
                            {index + 1}
                          </span>
                          <span className="text-green-800">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Implementation Steps */}
                  <div className="bg-indigo-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-indigo-900 mb-2">Implementation Steps</h4>
                    <ul className="space-y-2">
                      {llmSuggestion.implementationSteps.map((step, index) => (
                        <li key={index} className="flex items-start">
                          <span className="flex-shrink-0 w-6 h-6 bg-indigo-600 text-white text-sm rounded-full flex items-center justify-center mr-3 mt-0.5">
                            {index + 1}
                          </span>
                          <span className="text-indigo-800">{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Code Examples */}
                  {llmSuggestion.codeExamples && llmSuggestion.codeExamples.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center">
                          <Code className="h-5 w-5 text-gray-500 mr-2" />
                          <h4 className="font-semibold text-gray-900">Code Examples</h4>
                        </div>
                        <button
                          onClick={handleCopy}
                          className="flex items-center space-x-2 px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                          {copied ? (
                            <>
                              <Check className="h-4 w-4 text-green-600" />
                              <span className="text-green-600">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      {llmSuggestion.codeExamples.map((example, index) => (
                        <div key={index} className="bg-gray-900 rounded-lg p-4 overflow-x-auto mb-2">
                          <pre className="text-gray-100 text-sm">
                            <code>{example}</code>
                          </pre>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Expected Impact */}
                  <div className="bg-yellow-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-yellow-900 mb-2">Expected Impact</h4>
                    <p className="text-yellow-800">{llmSuggestion.expectedImpact}</p>
                  </div>

                  {/* Related Recommendations */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-2">Related Recommendations</h4>
                    <ul className="space-y-1">
                      {llmSuggestion.relatedRecommendations.map((rec, index) => (
                        <li key={index} className="text-gray-700">• {rec}</li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : null}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Sparkles className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p>Failed to generate AI suggestion. Please try again.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        {(suggestion || llmSuggestion) && !loading && (
          <div className="bg-gray-50 px-6 py-4 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Generated by Google Gemini AI • {type === 'llm-recommendation' ? 'Always review recommendations before implementation' : 'Always review code before implementation'}
            </div>
            <div className="flex items-center space-x-3">
              {type === 'seo-issue' && suggestion && (
                <>
                  <button
                    onClick={handleDownload}
                    className="flex items-center space-x-2 px-4 py-2 text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download</span>
                  </button>
                  {onApply && (
                    <button
                      onClick={handleApply}
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                    >
                      {applied ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>Applied!</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          <span>Apply Fix</span>
                        </>
                      )}
                    </button>
                  )}
                </>
              )}
              {type === 'llm-recommendation' && (
                <button
                  onClick={handleCopy}
                  className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy Guide</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}