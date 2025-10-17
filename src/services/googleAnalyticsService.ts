export interface GoogleAnalyticsTrafficData {
  country: string;
  activeUsers: number;
}

export interface GoogleAnalyticsResponse {
  traffic_by_country: GoogleAnalyticsTrafficData[];
  last_fetched: string;
}

export interface WebsiteAnalyticsData {
  url: string;
  traffic_by_country: GoogleAnalyticsTrafficData[];
  last_fetched: string;
  last_updated: number;
}

export const googleAnalyticsService = {
  async getTrafficByCountry(url: string): Promise<GoogleAnalyticsResponse | null> {
    try {
      // In a real implementation, this would call the Google Analytics Data API
      // For now, we return mock data
      console.warn('Google Analytics API not implemented, using mock data');
      return this.getMockAnalyticsData();
    } catch (error) {
      console.warn('Google Analytics API call failed, using mock data:', error);
      return this.getMockAnalyticsData();
    }
  },

  getMockAnalyticsData(): GoogleAnalyticsResponse {
    // Mock data simulating real Google Analytics traffic
    return {
      traffic_by_country: [
        { country: "US", activeUsers: 1250 },
        { country: "CA", activeUsers: 320 },
        { country: "GB", activeUsers: 280 },
        { country: "DE", activeUsers: 195 },
        { country: "AU", activeUsers: 150 },
        { country: "FR", activeUsers: 125 },
        { country: "JP", activeUsers: 98 },
        { country: "BR", activeUsers: 85 },
        { country: "IN", activeUsers: 75 },
        { country: "NL", activeUsers: 65 }
      ],
      last_fetched: new Date().toISOString()
    };
  },

  getCountryName(countryCode: string): string {
    const countryNames: Record<string, string> = {
      'US': 'United States',
      'CA': 'Canada',
      'GB': 'United Kingdom',
      'DE': 'Germany',
      'FR': 'France',
      'JP': 'Japan',
      'AU': 'Australia',
      'BR': 'Brazil',
      'IN': 'India',
      'CN': 'China',
      'RU': 'Russia',
      'IT': 'Italy',
      'ES': 'Spain',
      'NL': 'Netherlands',
      'SE': 'Sweden',
      'NO': 'Norway',
      'DK': 'Denmark',
      'FI': 'Finland',
      'CH': 'Switzerland',
      'AT': 'Austria',
      'BE': 'Belgium',
      'PL': 'Poland',
      'CZ': 'Czech Republic',
      'HU': 'Hungary',
      'PT': 'Portugal',
      'GR': 'Greece',
      'IE': 'Ireland',
      'NZ': 'New Zealand',
      'SG': 'Singapore',
      'HK': 'Hong Kong',
      'KR': 'South Korea',
      'TH': 'Thailand',
      'MY': 'Malaysia',
      'ID': 'Indonesia',
      'PH': 'Philippines',
      'VN': 'Vietnam',
      'TW': 'Taiwan',
      'IL': 'Israel',
      'AE': 'United Arab Emirates',
      'SA': 'Saudi Arabia',
      'EG': 'Egypt',
      'ZA': 'South Africa',
      'NG': 'Nigeria',
      'KE': 'Kenya',
      'MX': 'Mexico',
      'AR': 'Argentina',
      'CL': 'Chile',
      'CO': 'Colombia',
      'PE': 'Peru'
    };

    return countryNames[countryCode] || countryCode;
  },

  processTrafficData(analyticsData: GoogleAnalyticsTrafficData[]): any[] {
    const total = analyticsData.reduce((sum, item) => sum + item.activeUsers, 0);

    return analyticsData.map((item, index) => ({
      name: this.getCountryName(item.country),
      value: Math.round((item.activeUsers / total) * 100),
      count: item.activeUsers,
      color: this.getChartColor(index)
    })).sort((a, b) => b.value - a.value);
  },

  getChartColor(index: number): string {
    const colors = [
      '#1E3A8A', '#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', 
      '#DBEAFE', '#EF4444', '#F59E0B', '#10B981', '#8B5CF6'
    ];
    return colors[index % colors.length];
  }
};