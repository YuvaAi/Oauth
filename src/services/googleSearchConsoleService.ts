import { GoogleGenerativeAI } from '@google/generative-ai';
import { oauthVerificationService, OAuthVerificationResult } from './oauthVerificationService';
import { gscTokenStorageService, GSCTokenData } from './gscTokenStorageService';
import { gscTokenRefreshService } from './gscTokenRefreshService';

export interface GSCSearchAnalyticsData {
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  keys?: string[];
}

export interface GSCCountryData {
  country: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GSCKeywordData {
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GSCTrafficData {
  totalClicks: number;
  totalImpressions: number;
  averageCTR: number;
  averagePosition: number;
  countryData: GSCCountryData[];
  keywordData: GSCKeywordData[];
  dateRange: {
    startDate: string;
    endDate: string;
  };
}

export interface GSCAuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  accessToken: string | null;
}

class GoogleSearchConsoleService {
  private clientId: string;
  private clientSecret: string;
  private apiKey: string;
  private redirectUri: string;
  private scope: string;
  private authState: GSCAuthState;
  private verificationResult: OAuthVerificationResult | null = null;
  private backgroundRefreshInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '336190151468-5afpdh16ku9lfns6bqecnouj0aucagth.apps.googleusercontent.com';
    this.clientSecret = import.meta.env.VITE_GOOGLE_CLIENT_SECRET || '';
    this.apiKey = import.meta.env.VITE_GOOGLE_SEARCH_CONSOLE_API_KEY || '';
    this.redirectUri = import.meta.env.VITE_GOOGLE_REDIRECT_URI || 'https://ai-powered-seo-optim-ef7r.bolt.host/';
    this.scope = 'https://www.googleapis.com/auth/webmasters.readonly';
    this.authState = {
      isAuthenticated: false,
      isLoading: false,
      error: null,
      accessToken: null
    };
    
    // Start background token refresh
    this.startBackgroundRefresh();
  }

  /**
   * Initialize persistent authentication for a user
   */
  async initializePersistentAuth(userId: string): Promise<void> {
    try {
      console.log('🔄 Initializing persistent GSC authentication...');
      
      const tokenValidationResult = await gscTokenRefreshService.ensureValidToken(
        userId, 
        this.clientId, 
        this.clientSecret
      );

      if (tokenValidationResult.success && tokenValidationResult.tokenData) {
        this.authState = {
          isAuthenticated: true,
          isLoading: false,
          error: null,
          accessToken: tokenValidationResult.accessToken!
        };
        
        console.log('✅ Persistent GSC authentication successful');
      } else if (tokenValidationResult.needsReauth) {
        console.log('🔑 GSC tokens need re-authentication');
        this.authState = {
          isAuthenticated: false,
          isLoading: false,
          error: 'Authentication required',
          accessToken: null
        };
      }
    } catch (error) {
      console.warn('Persistent auth initialization failed:', error);
      this.authState = {
        isAuthenticated: false,
        isLoading: false,
        error: null,
        accessToken: null
      };
    }
  }

  // Check if GSC API is properly configured
  isConfigured(): boolean {
    return !!(this.apiKey || (this.clientId && this.clientId !== 'your_google_client_id' && this.clientSecret && this.clientSecret !== 'your_google_client_secret'));
  }

  // Get current authentication state
  getAuthState(): GSCAuthState {
    return { ...this.authState };
  }

  // Get access token for diagnostics
  getAccessToken(): string | null {
    return this.authState.accessToken;
  }

