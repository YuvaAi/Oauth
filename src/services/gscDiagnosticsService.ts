export interface GSCDiagnosticResult {
  tokenValid: boolean;
  siteUrlValid: boolean;
  dataInGSC: boolean;
  recommendation: string;
  details: {
    tokenStatus: 'valid' | 'invalid' | 'expired' | 'missing';
    siteUrlStatus: 'valid' | 'invalid' | 'not_verified';
    dataStatus: 'found' | 'not_found' | 'unknown';
    errorMessage?: string;
    suggestedActions: string[];
  };
}

export interface GSCValidationOptions {
  siteUrl: string;
  accessToken: string;
  dateRange?: {
    startDate: string;
    endDate: string;
  };
}

class GSCDiagnosticsService {
  private readonly GSC_API_BASE = 'https://www.googleapis.com/webmasters/v3';

  /**
   * Run comprehensive GSC diagnostics
   */
  async runDiagnostics(options: GSCValidationOptions): Promise<GSCDiagnosticResult> {
    console.log('🔍 Starting GSC diagnostics...');
    
    const result: GSCDiagnosticResult = {
      tokenValid: false,
      siteUrlValid: false,
      dataInGSC: false,
      recommendation: '',
      details: {
        tokenStatus: 'missing',
        siteUrlStatus: 'invalid',
        dataStatus: 'unknown',
        suggestedActions: []
      }
    };

    try {
      // Step 1: Validate access token
      console.log('📋 Step 1: Validating access token...');
      const tokenValidation = await this.validateAccessToken(options.accessToken);
      result.tokenValid = tokenValidation.valid;
      result.details.tokenStatus = tokenValidation.status;
      
      if (!result.tokenValid) {
        result.recommendation = this.getTokenInvalidRecommendation(tokenValidation.status);
        result.details.suggestedActions = this.getTokenFixActions(tokenValidation.status);
        result.details.errorMessage = tokenValidation.error;
        
        // Add note about persistent authentication
        if (tokenValidation.status === 'expired') {
          result.recommendation += '\n\n💡 Note: With persistent authentication enabled, tokens should auto-refresh. If you see this error, there may be an issue with the refresh token.';
        }
        
        return result;
      }

      // Step 2: Validate site URL and verification
      console.log('🌐 Step 2: Validating site URL and verification...');
      const siteValidation = await this.validateSiteUrl(options.siteUrl, options.accessToken);
      result.siteUrlValid = siteValidation.valid;
      result.details.siteUrlStatus = siteValidation.status;

      if (!result.siteUrlValid) {
        result.recommendation = this.getSiteUrlInvalidRecommendation(siteValidation.status);
        result.details.suggestedActions = this.getSiteUrlFixActions(siteValidation.status, options.siteUrl);
        result.details.errorMessage = siteValidation.error;
        return result;
      }

      // Step 3: Check for data presence
      console.log('📊 Step 3: Checking for data presence...');
      const dataValidation = await this.validateDataPresence(options);
      result.dataInGSC = dataValidation.hasData;
      result.details.dataStatus = dataValidation.status;

      // Generate final recommendation
      if (result.tokenValid && result.siteUrlValid && result.dataInGSC) {
        result.recommendation = "✅ All systems operational! GSC connection is working perfectly.";
        result.details.suggestedActions = ["Proceed to fetch organic traffic data"];
      } else if (result.tokenValid && result.siteUrlValid && !result.dataInGSC) {
        result.recommendation = this.getNoDataRecommendation();
        result.details.suggestedActions = this.getNoDataFixActions();
      }

      return result;

    } catch (error) {
      console.error('❌ GSC diagnostics failed:', error);
      result.recommendation = "Diagnostic check failed due to network or API error.";
      result.details.errorMessage = error instanceof Error ? error.message : 'Unknown error';
      result.details.suggestedActions = [
        "Check your internet connection",
        "Try again in a few minutes",
        "Contact support if the issue persists"
      ];
      return result;
    }
  }

