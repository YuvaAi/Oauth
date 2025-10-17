import React from 'react';
import { motion } from 'framer-motion';
import { 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  Tag, 
  Zap, 
  Search, 
  Eye, 
  Link,
  Settings,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { SEOIssue } from '../../types';

interface IssueBreakdownProps {
  issues: SEOIssue[];
  onIssueClick: (issue: SEOIssue) => void;
}

const categoryIcons = {
  'meta-tags': Tag,
  'performance': Zap,
  'keywords': Search,
  'accessibility': Eye,
  'broken-links': Link,
  'technical': Settings
};

const categoryNames = {
  'meta-tags': 'Meta Tags',
  'performance': 'Performance',
  'keywords': 'Keywords',
  'accessibility': 'Accessibility',
  'broken-links': 'Broken Links',
  'technical': 'Technical SEO'
};

const severityColors = {
  'critical': 'border-red-200 bg-red-50 text-red-800',
  'warning': 'border-yellow-200 bg-yellow-50 text-yellow-800',
  'info': 'border-blue-200 bg-blue-50 text-blue-800'
};

const severityIcons = {
  'critical': AlertTriangle,
  'warning': AlertCircle,
  'info': Info
};

export function IssueBreakdown({ issues, onIssueClick }: IssueBreakdownProps) {
  const getStatusIcon = (severity: string) => {
    return severity === 'info' ? CheckCircle : XCircle;
  };

  const getStatusColor = (severity: string) => {
    return severity === 'info' ? 'text-green-600' : 'text-red-600';
  };

  const groupedIssues = issues.reduce((acc, issue) => {
    if (!acc[issue.category]) {
      acc[issue.category] = [];
    }
    acc[issue.category].push(issue);
    return acc;
  }, {} as Record<string, SEOIssue[]>);

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Issue Breakdown</h2>
        <p className="text-gray-600">Click on any issue to get AI-powered fix suggestions</p>
      </div>

      <div className="space-y-6">
        {Object.entries(groupedIssues).map(([category, categoryIssues], index) => {
          const IconComponent = categoryIcons[category as keyof typeof categoryIcons] || Settings;
          
          return (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="border border-gray-200 rounded-xl p-6"
            >
              <div className="flex items-center mb-4">
                <div className="bg-blue-100 p-2 rounded-lg mr-3">
                  <IconComponent className="h-5 w-5 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {categoryNames[category as keyof typeof categoryNames] || category}
                </h3>
                <span className="ml-auto bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-sm font-medium">
                  {categoryIssues.length} issue{categoryIssues.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="space-y-3">
                {categoryIssues.map((issue, issueIndex) => {
                  const SeverityIcon = severityIcons[issue.severity];
                  
                  return (
                    <motion.button
                      key={issue.id}
                      onClick={() => onIssueClick(issue)}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: (index * 0.1) + (issueIndex * 0.05) }}
                      className={`w-full text-left p-4 rounded-lg border transition-all duration-200 hover:shadow-md hover:scale-102 ${severityColors[issue.severity]}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start flex-1">
                        <SeverityIcon className="h-5 w-5 mt-0.5 mr-3 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold">{issue.title}</h4>
                            <span className="text-sm font-medium ml-2">
                              Impact: {issue.impact}%
                            </span>
                          </div>
                          <p className="text-sm opacity-90 line-clamp-2">
                            {issue.description}
                          </p>
                          {issue.element && (
                            <div className="mt-2">
                              <span className="inline-flex items-center px-2 py-1 rounded-md bg-white bg-opacity-50 text-xs font-mono">
                                {issue.element}
                              </span>
                            </div>
                          )}
                        </div>
                        </div>
                        
                        {/* Status Indicator */}
                        <div className="ml-4 flex-shrink-0">
                          {React.createElement(getStatusIcon(issue.severity), {
                            className: `h-6 w-6 ${getStatusColor(issue.severity)}`
                          })}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}