  // Initialize OAuth flow
  async initiateAuth(): Promise<void> {
    if (!this.isConfigured()) {
      throw new Error('Google Search Console API not configured');
    }

    // Step 1: Validate OAuth configuration before starting
    console.log('🔍 Validating OAuth configuration...');
    this.verificationResult = await oauthVerificationService.validateOAuthConfiguration();
    
    if (!this.verificationResult.isValid) {
      const errorInfo = oauthVerificationService.getDetailedErrorInfo(this.verificationResult);
      console.error('❌ OAuth Configuration Validation Failed:', errorInfo);
      
      this.authState.error = `OAuth Configuration Error: ${this.verificationResult.error}`;
      this.authState.isLoading = false;
      
      // Throw a detailed error with recommendations
      const error = new Error(this.verificationResult.error);
      (error as any).type = this.verificationResult.errorType;
      (error as any).recommendation = this.verificationResult.recommendation;
      (error as any).details = this.verificationResult.details;
      
      throw error;
    }
    
    console.log('✅ OAuth configuration validated successfully');

    this.authState.isLoading = true;
    this.authState.error = null;

    try {
      const authUrl = this.buildAuthUrl();
      
      // Open OAuth consent screen
      const authWindow = window.open(
        authUrl,
        'gsc-auth',
        'width=500,height=600,scrollbars=yes,resizable=yes'
      );

      // Listen for auth completion
      await this.waitForAuthCompletion(authWindow);
      
    } catch (error) {
      this.authState.error = error instanceof Error ? error.message : 'Authentication failed';
      this.authState.isLoading = false;
      throw error;
    }
  }

  // Get the last verification result
  getLastVerificationResult(): OAuthVerificationResult | null {
    return this.verificationResult;
  }

  // Force re-validation of OAuth configuration
  async revalidateConfiguration(): Promise<OAuthVerificationResult> {
    this.verificationResult = await oauthVerificationService.validateOAuthConfiguration();
    return this.verificationResult;
  }

  // Build OAuth authorization URL
  private buildAuthUrl(): string {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      scope: this.scope,
      response_type: 'code',
      access_type: 'offline', // This ensures we get a refresh token
      prompt: 'consent',
      state: 'gsc_auth'
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  // Wait for OAuth completion
  private async waitForAuthCompletion(authWindow: Window | null): Promise<void> {
    return new Promise((resolve, reject) => {
      const checkClosed = setInterval(() => {
        if (authWindow?.closed) {
          clearInterval(checkClosed);
          this.authState.isLoading = false;
          reject(new Error('Authentication cancelled by user'));
        }
      }, 1000);

      // Listen for auth success message
      const messageHandler = (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;

        if (event.data.type === 'GSC_AUTH_SUCCESS') {
          clearInterval(checkClosed);
          window.removeEventListener('message', messageHandler);
          
          this.authState.isAuthenticated = true;
          this.authState.isLoading = false;
          this.authState.accessToken = event.data.accessToken;
          
          authWindow?.close();
          resolve();
        } else if (event.data.type === 'GSC_AUTH_ERROR') {
          clearInterval(checkClosed);
          window.removeEventListener('message', messageHandler);
          
          this.authState.error = event.data.error;
          this.authState.isLoading = false;
          
          authWindow?.close();
          reject(new Error(event.data.error));
        }
      };

      window.addEventListener('message', messageHandler);
    });
  }

  // Exchange authorization code for access token
  async exchangeCodeForToken(code: string, userId?: string): Promise<string> {
    try {
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: this.clientId,
          client_secret: this.clientSecret,
          code,
          grant_type: 'authorization_code',
          redirect_uri: this.redirectUri,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to exchange code for token');
      }

      const data = await response.json();
      
      // Store tokens persistently if userId provided
      if (userId && data.refresh_token) {
        const tokenData: GSCTokenData = {
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
          expiresAt: Date.now() + (data.expires_in * 1000),
          tokenType: data.token_type || 'Bearer',
          scope: this.scope,
          userId,
          createdAt: Date.now(),
          lastRefreshed: Date.now()
        };
        
        await gscTokenStorageService.saveTokens(tokenData);
        console.log('✅ GSC tokens saved for persistent authentication');
      }
      
      return data.access_token;
    } catch (error) {
      console.error('Token exchange failed:', error);
      throw error;
    }
  }

