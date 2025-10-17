import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { WebsiteAnalyticsData, GoogleAnalyticsResponse } from './googleAnalyticsService';

export const analyticsStorageService = {
  async saveAnalyticsData(url: string, analyticsData: GoogleAnalyticsResponse): Promise<void> {
    try {
      const docId = this.getDocumentId(url);

      const websiteData: WebsiteAnalyticsData = {
        url,
        traffic_by_country: analyticsData.traffic_by_country ?? [],      // Default to empty array
        last_fetched: analyticsData.last_fetched ?? Date.now(),        // Default to now
        last_updated: Date.now(),
      };

      await setDoc(doc(db, 'websiteAnalytics', docId), websiteData);

      console.log('Google Analytics data saved to Firebase');
    } catch (error) {
      console.error('Failed to save analytics data:', error);
    }
  },

  async getAnalyticsData(url: string): Promise<WebsiteAnalyticsData | null> {
    try {
      const docId = this.getDocumentId(url);
      const docRef = doc(db, 'websiteAnalytics', docId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data() as WebsiteAnalyticsData;

        const twentyFourHours = 24 * 60 * 60 * 1000;
        if (Date.now() - data.last_updated < twentyFourHours) {
          return data;
        }
      }

      return null;
    } catch (error) {
      console.error('Failed to get analytics data:', error);
      return null;
    }
  },

  getDocumentId(url: string): string {
    return url.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
  }
};
