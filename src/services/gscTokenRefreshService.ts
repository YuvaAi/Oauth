import { gscTokenStorageService, GSCTokenData } from './gscTokenStorageService';

export interface TokenRefreshResult {
  success: boolean;
  accessToken?: string;
  expiresAt?: number;
  error?: string;
  needsReauth?: boolean;
}

class GSCTokenRefreshService {
  private readonly TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
  private refreshPromises: Map<string, Promise<TokenRefreshResult>> = new Map();

  /**
   * Refresh access token using refresh token
   */
  async refreshAccessToken(userId: string, refreshToken: string, clientId: string, clientSecret: string): Promise<TokenRefreshResult> {
    // Prevent multiple simultaneous refresh requests for the same user
    if (this.refreshPromises.has(userId)) {
      console.log('🔄 Token refresh already in progress for user:', userId);
      return this.refreshPromises.get(userId)!;
    }

    const refreshPromise = this.performTokenRefresh(refreshToken, clientId, clientSecret);
    this.refreshPromises.set(userId, refreshPromise);

    try {
      const result = await refreshPromise;
      
      if (result.success && result.accessToken && result.expiresAt) {
        // Update stored tokens
        await gscTokenStorageService.updateTokens(userId, result.accessToken, result.expiresAt);
        console.log('✅ Token refresh successful for user:', userId);
      }

      return result;
    } catch (error) {
      console.error('❌ Token refresh failed for user:', userId, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Token refresh failed',
        needsReauth: true
      };
    } finally {
      this.refreshPromises.delete(userId);
    }
  }

  /**
   * Perform the actual token refresh API call
   */
  private async performTokenRefresh(refreshToken: string, clientId: string, clientSecret: string): Promise<TokenRefreshResult> {
    try {
      console.log('🔄 Refreshing access token...');
      
      const response = await fetch(this.TOKEN_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          refresh_token: refreshToken,
          grant_type: 'refresh_token',
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Token refresh API error:', response.status, errorData);
        
        // Check if refresh token is invalid/expired
        if (response.status === 400 && errorData.error === 'invalid_grant') {
          return {
            success: false,
            error: 'Refresh token expired or invalid',
            needsReauth: true
          };
        }

        return {
          success: false,
          error: `Token refresh failed: ${response.status} ${response.statusText}`,
          needsReauth: response.status === 401 || response.status === 403
        };
      }

      const tokenData = await response.json();
      
      if (!tokenData.access_token) {
        return {
          success: false,
          error: 'No access token in refresh response',
          needsReauth: true
        };
      }

      const expiresAt = Date.now() + (tokenData.expires_in * 1000);

      return {
        success: true,
        accessToken: tokenData.access_token,
        expiresAt
      };

    } catch (error) {
      console.error('Token refresh network error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error during token refresh',
        needsReauth: false // Network errors don't necessarily need reauth
      };
    }
  }

  /**
   * Validate and refresh token if needed
   */
  async ensureValidToken(userId: string, clientId: string, clientSecret: string): Promise<TokenRefreshResult & { tokenData?: GSCTokenData }> {
    try {
      const tokenData = await gscTokenStorageService.loadTokens(userId);
      
      if (!tokenData) {
        return {
          success: false,
          error: 'No stored tokens found',
          needsReauth: true
        };
      }

      // Check if token is still valid
      if (!gscTokenStorageService.isTokenExpired(tokenData)) {
        return {
          success: true,
          accessToken: tokenData.accessToken,
          expiresAt: tokenData.expiresAt,
          tokenData
        };
      }

      // Token is expired, try to refresh
      console.log('🔄 Access token expired, attempting refresh...');
      const refreshResult = await this.refreshAccessToken(userId, tokenData.refreshToken, clientId, clientSecret);
      
      if (refreshResult.success) {
        // Load updated token data
        const updatedTokenData = await gscTokenStorageService.loadTokens(userId);
        return {
          ...refreshResult,
          tokenData: updatedTokenData || undefined
        };
      }

      return refreshResult;

    } catch (error) {
      console.error('Error ensuring valid token:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Token validation failed',
        needsReauth: true
      };
    }
  }

  /**
   * Background token refresh for proactive renewal
   */
  async backgroundRefreshIfNeeded(userId: string, clientId: string, clientSecret: string): Promise<void> {
    try {
      const tokenData = await gscTokenStorageService.loadTokens(userId);
      
      if (!tokenData) {
        return;
      }

      // Only refresh if token needs refresh soon but isn't expired yet
      if (gscTokenStorageService.needsRefreshSoon(tokenData) && !gscTokenStorageService.isTokenExpired(tokenData)) {
        console.log('🔄 Proactively refreshing token that expires soon...');
        await this.refreshAccessToken(userId, tokenData.refreshToken, clientId, clientSecret);
      }
    } catch (error) {
      console.warn('Background token refresh failed:', error);
      // Don't throw - this is a background operation
    }
  }
}

export const gscTokenRefreshService = new GSCTokenRefreshService();