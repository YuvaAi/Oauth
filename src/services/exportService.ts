import { SEOAnalysis } from '../types';

export const exportService = {
  exportAsJSON(analysis: SEOAnalysis): void {
    const dataStr = JSON.stringify(analysis, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `seo-analysis-${new Date(analysis.timestamp).toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  },

  exportAsTXT(analysis: SEOAnalysis): void {
    const content = `
SEO ANALYSIS REPORT
==================
Website: ${analysis.url}
Date: ${new Date(analysis.timestamp).toLocaleDateString()}
Health Score: ${analysis.healthScore}/100

ISSUES FOUND:
${analysis.issues.map(issue => `
- ${issue.title} (${issue.severity.toUpperCase()})
  Category: ${issue.category}
  Impact: ${issue.impact}%
  Description: ${issue.description}
`).join('')}

AI SUGGESTIONS:
${analysis.suggestions.map(suggestion => `
- ${suggestion.title}
  Type: ${suggestion.type}
  Description: ${suggestion.description}
  
  Suggested Code:
  ${suggestion.suggestedCode}
  
  Explanation: ${suggestion.explanation}
`).join('')}
    `;

    const dataBlob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `seo-analysis-${new Date(analysis.timestamp).toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  },

  copyToClipboard(text: string): void {
    navigator.clipboard.writeText(text).then(() => {
      // Success feedback would be handled by the component
    });
  }
};