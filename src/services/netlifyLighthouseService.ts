export interface LighthouseResult {
  url: string;
  overallScore: number;
  scores: {
    performance: number;
    seo: number;
    accessibility: number;
    bestPractices: number;
  };
  issues: Array<{
    id: string;
    title: string;
    description: string;
    score: number;
    category: string;
    severity: 'critical' | 'warning';
    element?: string | null;
    originalCode?: string | null;
  }>;
  metrics: {
    firstContentfulPaint: number;
    largestContentfulPaint: number;
    cumulativeLayoutShift: number;
    totalBlockingTime: number;
    speedIndex: number;
  };
  timestamp: number;
  success: boolean;
}

export interface LighthouseError {
  error: string;
  message?: string;
  success: false;
}

export const netlifyLighthouseService = {
  /**
   * Analyze a website using Netlify Functions and real Lighthouse
   */
  async analyzeWebsite(url: string): Promise<LighthouseResult> {
    try {
      console.log(`🔍 Calling Netlify function for: ${url}`);
      
      const response = await fetch('/api/analyze-website', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      const result: LighthouseResult = await response.json();
      
      if (!result.success) {
        throw new Error('Lighthouse analysis failed');
      }

      console.log(`✅ Lighthouse analysis complete for ${url}:`, {
        overallScore: result.overallScore,
        performance: result.scores.performance,
        seo: result.scores.seo,
        accessibility: result.scores.accessibility,
        bestPractices: result.scores.bestPractices,
        issuesCount: result.issues.length
      });

      return result;

    } catch (error) {
      console.error('Netlify Lighthouse function error:', error);
      throw new Error(`Lighthouse analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },

  /**
   * Test if the Netlify function is available
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await fetch('/api/analyze-website', {
        method: 'OPTIONS'
      });
      return response.ok;
    } catch (error) {
      console.error('Netlify function connection test failed:', error);
      return false;
    }
  },

  /**
   * Get function status and health
   */
  async getStatus(): Promise<{ available: boolean; message: string }> {
    try {
      const isAvailable = await this.testConnection();
      return {
        available: isAvailable,
        message: isAvailable 
          ? 'Netlify function is ready for real Lighthouse analysis' 
          : 'Netlify function is not available - using fallback analysis'
      };
    } catch (error) {
      return {
        available: false,
        message: `Function status check failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }
};
