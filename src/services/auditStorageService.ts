import { doc, setDoc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { LighthouseAudit, SEOAnalysis } from '../types';

export const auditStorageService = {
  async saveAnalysisResult(userId: string, analysis: SEOAnalysis): Promise<void> {
    try {
      // Clean analysis object by replacing undefined values with null
      const cleanAnalysis = this.cleanObjectForFirestore({
        ...analysis,
        userId: userId || null
      });
      
      await setDoc(doc(db, 'analyses', `${userId}_${analysis.id}`), cleanAnalysis);
      console.log('Analysis result saved to Firebase');
    } catch (error) {
      console.error('Failed to save analysis result:', error);
    }
  },

  cleanObjectForFirestore(obj: any): any {
    if (obj === null || obj === undefined) {
      return null;
    }
    
    if (Array.isArray(obj)) {
      return obj.map(item => this.cleanObjectForFirestore(item));
    }
    
    if (typeof obj === 'object') {
      const cleaned: any = {};
      for (const [key, value] of Object.entries(obj)) {
        cleaned[key] = this.cleanObjectForFirestore(value);
      }
      return cleaned;
    }
    
    return obj;
  },
  async getStoredAnalysis(userId: string, url: string): Promise<SEOAnalysis | null> {
    try {
      const analysesRef = collection(db, 'analyses');
      const q = query(
        analysesRef, 
        where('url', '==', url)
      );
      
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        // Get the most recent analysis for this URL
        const analyses = querySnapshot.docs.map(doc => doc.data() as SEOAnalysis);
        const mostRecent = analyses.sort((a, b) => b.timestamp - a.timestamp)[0];
        
        // Check if analysis is less than 24 hours old
        const twentyFourHours = 24 * 60 * 60 * 1000;
        if (Date.now() - mostRecent.timestamp < twentyFourHours) {
          console.log('Using cached analysis result');
          return mostRecent;
        }
      }
      
      return null;
    } catch (error) {
      console.error('Failed to get stored analysis:', error);
      return null;
    }
  },

  async getUserAnalyses(userId: string): Promise<SEOAnalysis[]> {
    try {
      const analysesRef = collection(db, 'analyses');
      const querySnapshot = await getDocs(analysesRef);
      
      const userAnalyses = querySnapshot.docs
        .map(doc => doc.data() as SEOAnalysis)
        .filter(analysis => doc.id.startsWith(userId))
        .sort((a, b) => b.timestamp - a.timestamp);
      
      return userAnalyses;
    } catch (error) {
      console.error('Failed to get user analyses:', error);
      return [];
    }
  },

  // Legacy method for backward compatibility
  async saveAuditResult(userId: string, analysis: SEOAnalysis): Promise<void> {
    return this.saveAnalysisResult(userId, analysis);
  },

  async getStoredAudit(userId: string, url: string): Promise<SEOAnalysis | null> {
    return this.getStoredAnalysis(userId, url);
  },

  async getUserAudits(userId: string): Promise<SEOAnalysis[]> {
    return this.getUserAnalyses(userId);
  }
};