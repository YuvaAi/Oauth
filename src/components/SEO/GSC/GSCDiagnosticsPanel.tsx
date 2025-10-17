import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Settings, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  RefreshCw, 
  ExternalLink,
  Clock,
  Search,
  Shield,
  Zap,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { gscDiagnosticsService, GSCDiagnosticResult } from '../../services/gscDiagnosticsService';
import { googleSearchConsoleService } from '../../services/googleSearchConsoleService';
import { useAuth } from '../../hooks/useAuth';

interface GSCDiagnosticsPanelProps {
  siteUrl: string;
  onDiagnosticsComplete?: (result: GSCDiagnosticResult) => void;
}

export function GSCDiagnosticsPanel({ siteUrl, onDiagnosticsComplete }: GSCDiagnosticsPanelProps) {
  const [diagnosticResult, setDiagnosticResult] = useState<GSCDiagnosticResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [extendedDateTest, setExtendedDateTest] = useState(false);
  const { user } = useAuth();

  const runDiagnostics = async (useExtendedRange = false) => {
    // Try to initialize persistent auth first
    if (user && !googleSearchConsoleService.getAuthState().isAuthenticated) {
      console.log('🔄 Attempting to restore GSC authentication...');
      await googleSearchConsoleService.initializePersistentAuth(user.uid);
    }
    
    const authState = googleSearchConsoleService.getAuthState();
    
    if (!authState.isAuthenticated || !authState.accessToken) {
      setDiagnosticResult({
        tokenValid: false,
        siteUrlValid: false,
        dataInGSC: false,
        recommendation: "❌ Not connected to Google Search Console. Please connect first.",
        details: {
          tokenStatus: 'missing',
          siteUrlStatus: 'invalid',
          dataStatus: 'unknown',
          suggestedActions: ["Click 'Connect Google Search Console' to get started"]
        }
      });
      return;
    }

    setIsRunning(true);
    setExtendedDateTest(useExtendedRange);

    try {
      const options = {
        siteUrl,
        accessToken: authState.accessToken,
        ...(useExtendedRange && {
          dateRange: {
            startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            endDate: new Date().toISOString().split('T')[0]
          }
        })
      };

      const result = useExtendedRange 
        ? await gscDiagnosticsService.testWithExtendedDateRange(options)
        : await gscDiagnosticsService.runDiagnostics(options);

      setDiagnosticResult(result);
      onDiagnosticsComplete?.(result);
    } catch (error) {
      console.error('Diagnostics failed:', error);
      setDiagnosticResult({
        tokenValid: false,
        siteUrlValid: false,
        dataInGSC: false,
        recommendation: "❌ Diagnostic check failed due to an error.",
        details: {
          tokenStatus: 'invalid',
          siteUrlStatus: 'invalid',
          dataStatus: 'unknown',
          errorMessage: error instanceof Error ? error.message : 'Unknown error',
          suggestedActions: ["Try again in a few minutes", "Check your internet connection"]
        }
      });
    } finally {
      setIsRunning(false);
    }
  };

  const getStatusIcon = (status: boolean) => {
    return status ? (
      <CheckCircle className="h-5 w-5 text-green-600" />
    ) : (
      <XCircle className="h-5 w-5 text-red-600" />
    );
  };

  const getStatusColor = (status: boolean) => {
    return status ? 'text-green-800 bg-green-50 border-green-200' : 'text-red-800 bg-red-50 border-red-200';
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-lg p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="bg-blue-100 p-2 rounded-lg mr-3">
            <Settings className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">GSC Connection Diagnostics</h3>
            <p className="text-sm text-gray-600">Validate your Google Search Console integration</p>
          </div>
        </div>
        
        <div className="flex space-x-2">
          {diagnosticResult && !diagnosticResult.dataInGSC && diagnosticResult.tokenValid && diagnosticResult.siteUrlValid && (
            <button
              onClick={() => runDiagnostics(true)}
              disabled={isRunning}
              className="flex items-center space-x-2 px-3 py-2 text-sm bg-orange-100 hover:bg-orange-200 text-orange-800 rounded-lg transition-colors disabled:opacity-50"
            >
              <Clock className="h-4 w-4" />
              <span>Try 90 Days</span>
            </button>
          )}
          
          <button
            onClick={() => runDiagnostics(false)}
            disabled={isRunning}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isRunning ? 'animate-spin' : ''}`} />
            <span>{isRunning ? 'Running...' : 'Run Diagnostics'}</span>
          </button>
        </div>
      </div>

      {/* Running State */}
      {isRunning && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6"
        >
          <div className="flex items-center">
            <RefreshCw className="h-5 w-5 text-blue-600 animate-spin mr-3" />
            <div>
              <h4 className="font-medium text-blue-900">
                Running GSC Diagnostics{extendedDateTest ? ' (90-day range)' : ''}...
              </h4>
              <div className="text-sm text-blue-800 mt-1 space-y-1">
                <div>🔑 Validating OAuth access token...</div>
                <div>🌐 Checking site URL verification...</div>
                <div>📊 Testing data availability...</div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Results */}
      <AnimatePresence>
        {diagnosticResult && !isRunning && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Status Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className={`p-4 rounded-lg border ${getStatusColor(diagnosticResult.tokenValid)}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center">
                      {getStatusIcon(diagnosticResult.tokenValid)}
                      <span className="ml-2 font-medium">OAuth Token</span>
                    </div>
                    <p className="text-xs mt-1 opacity-75">
                      {diagnosticResult.details.tokenStatus.toUpperCase()}
                    </p>
                  </div>
                  <Shield className="h-6 w-6 opacity-50" />
                </div>
              </div>

              <div className={`p-4 rounded-lg border ${getStatusColor(diagnosticResult.siteUrlValid)}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center">
                      {getStatusIcon(diagnosticResult.siteUrlValid)}
                      <span className="ml-2 font-medium">Site Verified</span>
                    </div>
                    <p className="text-xs mt-1 opacity-75">
                      {diagnosticResult.details.siteUrlStatus.toUpperCase()}
                    </p>
                  </div>
                  <Search className="h-6 w-6 opacity-50" />
                </div>
              </div>

              <div className={`p-4 rounded-lg border ${getStatusColor(diagnosticResult.dataInGSC)}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center">
                      {getStatusIcon(diagnosticResult.dataInGSC)}
                      <span className="ml-2 font-medium">Data Available</span>
                    </div>
                    <p className="text-xs mt-1 opacity-75">
                      {diagnosticResult.details.dataStatus.toUpperCase()}
                    </p>
                  </div>
                  <Zap className="h-6 w-6 opacity-50" />
                </div>
              </div>
            </div>

            {/* Recommendation */}
            <div className={`p-4 rounded-lg border ${
              diagnosticResult.tokenValid && diagnosticResult.siteUrlValid && diagnosticResult.dataInGSC
                ? 'bg-green-50 border-green-200'
                : 'bg-yellow-50 border-yellow-200'
            }`}>
              <div className="flex items-start">
                <div className="flex-shrink-0 mr-3 mt-0.5">
                  {diagnosticResult.tokenValid && diagnosticResult.siteUrlValid && diagnosticResult.dataInGSC ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-yellow-600" />
                  )}
                </div>
                <div className="flex-1">
                  <h4 className={`font-medium mb-2 ${
                    diagnosticResult.tokenValid && diagnosticResult.siteUrlValid && diagnosticResult.dataInGSC
                      ? 'text-green-900'
                      : 'text-yellow-900'
                  }`}>
                    Diagnostic Result
                  </h4>
                  <div className={`text-sm whitespace-pre-line ${
                    diagnosticResult.tokenValid && diagnosticResult.siteUrlValid && diagnosticResult.dataInGSC
                      ? 'text-green-800'
                      : 'text-yellow-800'
                  }`}>
                    {diagnosticResult.recommendation}
                  </div>
                </div>
              </div>
            </div>

            {/* Suggested Actions */}
            {diagnosticResult.details.suggestedActions.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-3">🔧 Suggested Actions</h4>
                <div className="space-y-2">
                  {diagnosticResult.details.suggestedActions.map((action, index) => (
                    <div key={index} className="flex items-start text-sm text-blue-800">
                      <div className="bg-blue-200 text-blue-800 rounded-full w-5 h-5 flex items-center justify-center text-xs font-semibold mr-3 mt-0.5 flex-shrink-0">
                        {index + 1}
                      </div>
                      <span>{action}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Manual Verification Prompt */}
            {diagnosticResult.tokenValid && diagnosticResult.siteUrlValid && !diagnosticResult.dataInGSC && (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <h4 className="font-medium text-orange-900 mb-3">📋 Manual Verification Required</h4>
                <p className="text-sm text-orange-800 mb-3">
                  Please manually check if data exists in your Google Search Console:
                </p>
                <div className="space-y-2 text-sm text-orange-800">
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-orange-400 rounded-full mr-2"></div>
                    <span>Go to Google Search Console → Performance → Search Results</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-orange-400 rounded-full mr-2"></div>
                    <span>Check if you see data for "Queries" and "Countries"</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-orange-400 rounded-full mr-2"></div>
                    <span>If no data exists, your site may need more time to accumulate organic traffic</span>
                  </div>
                </div>
                <a
                  href="https://search.google.com/search-console"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center mt-3 px-3 py-2 text-sm bg-orange-100 hover:bg-orange-200 text-orange-800 rounded-lg transition-colors"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open Google Search Console
                </a>
              </div>
            )}

            {/* Technical Details */}
            <div className="border border-gray-200 rounded-lg">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <span className="font-medium text-gray-900">Technical Details</span>
                {showDetails ? (
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-gray-500" />
                )}
              </button>
              
              <AnimatePresence>
                {showDetails && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-gray-200 p-4 bg-gray-50"
                  >
                    <div className="space-y-3 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Site URL:</span>
                        <span className="ml-2 text-gray-600 font-mono">{siteUrl}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Token Status:</span>
                        <span className="ml-2 text-gray-600">{diagnosticResult.details.tokenStatus}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Site Status:</span>
                        <span className="ml-2 text-gray-600">{diagnosticResult.details.siteUrlStatus}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Data Status:</span>
                        <span className="ml-2 text-gray-600">{diagnosticResult.details.dataStatus}</span>
                      </div>
                      {diagnosticResult.details.errorMessage && (
                        <div>
                          <span className="font-medium text-gray-700">Error:</span>
                          <div className="ml-2 text-red-600 text-xs font-mono bg-red-50 p-2 rounded mt-1">
                            {diagnosticResult.details.errorMessage}
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Initial State */}
      {!diagnosticResult && !isRunning && (
        <div className="text-center py-8">
          <Settings className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 mb-2">Ready to Run Diagnostics</h4>
          <p className="text-gray-600 mb-4">
            Click "Run Diagnostics" to validate your Google Search Console connection and troubleshoot any issues.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
            <h5 className="font-medium text-blue-900 mb-2">This diagnostic will check:</h5>
            <div className="space-y-1 text-sm text-blue-800">
              <div className="flex items-center">
                <Shield className="h-4 w-4 mr-2" />
                <span>OAuth access token validity</span>
              </div>
              <div className="flex items-center">
                <Search className="h-4 w-4 mr-2" />
                <span>Site URL verification status</span>
              </div>
              <div className="flex items-center">
                <Zap className="h-4 w-4 mr-2" />
                <span>Organic search data availability</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}