  /**
   * Validate OAuth access token
   */
  private async validateAccessToken(accessToken: string): Promise<{
    valid: boolean;
    status: 'valid' | 'invalid' | 'expired' | 'missing';
    error?: string;
  }> {
    if (!accessToken) {
      return { valid: false, status: 'missing', error: 'No access token provided' };
    }

    try {
      // Test token by fetching user's verified sites
      const response = await fetch(`${this.GSC_API_BASE}/sites`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.status === 401) {
        return { valid: false, status: 'expired', error: 'Access token has expired' };
      }

      if (response.status === 403) {
        return { valid: false, status: 'invalid', error: 'Access token lacks required permissions' };
      }

      if (!response.ok) {
        return { 
          valid: false, 
          status: 'invalid', 
          error: `API returned ${response.status}: ${response.statusText}` 
        };
      }

      const data = await response.json();
      console.log('✅ Token validation successful, found sites:', data.siteEntry?.length || 0);
      
      return { valid: true, status: 'valid' };

    } catch (error) {
      return { 
        valid: false, 
        status: 'invalid', 
        error: error instanceof Error ? error.message : 'Token validation failed' 
      };
    }
  }

  /**
   * Validate site URL and verification status
   */
  private async validateSiteUrl(siteUrl: string, accessToken: string): Promise<{
    valid: boolean;
    status: 'valid' | 'invalid' | 'not_verified';
    error?: string;
  }> {
    try {
      // Get list of verified sites
      const response = await fetch(`${this.GSC_API_BASE}/sites`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        return { 
          valid: false, 
          status: 'invalid', 
          error: `Failed to fetch verified sites: ${response.statusText}` 
        };
      }

      const data = await response.json();
      const verifiedSites = data.siteEntry || [];
      
      console.log('🔍 Verified sites found:', verifiedSites.map((site: any) => site.siteUrl));
      console.log('🎯 Looking for site:', siteUrl);

      // Check if the exact site URL is verified
      const exactMatch = verifiedSites.find((site: any) => site.siteUrl === siteUrl);
      if (exactMatch) {
        console.log('✅ Exact site URL match found');
        return { valid: true, status: 'valid' };
      }

      // Check for common variations
      const variations = this.generateSiteUrlVariations(siteUrl);
      console.log('🔄 Checking variations:', variations);

      for (const variation of variations) {
        const match = verifiedSites.find((site: any) => site.siteUrl === variation);
        if (match) {
          console.log(`✅ Site URL variation match found: ${variation}`);
          return { valid: true, status: 'valid' };
        }
      }

      return { 
        valid: false, 
        status: 'not_verified', 
        error: `Site URL not found in verified properties. Available: ${verifiedSites.map((s: any) => s.siteUrl).join(', ')}` 
      };

    } catch (error) {
      return { 
        valid: false, 
        status: 'invalid', 
        error: error instanceof Error ? error.message : 'Site validation failed' 
      };
    }
  }