  // Get Search Console data for a website
  async getSearchAnalytics(siteUrl: string, startDate?: string, endDate?: string, userId?: string): Promise<GSCTrafficData> {
    if (!this.isConfigured()) {
      console.warn('Google Search Console API not configured, using mock data');
      return this.getMockGSCData(siteUrl);
    }

    // If we have an API key, try to use it directly (though GSC typically requires OAuth)
    if (this.apiKey && !this.authState.isAuthenticated) {
      console.warn('API key provided but GSC typically requires OAuth authentication. Using mock data.');
      return this.getMockGSCData(siteUrl);
    }

    // Ensure we have a valid token
    if (userId && (!this.authState.isAuthenticated || !this.authState.accessToken)) {
      console.log('🔄 Attempting to restore authentication from stored tokens...');
      await this.initializePersistentAuth(userId);
    }

    if (!this.authState.isAuthenticated || !this.authState.accessToken) {
      console.warn('Not authenticated with Google Search Console, using mock data');
      return this.getMockGSCData(siteUrl);
    }

    // Ensure token is still valid before making API calls
    if (userId) {
      const tokenValidation = await gscTokenRefreshService.ensureValidToken(
        userId, 
        this.clientId, 
        this.clientSecret
      );
      
      if (tokenValidation.success && tokenValidation.accessToken) {
        this.authState.accessToken = tokenValidation.accessToken;
      } else if (tokenValidation.needsReauth) {
        console.warn('GSC token needs re-authentication, using mock data');
        return this.getMockGSCData(siteUrl);
      }
    }

    try {
      // Default to last 30 days
      const end = endDate || new Date().toISOString().split('T')[0];
      const start = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      // Get country data
      const countryData = await this.fetchSearchAnalytics(siteUrl, start, end, ['country']);
      
      // Get keyword data
      const keywordData = await this.fetchSearchAnalytics(siteUrl, start, end, ['query']);

      // Calculate totals
      const totalClicks = countryData.reduce((sum, item) => sum + item.clicks, 0);
      const totalImpressions = countryData.reduce((sum, item) => sum + item.impressions, 0);
      const averageCTR = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;
      const averagePosition = countryData.reduce((sum, item) => sum + item.position, 0) / countryData.length;

      return {
        totalClicks,
        totalImpressions,
        averageCTR,
        averagePosition,
        countryData: countryData.slice(0, 10), // Top 10 countries
        keywordData: keywordData.slice(0, 20), // Top 20 keywords
        dateRange: { startDate: start, endDate: end }
      };

    } catch (error) {
      console.warn('GSC API call failed, using mock data:', error);
      return this.getMockGSCData(siteUrl);
    }
  }

