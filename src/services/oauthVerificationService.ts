export interface OAuthVerificationResult {
  isValid: boolean;
  error?: string;
  errorType?: 'redirect_uri_mismatch' | 'invalid_client' | 'access_denied' | 'configuration_error' | 'network_error';
  recommendation?: string;
  details?: {
    clientId: string;
    redirectUri: string;
    scope: string;
    expectedRedirectUri: string;
  };
}

export interface OAuthConfigValidation {
  hasClientId: boolean;
  hasRedirectUri: boolean;
  redirectUriFormat: boolean;
  environmentMatch: boolean;
  details: {
    clientId?: string;
    redirectUri?: string;
    currentOrigin: string;
    expectedRedirectUri: string;
  };
}

class OAuthVerificationService {
  private readonly expectedRedirectUri = `${import.meta.env.VITE_APP_URL || window.location.origin}/oauth/callback`;
  private readonly scope = 'https://www.googleapis.com/auth/webmasters.readonly';

  /**
   * Validate OAuth configuration before initiating flow
   */
  async validateOAuthConfiguration(): Promise<OAuthVerificationResult> {
    try {
      // Step 1: Validate environment configuration
      const configValidation = this.validateEnvironmentConfig();
      
      if (!configValidation.hasClientId || !configValidation.hasRedirectUri) {
        return {
          isValid: false,
          errorType: 'configuration_error',
          error: 'Missing required OAuth configuration',
          recommendation: this.getConfigurationErrorRecommendation(configValidation),
          details: {
            clientId: configValidation.details.clientId || 'NOT_SET',
            redirectUri: configValidation.details.redirectUri || 'NOT_SET',
            scope: this.scope,
            expectedRedirectUri: this.expectedRedirectUri
          }
        };
      }

      // Step 2: Validate redirect URI format and environment match
      if (!configValidation.redirectUriFormat || !configValidation.environmentMatch) {
        return {
          isValid: false,
          errorType: 'redirect_uri_mismatch',
          error: 'Redirect URI configuration mismatch',
          recommendation: this.getRedirectUriMismatchRecommendation(configValidation),
          details: {
            clientId: configValidation.details.clientId!,
            redirectUri: configValidation.details.redirectUri!,
            scope: this.scope,
            expectedRedirectUri: this.expectedRedirectUri
          }
        };
      }

      // Step 3: Test OAuth endpoint with current configuration
      const endpointTest = await this.testOAuthEndpoint(
        configValidation.details.clientId!,
        configValidation.details.redirectUri!
      );

      if (!endpointTest.isValid) {
        return endpointTest;
      }

      // All validations passed
      return {
        isValid: true,
        details: {
          clientId: configValidation.details.clientId!,
          redirectUri: configValidation.details.redirectUri!,
          scope: this.scope,
          expectedRedirectUri: this.expectedRedirectUri
        }
      };

    } catch (error) {
      console.error('OAuth validation error:', error);
      return {
        isValid: false,
        errorType: 'network_error',
        error: `Validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        recommendation: 'Please check your internet connection and try again. If the problem persists, verify your OAuth configuration in Google Cloud Console.',
        details: {
          clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || 'NOT_SET',
          redirectUri: import.meta.env.VITE_GOOGLE_REDIRECT_URI || 'NOT_SET',
          scope: this.scope,
          expectedRedirectUri: this.expectedRedirectUri
        }
      };
    }
  }

  /**
   * Validate environment configuration
   */
  private validateEnvironmentConfig(): OAuthConfigValidation {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    const redirectUri = import.meta.env.VITE_GOOGLE_REDIRECT_URI;
    const currentOrigin = window.location.origin;

    const hasClientId = !!(clientId && clientId !== 'your_google_client_id');
    const hasRedirectUri = !!(redirectUri && redirectUri !== 'your_redirect_uri');
    
    // Check if redirect URI has correct format
    const redirectUriFormat = redirectUri ? this.isValidRedirectUri(redirectUri) : false;
    
    // Check if redirect URI matches expected environment
    const environmentMatch = redirectUri === this.expectedRedirectUri;

    return {
      hasClientId,
      hasRedirectUri,
      redirectUriFormat,
      environmentMatch,
      details: {
        clientId,
        redirectUri,
        currentOrigin,
        expectedRedirectUri: this.expectedRedirectUri
      }
    };
  }

  /**
   * Test OAuth endpoint with current configuration
   */
  private async testOAuthEndpoint(clientId: string, redirectUri: string): Promise<OAuthVerificationResult> {
    try {
      // Create a test OAuth URL
      const testParams = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        scope: this.scope,
        response_type: 'code',
        access_type: 'offline',
        prompt: 'consent',
        state: 'oauth_test'
      });

      const testUrl = `https://accounts.google.com/o/oauth2/v2/auth?${testParams.toString()}`;

      // Test the OAuth endpoint by making a HEAD request
      // Note: We can't actually test the full flow without user interaction,
      // but we can validate the URL structure and basic connectivity
      const response = await fetch(testUrl, {
        method: 'HEAD',
        mode: 'no-cors' // This will prevent CORS issues but limits response inspection
      });

      // Since we're using no-cors mode, we can't inspect the response directly
      // But if the fetch doesn't throw, the endpoint is reachable
      
      return {
        isValid: true,
        details: {
          clientId,
          redirectUri,
          scope: this.scope,
          expectedRedirectUri: this.expectedRedirectUri
        }
      };

    } catch (error) {
      // Parse common OAuth errors from the error message
      const errorMessage = error instanceof Error ? error.message.toLowerCase() : '';
      
      if (errorMessage.includes('redirect_uri_mismatch')) {
        return {
          isValid: false,
          errorType: 'redirect_uri_mismatch',
          error: 'The redirect URI in the request does not match the ones authorized for the OAuth client',
          recommendation: this.getRedirectUriMismatchRecommendation({
            hasClientId: true,
            hasRedirectUri: true,
            redirectUriFormat: true,
            environmentMatch: false,
            details: {
              clientId,
              redirectUri,
              currentOrigin: window.location.origin,
              expectedRedirectUri: this.expectedRedirectUri
            }
          }),
          details: {
            clientId,
            redirectUri,
            scope: this.scope,
            expectedRedirectUri: this.expectedRedirectUri
          }
        };
      }

      if (errorMessage.includes('invalid_client')) {
        return {
          isValid: false,
          errorType: 'invalid_client',
          error: 'The OAuth client ID is invalid or not found',
          recommendation: 'Please verify that your Google Client ID is correct and that the OAuth client exists in your Google Cloud Console project.',
          details: {
            clientId,
            redirectUri,
            scope: this.scope,
            expectedRedirectUri: this.expectedRedirectUri
          }
        };
      }

      if (errorMessage.includes('access_denied')) {
        return {
          isValid: false,
          errorType: 'access_denied',
          error: 'Access denied to the OAuth client',
          recommendation: 'Please ensure that the Google Search Console API is enabled in your Google Cloud Console project and that your OAuth client has the necessary permissions.',
          details: {
            clientId,
            redirectUri,
            scope: this.scope,
            expectedRedirectUri: this.expectedRedirectUri
          }
        };
      }

      // Generic network or configuration error
      return {
        isValid: false,
        errorType: 'network_error',
        error: `OAuth endpoint test failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        recommendation: 'Please check your internet connection and OAuth configuration. Ensure that your Google Cloud Console project is properly configured.',
        details: {
          clientId,
          redirectUri,
          scope: this.scope,
          expectedRedirectUri: this.expectedRedirectUri
        }
      };
    }
  }

  /**
   * Validate redirect URI format
   */
  private isValidRedirectUri(uri: string): boolean {
    try {
      const url = new URL(uri);
      return url.protocol === 'https:' && url.hostname.length > 0;
    } catch {
      return false;
    }
  }

  /**
   * Get configuration error recommendation
   */
  private getConfigurationErrorRecommendation(config: OAuthConfigValidation): string {
    const issues: string[] = [];
    
    if (!config.hasClientId) {
      issues.push('• VITE_GOOGLE_CLIENT_ID is missing or not set');
    }
    
    if (!config.hasRedirectUri) {
      issues.push('• VITE_GOOGLE_REDIRECT_URI is missing or not set');
    }

    return `Missing OAuth configuration in environment variables:\n\n${issues.join('\n')}\n\nPlease add the following to your .env file:\n\nVITE_GOOGLE_CLIENT_ID=your_google_client_id\nVITE_GOOGLE_REDIRECT_URI=${this.expectedRedirectUri}\nVITE_GOOGLE_CLIENT_SECRET=your_google_client_secret\n\nThen restart your development server.`;
  }

  /**
   * Get redirect URI mismatch recommendation
   */
  private getRedirectUriMismatchRecommendation(config: OAuthConfigValidation): string {
    return `Redirect URI configuration mismatch detected.\n\n🔧 Current Configuration:\n• Configured URI: ${config.details.redirectUri}\n• Expected URI: ${this.expectedRedirectUri}\n• Current Origin: ${config.details.currentOrigin}\n\n✅ To Fix This Issue:\n\n1. Update your .env file:\n   VITE_GOOGLE_REDIRECT_URI=${this.expectedRedirectUri}\n\n2. In Google Cloud Console (https://console.cloud.google.com/apis/credentials):\n   • Find your OAuth 2.0 Client ID\n   • Add this exact URI to Authorized Redirect URIs:\n     ${this.expectedRedirectUri}\n   • Save the changes\n\n3. Restart your application\n\n⚠️ Important: The redirect URI must match EXACTLY (including trailing slashes and paths).`;
  }

  /**
   * Get detailed error information for debugging
   */
  getDetailedErrorInfo(result: OAuthVerificationResult): string {
    if (result.isValid) {
      return 'OAuth configuration is valid ✅';
    }

    const details = result.details;
    if (!details) {
      return `OAuth Error: ${result.error}`;
    }

    return `
🚨 OAuth Configuration Error

Error Type: ${result.errorType}
Error Message: ${result.error}

📋 Current Configuration:
• Client ID: ${details.clientId}
• Redirect URI: ${details.redirectUri}
• Scope: ${details.scope}
• Expected Redirect URI: ${details.expectedRedirectUri}

💡 Recommendation:
${result.recommendation}

🔗 Helpful Links:
• Google Cloud Console: https://console.cloud.google.com/apis/credentials
• OAuth 2.0 Setup Guide: https://developers.google.com/identity/protocols/oauth2
• Search Console API: https://developers.google.com/webmaster-tools/search-console-api-original/v3/quickstart
    `.trim();
  }
}

export const oauthVerificationService = new OAuthVerificationService();