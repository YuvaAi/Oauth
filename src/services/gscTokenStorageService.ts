export interface GSCTokenData {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  tokenType: string;
  scope: string;
  userId: string;
  createdAt: number;
  lastRefreshed: number;
}

export interface EncryptedTokenData {
  encryptedAccessToken: string;
  encryptedRefreshToken: string;
  expiresAt: number;
  tokenType: string;
  scope: string;
  userId: string;
  createdAt: number;
  lastRefreshed: number;
}

import { doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

class GSCTokenStorageService {
  private readonly COLLECTION_NAME = 'gscTokens';
  private readonly ENCRYPTION_KEY = 'gsc-token-encryption-key-2024';

  /**
   * Simple encryption for token storage
   */
  private encrypt(text: string): string {
    // Simple base64 encoding with key mixing for basic obfuscation
    // In production, use proper encryption like AES
    const combined = text + '|' + this.ENCRYPTION_KEY;
    return btoa(combined);
  }

  /**
   * Simple decryption for token storage
   */
  private decrypt(encryptedText: string): string {
    try {
      const decoded = atob(encryptedText);
      const [text] = decoded.split('|' + this.ENCRYPTION_KEY);
      return text;
    } catch (error) {
      console.error('Token decryption failed:', error);
      throw new Error('Invalid token data');
    }
  }

  /**
   * Save GSC tokens to Firestore
   */
  async saveTokens(tokenData: GSCTokenData): Promise<void> {
    try {
      const encryptedData: EncryptedTokenData = {
        encryptedAccessToken: this.encrypt(tokenData.accessToken),
        encryptedRefreshToken: this.encrypt(tokenData.refreshToken),
        expiresAt: tokenData.expiresAt,
        tokenType: tokenData.tokenType,
        scope: tokenData.scope,
        userId: tokenData.userId,
        createdAt: tokenData.createdAt,
        lastRefreshed: tokenData.lastRefreshed
      };

      await setDoc(doc(db, this.COLLECTION_NAME, tokenData.userId), encryptedData);
      console.log('✅ GSC tokens saved successfully');
    } catch (error) {
      console.error('❌ Failed to save GSC tokens:', error);
      throw error;
    }
  }

  /**
   * Load GSC tokens from Firestore
   */
  async loadTokens(userId: string): Promise<GSCTokenData | null> {
    try {
      const docRef = doc(db, this.COLLECTION_NAME, userId);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        console.log('No saved GSC tokens found');
        return null;
      }

      const encryptedData = docSnap.data() as EncryptedTokenData;
      
      const tokenData: GSCTokenData = {
        accessToken: this.decrypt(encryptedData.encryptedAccessToken),
        refreshToken: this.decrypt(encryptedData.encryptedRefreshToken),
        expiresAt: encryptedData.expiresAt,
        tokenType: encryptedData.tokenType,
        scope: encryptedData.scope,
        userId: encryptedData.userId,
        createdAt: encryptedData.createdAt,
        lastRefreshed: encryptedData.lastRefreshed
      };

      console.log('✅ GSC tokens loaded successfully');
      return tokenData;
    } catch (error) {
      console.error('❌ Failed to load GSC tokens:', error);
      return null;
    }
  }

  /**
   * Update tokens after refresh
   */
  async updateTokens(userId: string, accessToken: string, expiresAt: number): Promise<void> {
    try {
      const existingTokens = await this.loadTokens(userId);
      if (!existingTokens) {
        throw new Error('No existing tokens found to update');
      }

      const updatedTokens: GSCTokenData = {
        ...existingTokens,
        accessToken,
        expiresAt,
        lastRefreshed: Date.now()
      };

      await this.saveTokens(updatedTokens);
      console.log('✅ GSC tokens updated successfully');
    } catch (error) {
      console.error('❌ Failed to update GSC tokens:', error);
      throw error;
    }
  }

  /**
   * Delete stored tokens (for logout/disconnect)
   */
  async deleteTokens(userId: string): Promise<void> {
    try {
      await deleteDoc(doc(db, this.COLLECTION_NAME, userId));
      console.log('✅ GSC tokens deleted successfully');
    } catch (error) {
      console.error('❌ Failed to delete GSC tokens:', error);
      throw error;
    }
  }

  /**
   * Check if tokens are expired
   */
  isTokenExpired(tokenData: GSCTokenData): boolean {
    // Add 5 minute buffer to prevent edge cases
    const bufferTime = 5 * 60 * 1000; // 5 minutes
    return Date.now() >= (tokenData.expiresAt - bufferTime);
  }

  /**
   * Check if tokens need refresh soon
   */
  needsRefreshSoon(tokenData: GSCTokenData): boolean {
    // Refresh if expires within 10 minutes
    const refreshBuffer = 10 * 60 * 1000; // 10 minutes
    return Date.now() >= (tokenData.expiresAt - refreshBuffer);
  }
}

export const gscTokenStorageService = new GSCTokenStorageService();