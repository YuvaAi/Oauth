import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Target, 
  Image, 
  Link, 
  Smartphone, 
  FileText, 
  AlertCircle,
  CheckCircle,
  TrendingUp,
  Zap,
  RefreshCw,
  ExternalLink,
  Eye,
  Clock,
  Globe,
  Shield,
  Share2,
  Settings
} from 'lucide-react';
import { 
  websiteAnalyzeSeoApiService, 
  WebsiteAnalyzeSEOAnalysisResult,
  WebsiteAnalyzeSEOIssue,
  DomainData 
} from '../../services/websiteAnalyzeSeoApiService';

interface WebsiteAnalyzeSEOTabProps {
  url: string;
  loading?: boolean;
}

export function WebsiteAnalyzeSEOTab({ url, loading: externalLoading }: WebsiteAnalyzeSEOTabProps) {
  const [analysis, setAnalysis] = useState<WebsiteAnalyzeSEOAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showQuotaInfo, setShowQuotaInfo] = useState(false);

  useEffect(() => {
    if (url) {
      analyzeWebsite();
    }
  }, [url]);

  const analyzeWebsite = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await websiteAnalyzeSeoApiService.analyzeWebsite(url);
      setAnalysis(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  if (loading || externalLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Analyzing with Website Analyze SEO API...</p>
          <div className="mt-4 bg-gray-100 rounded-lg p-4 max-w-md mx-auto">
            <div className="text-sm text-gray-600 space-y-2">
              <div className="flex items-center justify-center space-x-2">
                <ExternalLink className="h-4 w-4" />
                <span>Connecting to Website Analyze API...</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <Eye className="h-4 w-4" />
                <span>Scanning website structure...</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <Target className="h-4 w-4" />
                <span>Analyzing SEO metrics...</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    const isQuotaExceeded = error.includes('Daily API quota');
    const isRateLimited = error.includes('Rate limit exceeded');
    
    return (
      <div className={`border rounded-xl p-6 text-center ${
        isQuotaExceeded 
          ? 'bg-orange-50 border-orange-200' 
          : 'bg-red-50 border-red-200'
      }`}>
        <AlertCircle className={`h-12 w-12 mx-auto mb-4 ${
          isQuotaExceeded ? 'text-orange-600' : 'text-red-600'
        }`} />
        <h3 className={`text-lg font-semibold mb-2 ${
          isQuotaExceeded ? 'text-orange-900' : 'text-red-900'
        }`}>
          {isQuotaExceeded ? 'Daily API Quota Exceeded' : 'Analysis Failed'}
        </h3>
        <p className={`mb-4 ${
          isQuotaExceeded ? 'text-orange-700' : 'text-red-700'
        }`}>
          {error}
        </p>
        
        {isQuotaExceeded ? (
          <div className="space-y-3">
            <p className="text-sm text-orange-600">
              You've reached your daily limit on the BASIC plan. The analysis below uses realistic mock data.
            </p>
            <div className="flex space-x-3 justify-center">
              <a
                href="https://rapidapi.com/website-analyze-and-seo-audit-pro/api/website-analyze-and-seo-audit-pro"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Upgrade Plan</span>
              </a>
              <button
                onClick={analyzeWebsite}
                className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Try Again</span>
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={analyzeWebsite}
            className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center space-x-2 mx-auto"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Retry Analysis</span>
          </button>
        )}
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="text-center py-20">
        <Target className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">No analysis data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* API Source Indicator */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${analysis.apiSource === 'real' ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
          <span className="text-sm text-gray-600">
            {analysis.apiSource === 'real' ? 'Real API Data' : 'Mock Data (API unavailable)'}
          </span>
          {analysis.apiSource === 'real' && (
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
              Rate limited to 1 req/2sec
            </span>
          )}
          {analysis.apiSource === 'mock' && error && error.includes('Daily API quota') && (
            <span className="text-xs text-orange-600 bg-orange-100 px-2 py-1 rounded">
              Quota exceeded - using mock data
            </span>
          )}
        </div>
        <button
          onClick={analyzeWebsite}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center space-x-2 text-sm"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Overall Score Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl p-8 text-white"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Website Analyze SEO Score</h2>
            <p className="text-blue-100">Comprehensive SEO analysis from Website Analyze API</p>
            <div className="mt-2 text-sm text-blue-200">
              Last updated: {new Date(analysis.metrics.timestamp).toLocaleTimeString()}
            </div>
          </div>
          <div className="text-center">
            <div className="text-6xl font-bold">{analysis.metrics.overallScore}</div>
            <div className="text-blue-100">out of 100</div>
            <div className="mt-2">
              {analysis.metrics.overallScore >= 80 ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-500 text-white">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Excellent
                </span>
              ) : analysis.metrics.overallScore >= 60 ? (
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
      </motion.div>

      {/* Domain Information */}
      {analysis.domainData && typeof analysis.domainData === 'object' && analysis.domainData.domain && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl p-8 text-white"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold mb-2 flex items-center">
                <Globe className="h-6 w-6 mr-2" />
                Domain Information
              </h2>
              <p className="text-purple-100">Comprehensive domain analysis and technical details</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">{analysis.domainData.domain}</div>
              <div className="text-purple-100">Domain Age: {analysis.domainData.age || 0} years</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Domain Basics */}
            <div className="bg-white bg-opacity-10 rounded-xl p-4">
              <h3 className="font-semibold mb-3 flex items-center">
                <Settings className="h-4 w-4 mr-2" />
                Domain Basics
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-purple-200">Registrar:</span>
                  <span className="font-medium">{analysis.domainData.registrar || 'Unknown'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-200">Country:</span>
                  <span className="font-medium">{analysis.domainData.whois?.country || 'Unknown'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-200">Organization:</span>
                  <span className="font-medium">{analysis.domainData.whois?.organization || 'Unknown'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-200">SSL Valid:</span>
                  <span className={`font-medium ${analysis.domainData.ssl?.valid ? 'text-green-300' : 'text-red-300'}`}>
                    {analysis.domainData.ssl?.valid ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            </div>

            {/* Backlinks & Authority */}
            <div className="bg-white bg-opacity-10 rounded-xl p-4">
              <h3 className="font-semibold mb-3 flex items-center">
                <TrendingUp className="h-4 w-4 mr-2" />
                Authority & Backlinks
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-purple-200">Total Backlinks:</span>
                  <span className="font-medium">{(analysis.domainData.backlinks?.total || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-200">Referring Domains:</span>
                  <span className="font-medium">{analysis.domainData.backlinks?.referringDomains || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-200">Domain Authority:</span>
                  <span className="font-medium">{analysis.domainData.backlinks?.authority || 0}/100</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-200">Global Rank:</span>
                  <span className="font-medium">#{(analysis.domainData.traffic?.rank || 0).toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Traffic & Technology */}
            <div className="bg-white bg-opacity-10 rounded-xl p-4">
              <h3 className="font-semibold mb-3 flex items-center">
                <Zap className="h-4 w-4 mr-2" />
                Traffic & Tech
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-purple-200">Est. Traffic:</span>
                  <span className="font-medium">{(analysis.domainData.traffic?.estimated || 0).toLocaleString()}/mo</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-200">Category:</span>
                  <span className="font-medium">{analysis.domainData.traffic?.category || 'Unknown'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-200">Subdomains:</span>
                  <span className="font-medium">{analysis.domainData.subdomains?.length || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-purple-200">Technologies:</span>
                  <span className="font-medium">{analysis.domainData.technologies?.length || 0}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Technologies & Subdomains */}
          {((analysis.domainData.technologies?.length || 0) > 0 || (analysis.domainData.subdomains?.length || 0) > 0) && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Technologies */}
              {(analysis.domainData.technologies?.length || 0) > 0 && (
                <div className="bg-white bg-opacity-10 rounded-xl p-4">
                  <h3 className="font-semibold mb-3 flex items-center">
                    <Settings className="h-4 w-4 mr-2" />
                    Technologies Detected
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(analysis.domainData.technologies || []).slice(0, 8).map((tech, index) => (
                      <span
                        key={index}
                        className="bg-white bg-opacity-20 text-white px-3 py-1 rounded-full text-xs font-medium"
                      >
                        {tech}
                      </span>
                    ))}
                    {(analysis.domainData.technologies?.length || 0) > 8 && (
                      <span className="bg-white bg-opacity-20 text-white px-3 py-1 rounded-full text-xs font-medium">
                        +{(analysis.domainData.technologies?.length || 0) - 8} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Subdomains */}
              {(analysis.domainData.subdomains?.length || 0) > 0 && (
                <div className="bg-white bg-opacity-10 rounded-xl p-4">
                  <h3 className="font-semibold mb-3 flex items-center">
                    <Globe className="h-4 w-4 mr-2" />
                    Subdomains
                  </h3>
                  <div className="space-y-1">
                    {(analysis.domainData.subdomains || []).slice(0, 6).map((subdomain, index) => (
                      <div key={index} className="text-sm">
                        <span className="text-purple-200">{subdomain}.</span>
                        <span className="font-medium">{analysis.domainData.domain}</span>
                      </div>
                    ))}
                    {(analysis.domainData.subdomains?.length || 0) > 6 && (
                      <div className="text-sm text-purple-200">
                        +{(analysis.domainData.subdomains?.length || 0) - 6} more subdomains
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Social Profiles */}
          {analysis.domainData.socialProfiles && Object.values(analysis.domainData.socialProfiles).some(profile => profile) && (
            <div className="mt-6 bg-white bg-opacity-10 rounded-xl p-4">
              <h3 className="font-semibold mb-3 flex items-center">
                <Share2 className="h-4 w-4 mr-2" />
                Social Media Profiles
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {analysis.domainData.socialProfiles?.facebook && (
                  <a
                    href={analysis.domainData.socialProfiles.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-2"
                  >
                    <span>📘</span>
                    <span>Facebook</span>
                  </a>
                )}
                {analysis.domainData.socialProfiles?.twitter && (
                  <a
                    href={analysis.domainData.socialProfiles.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-sky-500 hover:bg-sky-600 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-2"
                  >
                    <span>🐦</span>
                    <span>Twitter</span>
                  </a>
                )}
                {analysis.domainData.socialProfiles?.linkedin && (
                  <a
                    href={analysis.domainData.socialProfiles.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-700 hover:bg-blue-800 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-2"
                  >
                    <span>💼</span>
                    <span>LinkedIn</span>
                  </a>
                )}
                {analysis.domainData.socialProfiles?.instagram && (
                  <a
                    href={analysis.domainData.socialProfiles.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-pink-600 hover:bg-pink-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-2"
                  >
                    <span>📷</span>
                    <span>Instagram</span>
                  </a>
                )}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={<FileText className="h-6 w-6" />}
          title="Page Title"
          score={analysis.metrics.pageTitle.score}
          value={`"${analysis.metrics.pageTitle.text.substring(0, 40)}${analysis.metrics.pageTitle.text.length > 40 ? '...' : ''}"`}
          subtitle={`${analysis.metrics.pageTitle.length} characters`}
        />
        <MetricCard
          icon={<FileText className="h-6 w-6" />}
          title="Meta Description"
          score={analysis.metrics.metaDescription.score}
          value={`"${analysis.metrics.metaDescription.text.substring(0, 40)}${analysis.metrics.metaDescription.text.length > 40 ? '...' : ''}"`}
          subtitle={`${analysis.metrics.metaDescription.length} characters`}
        />
        <MetricCard
          icon={<Image className="h-6 w-6" />}
          title="Images"
          score={analysis.metrics.images.score}
          value={`${analysis.metrics.images.withAlt}/${analysis.metrics.images.total} with alt`}
          subtitle={`${analysis.metrics.images.withoutAlt} missing alt text`}
        />
        <MetricCard
          icon={<Link className="h-6 w-6" />}
          title="Links"
          score={analysis.metrics.links.score}
          value={`${analysis.metrics.links.internal} internal, ${analysis.metrics.links.external} external`}
          subtitle={`${analysis.metrics.links.broken} broken links`}
        />
        <MetricCard
          icon={<Target className="h-6 w-6" />}
          title="Keywords"
          score={analysis.metrics.keywords.score}
          value={`${analysis.metrics.keywords.density.toFixed(1)}% density`}
          subtitle={`Keywords: ${analysis.metrics.keywords.mainKeywords.slice(0, 2).join(', ')}`}
        />
        <MetricCard
          icon={<Zap className="h-6 w-6" />}
          title="Performance"
          score={analysis.metrics.performance.score}
          value={`${analysis.metrics.performance.loadTime.toFixed(1)}s load time`}
          subtitle="Page speed score"
        />
        <MetricCard
          icon={<Smartphone className="h-6 w-6" />}
          title="Mobile"
          score={analysis.metrics.mobile.score}
          value={analysis.metrics.mobile.responsive ? 'Responsive' : 'Not Responsive'}
          subtitle="Mobile optimization"
        />
        <MetricCard
          icon={<Share2 className="h-6 w-6" />}
          title="Social Media"
          score={analysis.metrics.socialMedia.score}
          value={analysis.metrics.socialMedia.openGraph ? 'Open Graph' : 'Missing OG'}
          subtitle={analysis.metrics.socialMedia.twitterCards ? 'Twitter Cards' : 'No Twitter'}
        />
        <MetricCard
          icon={<Shield className="h-6 w-6" />}
          title="Technical"
          score={analysis.metrics.technical.score}
          value={analysis.metrics.technical.ssl ? 'HTTPS' : 'HTTP'}
          subtitle={`${analysis.metrics.technical.robotsTxt ? 'Robots.txt' : 'No robots.txt'} • ${analysis.metrics.technical.sitemap ? 'Sitemap' : 'No sitemap'}`}
        />
      </div>

      {/* Detailed Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Headings Structure */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <FileText className="h-5 w-5 text-blue-600 mr-2" />
            Heading Structure
          </h3>
          <div className="space-y-3">
            {analysis.metrics.headings.h1.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-700">H1 Tags ({analysis.metrics.headings.h1.length})</h4>
                <ul className="text-sm text-gray-600 mt-1">
                  {analysis.metrics.headings.h1.map((h1, index) => (
                    <li key={index} className="flex items-center">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      {h1}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {analysis.metrics.headings.h2.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-700">H2 Tags ({analysis.metrics.headings.h2.length})</h4>
                <ul className="text-sm text-gray-600 mt-1">
                  {analysis.metrics.headings.h2.slice(0, 3).map((h2, index) => (
                    <li key={index} className="flex items-center">
                      <span className="w-2 h-2 bg-orange-500 rounded-full mr-2"></span>
                      {h2}
                    </li>
                  ))}
                  {analysis.metrics.headings.h2.length > 3 && (
                    <li className="text-gray-500">... and {analysis.metrics.headings.h2.length - 3} more</li>
                  )}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Performance & Technical Metrics */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Settings className="h-5 w-5 text-green-600 mr-2" />
            Technical Metrics
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Page Load Time</span>
              <span className="font-semibold">{analysis.metrics.performance.loadTime.toFixed(2)}s</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">SSL Certificate</span>
              <span className={`font-semibold ${analysis.metrics.technical.ssl ? 'text-green-600' : 'text-red-600'}`}>
                {analysis.metrics.technical.ssl ? 'Yes' : 'No'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Robots.txt</span>
              <span className={`font-semibold ${analysis.metrics.technical.robotsTxt ? 'text-green-600' : 'text-red-600'}`}>
                {analysis.metrics.technical.robotsTxt ? 'Present' : 'Missing'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">XML Sitemap</span>
              <span className={`font-semibold ${analysis.metrics.technical.sitemap ? 'text-green-600' : 'text-red-600'}`}>
                {analysis.metrics.technical.sitemap ? 'Present' : 'Missing'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Mobile Score</span>
              <span className="font-semibold">{analysis.metrics.mobile.score}/100</span>
            </div>
          </div>
        </div>
      </div>

      {/* Issues Section */}
      {analysis.issues.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <AlertCircle className="h-6 w-6 text-orange-600 mr-2" />
            Issues Found ({analysis.issues.length})
          </h3>
          <div className="space-y-3">
            {analysis.issues.map((issue) => (
              <IssueCard key={issue.id} issue={issue} />
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {analysis.recommendations.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6">
          <h3 className="text-xl font-bold text-green-900 mb-4 flex items-center">
            <TrendingUp className="h-6 w-6 mr-2" />
            Recommendations
          </h3>
          <ul className="space-y-2">
            {analysis.recommendations.map((rec, index) => (
              <li key={index} className="flex items-start text-green-800">
                <CheckCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Competitor Comparison */}
      {analysis.competitorComparison && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="text-xl font-bold text-blue-900 mb-4 flex items-center">
            <TrendingUp className="h-6 w-6 mr-2" />
            Competitor Comparison
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-900">
                {analysis.competitorComparison.betterThan}%
              </div>
              <div className="text-blue-700">Better than competitors</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-900">
                {analysis.competitorComparison.averageScore}
              </div>
              <div className="text-blue-700">Industry average</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper Components
function MetricCard({ icon, title, score, value, subtitle }: any) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="text-gray-600">{icon}</div>
        <div className={`text-2xl font-bold ${getScoreColor(score).split(' ')[0]}`}>
          {score}
        </div>
      </div>
      <h4 className="font-semibold text-gray-900">{title}</h4>
      <p className="text-sm text-gray-900 mt-1 font-medium">{value}</p>
      {subtitle && (
        <p className="text-xs text-gray-600 mt-1">{subtitle}</p>
      )}
    </motion.div>
  );
}

function IssueCard({ issue }: { issue: WebsiteAnalyzeSEOIssue }) {
  const [showFix, setShowFix] = useState(false);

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
      case 'title': return <FileText className="h-4 w-4" />;
      case 'meta': return <FileText className="h-4 w-4" />;
      case 'headings': return <FileText className="h-4 w-4" />;
      case 'images': return <Image className="h-4 w-4" />;
      case 'links': return <Link className="h-4 w-4" />;
      case 'keywords': return <Target className="h-4 w-4" />;
      case 'performance': return <Zap className="h-4 w-4" />;
      case 'mobile': return <Smartphone className="h-4 w-4" />;
      case 'social': return <Share2 className="h-4 w-4" />;
      case 'technical': return <Shield className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  return (
    <motion.div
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
          <p className="text-xs mt-2 font-medium">💡 {issue.recommendation}</p>
        </div>
        <span className="text-xs font-bold px-2 py-1 rounded bg-white">
          Impact: {issue.impact}%
        </span>
      </div>
      {issue.fixCode && (
        <div className="mt-3">
          <button
            onClick={() => setShowFix(!showFix)}
            className="text-sm font-medium hover:underline flex items-center space-x-1"
          >
            <span>{showFix ? '▼' : '▶'}</span>
            <span>{showFix ? 'Hide Fix' : 'Show Fix'}</span>
          </button>
          {showFix && (
            <pre className="mt-2 bg-gray-800 text-green-400 p-3 rounded text-xs overflow-x-auto">
              <code>{issue.fixCode}</code>
            </pre>
          )}
        </div>
      )}
    </motion.div>
  );
}