  /**
   * Validate data presence in GSC
   */
  private async validateDataPresence(options: GSCValidationOptions): Promise<{
    hasData: boolean;
    status: 'found' | 'not_found' | 'unknown';
    error?: string;
  }> {
    try {
      // Default to last 30 days if no date range provided
      const endDate = options.dateRange?.endDate || new Date().toISOString().split('T')[0];
      const startDate = options.dateRange?.startDate || 
        new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      console.log(`📅 Checking data from ${startDate} to ${endDate}`);

      const requestBody = {
        startDate,
        endDate,
        dimensions: ['query', 'country'],
        rowLimit: 10
      };

      const response = await fetch(
        `${this.GSC_API_BASE}/sites/${encodeURIComponent(options.siteUrl)}/searchAnalytics/query`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${options.accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestBody)
        }
      );

      if (!response.ok) {
        return { 
          hasData: false, 
          status: 'unknown', 
          error: `Data check failed: ${response.status} ${response.statusText}` 
        };
      }

      const data = await response.json();
      const hasRows = data.rows && data.rows.length > 0;
      
      console.log(`📊 Data check result: ${hasRows ? 'Data found' : 'No data'} (${data.rows?.length || 0} rows)`);

      return {
        hasData: hasRows,
        status: hasRows ? 'found' : 'not_found'
      };

    } catch (error) {
      return { 
        hasData: false, 
        status: 'unknown', 
        error: error instanceof Error ? error.message : 'Data validation failed' 
      };
    }
  }

  /**
   * Generate common site URL variations
   */
  private generateSiteUrlVariations(siteUrl: string): string[] {
    const variations: string[] = [];
    
    // Remove trailing slash
    if (siteUrl.endsWith('/')) {
      variations.push(siteUrl.slice(0, -1));
    } else {
      // Add trailing slash
      variations.push(siteUrl + '/');
    }

    // Try with/without www
    if (siteUrl.includes('://www.')) {
      variations.push(siteUrl.replace('://www.', '://'));
    } else {
      variations.push(siteUrl.replace('://', '://www.'));
    }

    // Try http vs https
    if (siteUrl.startsWith('https://')) {
      variations.push(siteUrl.replace('https://', 'http://'));
    } else if (siteUrl.startsWith('http://')) {
      variations.push(siteUrl.replace('http://', 'https://'));
    }

    return [...new Set(variations)]; // Remove duplicates
  }

  /**
   * Get recommendation for invalid token
   */
  private getTokenInvalidRecommendation(status: string): string {
    switch (status) {
      case 'missing':
        return "❌ No access token found. Please connect to Google Search Console first.";
      case 'expired':
        return "⏰ Your access token has expired. Please re-authorize your Google Search Console connection.";
      case 'invalid':
        return "🔑 Your access token is invalid or lacks required permissions. Please re-authorize your connection.";
      default:
        return "❌ Token validation failed. Please try reconnecting to Google Search Console.";
    }
  }

  /**
   * Get recommendation for invalid site URL
   */
  private getSiteUrlInvalidRecommendation(status: string): string {
    switch (status) {
      case 'not_verified':
        return "🌐 Your website is not verified in Google Search Console. Please verify your property first.";
      case 'invalid':
        return "❌ Unable to validate your site URL. Please check your Google Search Console setup.";
      default:
        return "❌ Site URL validation failed. Please verify your property in Google Search Console.";
    }
  }

  /**
   * Get recommendation when no data is found
   */
  private getNoDataRecommendation(): string {
    return `📊 No organic search data found in Google Search Console. This could be because:

• Your site is new and hasn't been indexed yet
• Your site has no organic search traffic yet  
• The date range is too narrow
• Your site property verification is incorrect

Try expanding the date range to the last 90 days for better data coverage.`;
  }

  /**
   * Get fix actions for token issues
   */
  private getTokenFixActions(status: string): string[] {
    const baseActions = [
      "Click 'Connect Google Search Console' button",
      "Complete the OAuth authorization flow",
      "Grant all requested permissions"
    ];

    switch (status) {
      case 'missing':
        return [
          "You need to connect to Google Search Console first",
          ...baseActions
        ];
      case 'expired':
        return [
          "Your authorization has expired",
          "Click 'Disconnect' then reconnect",
          ...baseActions
        ];
      case 'invalid':
        return [
          "Your token is invalid or has insufficient permissions",
          ...baseActions,
          "Ensure you grant 'View Search Console data' permission"
        ];
      default:
        return baseActions;
    }
  }

  /**
   * Get fix actions for site URL issues
   */
  private getSiteUrlFixActions(status: string, siteUrl: string): string[] {
    const baseActions = [
      `Go to Google Search Console (https://search.google.com/search-console)`,
      `Add property: ${siteUrl}`,
      "Complete the verification process",
      "Wait 24-48 hours for data to appear"
    ];

    switch (status) {
      case 'not_verified':
        return [
          "Your site is not verified in Google Search Console",
          ...baseActions
        ];
      case 'invalid':
        return [
          "Unable to validate your site URL",
          "Check that your site is properly verified",
          ...baseActions
        ];
      default:
        return baseActions;
    }
  }

  /**
   * Get fix actions when no data is found
   */
  private getNoDataFixActions(): string[] {
    return [
      "Manually check Google Search Console → Performance → Search Results",
      "Verify that you see data for Queries and Countries",
      "If no data exists, wait for your site to get organic traffic",
      "Try expanding date range to last 90 days",
      "Ensure your site is properly indexed by Google",
      "Submit your sitemap to Google Search Console"
    ];
  }

  /**
   * Test GSC connection with extended date range
   */
  async testWithExtendedDateRange(options: GSCValidationOptions): Promise<GSCDiagnosticResult> {
    const extendedOptions = {
      ...options,
      dateRange: {
        startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0]
      }
    };

    console.log('🔄 Retrying with extended 90-day date range...');
    return this.runDiagnostics(extendedOptions);
  }
}

export const gscDiagnosticsService = new GSCDiagnosticsService();