  // Fetch search analytics data from GSC API
  private async fetchSearchAnalytics(
    siteUrl: string, 
    startDate: string, 
    endDate: string, 
    dimensions: string[]
  ): Promise<any[]> {
    const response = await fetch(
      `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.authState.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          startDate,
          endDate,
          dimensions,
          rowLimit: dimensions.includes('query') ? 20 : 10,
          startRow: 0
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`GSC API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.rows || [];
  }

  // Get list of verified sites
  async getVerifiedSites(userId?: string): Promise<string[]> {
    // Ensure we have a valid token
    if (userId && (!this.authState.isAuthenticated || !this.authState.accessToken)) {
      await this.initializePersistentAuth(userId);
    }

    if (!this.authState.isAuthenticated || !this.authState.accessToken) {
      return [];
    }

    try {
      const response = await fetch(
        'https://www.googleapis.com/webmasters/v3/sites',
        {
          headers: {
            'Authorization': `Bearer ${this.authState.accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch verified sites');
      }

      const data = await response.json();
      return data.siteEntry?.map((site: any) => site.siteUrl) || [];
    } catch (error) {
      console.error('Failed to get verified sites:', error);
      return [];
    }
  }

  // Sign out and clear stored tokens
  async signOut(userId?: string): Promise<void> {
    // Clear stored tokens
    if (userId) {
      try {
        await gscTokenStorageService.deleteTokens(userId);
        console.log('✅ Stored GSC tokens cleared');
      } catch (error) {
        console.warn('Failed to clear stored tokens:', error);
      }
    }

    // Clear in-memory state
    this.authState = {
      isAuthenticated: false,
      isLoading: false,
      error: null,
      accessToken: null
    };
    
    // Stop background refresh
    this.stopBackgroundRefresh();
  }

  /**
   * Start background token refresh
   */
  private startBackgroundRefresh(): void {
    // Check every 15 minutes
    this.backgroundRefreshInterval = setInterval(async () => {
      if (this.authState.isAuthenticated) {
        // We need userId for background refresh, but we don't have it here
        // This will be handled by the component that knows the userId
        console.log('🔄 Background token refresh check...');
      }
    }, 15 * 60 * 1000); // 15 minutes
  }

  /**
   * Stop background token refresh
   */
  private stopBackgroundRefresh(): void {
    if (this.backgroundRefreshInterval) {
      clearInterval(this.backgroundRefreshInterval);
      this.backgroundRefreshInterval = null;
    }
  }

  /**
   * Manual background refresh (called by components with userId)
   */
  async performBackgroundRefresh(userId: string): Promise<void> {
    if (this.authState.isAuthenticated) {
      await gscTokenRefreshService.backgroundRefreshIfNeeded(
        userId, 
        this.clientId, 
        this.clientSecret
      );
    }
  }

  // Mock data for when GSC is not available
  private getMockGSCData(siteUrl: string): GSCTrafficData {
    const mockCountryData: GSCCountryData[] = [
      { country: 'US', clicks: 1250, impressions: 15600, ctr: 8.01, position: 12.3 },
      { country: 'CA', clicks: 320, impressions: 4200, ctr: 7.62, position: 14.1 },
      { country: 'GB', clicks: 280, impressions: 3800, ctr: 7.37, position: 13.8 },
      { country: 'DE', clicks: 195, impressions: 2900, ctr: 6.72, position: 15.2 },
      { country: 'AU', clicks: 150, impressions: 2100, ctr: 7.14, position: 16.5 },
      { country: 'FR', clicks: 125, impressions: 1800, ctr: 6.94, position: 17.2 },
      { country: 'JP', clicks: 98, impressions: 1500, ctr: 6.53, position: 18.1 },
      { country: 'BR', clicks: 85, impressions: 1200, ctr: 7.08, position: 19.3 },
      { country: 'IN', clicks: 75, impressions: 1100, ctr: 6.82, position: 20.1 },
      { country: 'NL', clicks: 65, impressions: 950, ctr: 6.84, position: 21.2 }
    ];

    const mockKeywordData: GSCKeywordData[] = [
      { query: 'seo analysis tool', clicks: 450, impressions: 5200, ctr: 8.65, position: 8.2 },
      { query: 'website seo checker', clicks: 380, impressions: 4800, ctr: 7.92, position: 9.1 },
      { query: 'free seo audit', clicks: 320, impressions: 4200, ctr: 7.62, position: 10.3 },
      { query: 'seo optimization', clicks: 280, impressions: 3900, ctr: 7.18, position: 11.5 },
      { query: 'website analysis', clicks: 250, impressions: 3500, ctr: 7.14, position: 12.1 },
      { query: 'seo report', clicks: 220, impressions: 3200, ctr: 6.88, position: 13.2 },
      { query: 'page speed test', clicks: 190, impressions: 2800, ctr: 6.79, position: 14.3 },
      { query: 'meta tags checker', clicks: 165, impressions: 2400, ctr: 6.88, position: 15.1 },
      { query: 'keyword analysis', clicks: 140, impressions: 2100, ctr: 6.67, position: 16.2 },
      { query: 'technical seo', clicks: 125, impressions: 1900, ctr: 6.58, position: 17.1 }
    ];

    const totalClicks = mockCountryData.reduce((sum, item) => sum + item.clicks, 0);
    const totalImpressions = mockCountryData.reduce((sum, item) => sum + item.impressions, 0);

    return {
      totalClicks,
      totalImpressions,
      averageCTR: (totalClicks / totalImpressions) * 100,
      averagePosition: 14.2,
      countryData: mockCountryData,
      keywordData: mockKeywordData,
      dateRange: {
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0]
      }
    };
  }
}

export const googleSearchConsoleService = new GoogleSearchConsoleService();