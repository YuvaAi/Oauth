import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Shield, AlertCircle, CheckCircle, Loader, Settings, RefreshCw } from 'lucide-react';
import { googleSearchConsoleService, GSCAuthState } from '../../services/googleSearchConsoleService';
import { oauthVerificationService } from '../../services/oauthVerificationService';
import { useAuth } from '../../hooks/useAuth';

interface GSCAuthButtonProps {
  onAuthSuccess?: () => void;
  onAuthError?: (error: string) => void;
}

export function GSCAuthButton({ onAuthSuccess, onAuthError }: GSCAuthButtonProps) {
  const [authState, setAuthState] = useState<GSCAuthState>(googleSearchConsoleService.getAuthState());
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showValidationDetails, setShowValidationDetails] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    // Initialize persistent authentication on component mount
    const initializePersistentAuth = async () => {
      if (user && !authState.isAuthenticated) {
        console.log('🔄 Checking for existing GSC authentication...');
        await googleSearchConsoleService.initializePersistentAuth(user.uid);
        setAuthState(googleSearchConsoleService.getAuthState());
      }
    };

    initializePersistentAuth();

    // Check if we're returning from OAuth callback
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const error = urlParams.get('error');
    const state = urlParams.get('state');

    if (code && state === 'gsc_auth') {
      handleAuthCallback(code);
    } else if (error && state === 'gsc_auth') {
      handleAuthError(error);
    }
  }, [user, authState.isAuthenticated]);

  // Background token refresh
  useEffect(() => {
    if (user && authState.isAuthenticated) {
      const interval = setInterval(async () => {
        await googleSearchConsoleService.performBackgroundRefresh(user.uid);
        // Update auth state if token was refreshed
        const currentState = googleSearchConsoleService.getAuthState();
        if (currentState.accessToken !== authState.accessToken) {
          setAuthState(currentState);
        }
      }, 10 * 60 * 1000); // Check every 10 minutes

      return () => clearInterval(interval);
    }
  }, [user, authState.isAuthenticated, authState.accessToken]);

  const handleAuthCallback = async (code: string) => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const accessToken = await googleSearchConsoleService.exchangeCodeForToken(code, user?.uid);
      
      // Send success message to parent window
      if (window.opener) {
        window.opener.postMessage({
          type: 'GSC_AUTH_SUCCESS',
          accessToken
        }, window.location.origin);
        window.close();
      } else {
        // Direct callback handling
        setAuthState({
          isAuthenticated: true,
          isLoading: false,
          error: null,
          accessToken
        });
        onAuthSuccess?.();
      }
      
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Authentication failed';
      handleAuthError(errorMessage);
    }
  };

  const handleAuthError = (error: string) => {
    setAuthState(prev => ({ ...prev, isLoading: false, error }));
    onAuthError?.(error);
    
    if (window.opener) {
      window.opener.postMessage({
        type: 'GSC_AUTH_ERROR',
        error
      }, window.location.origin);
      window.close();
    }
  };

  const handleConnect = async () => {
    try {
      setValidationError(null);
      setIsValidating(true);
      
      await googleSearchConsoleService.initiateAuth();
      setAuthState(googleSearchConsoleService.getAuthState());
    } catch (error) {
      console.error('OAuth initiation failed:', error);
      
      const errorObj = error as any;
      let errorMessage = errorObj.message || 'Authentication failed';
      
      // Handle OAuth configuration errors with detailed information
      if (errorObj.type && errorObj.recommendation) {
        setValidationError(oauthVerificationService.getDetailedErrorInfo({
          isValid: false,
          error: errorObj.message,
          errorType: errorObj.type,
          recommendation: errorObj.recommendation,
          details: errorObj.details
        }));
        setShowValidationDetails(true);
      }
      
      setAuthState(prev => ({ ...prev, error: errorMessage, isLoading: false }));
      onAuthError?.(errorMessage);
    } finally {
      setIsValidating(false);
    }
  };

  const handleRevalidate = async () => {
    setIsValidating(true);
    setValidationError(null);
    
    try {
      const result = await googleSearchConsoleService.revalidateConfiguration();
      if (!result.isValid) {
        setValidationError(oauthVerificationService.getDetailedErrorInfo(result));
        setShowValidationDetails(true);
      } else {
        setValidationError(null);
        setShowValidationDetails(false);
      }
    } catch (error) {
      setValidationError(`Validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsValidating(false);
    }
  };

  const handleDisconnect = () => {
    if (user) {
      googleSearchConsoleService.signOut(user.uid);
    } else {
      googleSearchConsoleService.signOut();
    }
    setAuthState(googleSearchConsoleService.getAuthState());
    setValidationError(null);
    setShowValidationDetails(false);
  };

  if (!googleSearchConsoleService.isConfigured()) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center">
          <AlertCircle className="h-5 w-5 text-yellow-600 mr-3" />
          <div>
            <h4 className="font-medium text-yellow-900">Google Search Console Not Configured</h4>
            <p className="text-sm text-yellow-800 mt-1">
              For real organic traffic data, please connect Google Search Console.
              <br />
              <span className="font-medium">Currently showing estimated data.</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (authState.isAuthenticated) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-green-50 border border-green-200 rounded-lg p-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-green-600 mr-3" />
            <div>
              <h4 className="font-medium text-green-900">Google Search Console Connected</h4>
              <p className="text-sm text-green-800">
                Persistent connection • Auto-refreshing tokens
              </p>
            </div>
          </div>
          <button
            onClick={handleDisconnect}
            className="text-sm text-green-700 hover:text-green-900 font-medium"
          >
            Disconnect
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      {authState.error && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 rounded-lg p-4"
        >
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-600 mr-3" />
            <div>
              <h4 className="font-medium text-red-900">Authentication Error</h4>
              <p className="text-sm text-red-800">{authState.error}</p>
            </div>
          </div>
        </motion.div>
      )}

      {validationError && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-yellow-50 border border-yellow-200 rounded-lg p-4"
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start">
              <Settings className="h-5 w-5 text-yellow-600 mr-3 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-medium text-yellow-900 mb-2">OAuth Configuration Issue</h4>
                <button
                  onClick={() => setShowValidationDetails(!showValidationDetails)}
                  className="text-sm text-yellow-800 underline hover:text-yellow-900"
                >
                  {showValidationDetails ? 'Hide Details' : 'Show Details'}
                </button>
                {showValidationDetails && (
                  <div className="mt-3 p-3 bg-yellow-100 rounded-md">
                    <pre className="text-xs text-yellow-900 whitespace-pre-wrap font-mono">
                      {validationError}
                    </pre>
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={handleRevalidate}
              disabled={isValidating}
              className="ml-2 p-1 text-yellow-600 hover:text-yellow-800 disabled:opacity-50"
              title="Revalidate Configuration"
            >
              <RefreshCw className={`h-4 w-4 ${isValidating ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </motion.div>
      )}

      <motion.button
        onClick={handleConnect}
        disabled={authState.isLoading || isValidating}
        whileHover={{ scale: authState.isLoading ? 1 : 1.02 }}
        whileTap={{ scale: authState.isLoading ? 1 : 0.98 }}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3"
      >
        {authState.isLoading || isValidating ? (
          <>
            <Loader className="h-5 w-5 animate-spin" />
            <span>{isValidating ? 'Validating Configuration...' : 'Connecting...'}</span>
          </>
        ) : (
          <>
            <Search className="h-5 w-5" />
            <span>Connect Google Search Console</span>
          </>
        )}
      </motion.button>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <Shield className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
          <div>
            <h4 className="font-medium text-blue-900">Why Connect Google Search Console?</h4>
            <ul className="text-sm text-blue-800 mt-2 space-y-1">
              <li>• Get real organic search traffic data</li>
              <li>• See actual clicks and impressions by country</li>
              <li>• View top-performing keywords</li>
              <li>• Track search performance over time</li>
              <li>• 100% free and secure OAuth connection</li>
            </ul>
            <div className="mt-3 p-2 bg-blue-100 rounded-md">
              <p className="text-xs text-blue-800">
                <strong>Expected Redirect URI:</strong><br />
                <code className="bg-blue-200 px-1 rounded">https://ai-powered-seo-optim-ef7r.bolt.host/oauth/callback</code>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}