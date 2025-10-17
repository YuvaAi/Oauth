/**
 * Traffic Simulation Service
 * Generates realistic organic traffic data without external APIs
 * Based on website characteristics and domain analysis
 */

export interface SimulatedTrafficData {
  monthlyVisitors: number;
  organicKeywords: number;
  topKeywords: KeywordData[];
  trafficByCountry: CountryData[];
  trafficSources: TrafficSourceData[];
  monthlyTrend: MonthlyTrendData[];
  competitorAnalysis: CompetitorData[];
  estimatedRevenue: RevenueData;
  domainMetrics: DomainMetrics;
}

export interface KeywordData {
  keyword: string;
  position: number;
  monthlySearches: number;
  traffic: number;
  difficulty: number;
  cpc: number;
}

export interface CountryData {
  country: string;
  visitors: number;
  percentage: number;
  flag: string;
}

export interface TrafficSourceData {
  source: string;
  visitors: number;
  percentage: number;
  color: string;
}

export interface MonthlyTrendData {
  month: string;
  visitors: number;
  organic: number;
  direct: number;
  social: number;
  referral: number;
}

export interface CompetitorData {
  domain: string;
  monthlyVisitors: number;
  organicKeywords: number;
  domainAuthority: number;
  backlinks: number;
  gap: number;
}

export interface RevenueData {
  estimatedMonthlyRevenue: number;
  revenuePerVisitor: number;
  topRevenueKeywords: string[];
  revenueByCountry: { country: string; revenue: number }[];
}

export interface DomainMetrics {
  domainAge: number;
  domainAuthority: number;
  backlinks: number;
  referringDomains: number;
  socialSignals: number;
  contentPages: number;
  technicalScore: number;
}

export const trafficSimulationService = {
  /**
   * Generate comprehensive traffic simulation for a domain
   */
  async generateTrafficData(url: string, websiteContent?: any): Promise<SimulatedTrafficData> {
    try {
      // Validate URL before processing
      if (!url || !url.startsWith('http')) {
        console.warn('Invalid URL provided to generateTrafficData:', url);
        throw new Error('Invalid URL provided');
      }
      
      console.log(`🎯 Generating simulated traffic data for: ${url}`);
      
      // Step 1: Analyze domain characteristics
      const domainMetrics = await this.analyzeDomain(url);
      
      // Step 2: Generate realistic traffic estimates
      const monthlyVisitors = this.calculateMonthlyVisitors(domainMetrics);
      const organicKeywords = this.calculateOrganicKeywords(domainMetrics);
      
      // Step 3: Generate keyword data
      const topKeywords = this.generateKeywordData(url, domainMetrics);
      
      // Step 4: Generate geographic distribution
      const trafficByCountry = this.generateCountryData(monthlyVisitors, domainMetrics, websiteContent);
      
      // Step 5: Generate traffic sources
      const trafficSources = this.generateTrafficSources(monthlyVisitors);
      
      // Step 6: Generate monthly trends
      const monthlyTrend = this.generateMonthlyTrend(monthlyVisitors, domainMetrics);
      
      // Step 7: Generate competitor analysis
      const competitorAnalysis = this.generateCompetitorData(url, domainMetrics);
      
      // Step 8: Generate revenue estimates
      const estimatedRevenue = this.generateRevenueData(monthlyVisitors, topKeywords);
      
      const trafficData: SimulatedTrafficData = {
        monthlyVisitors,
        organicKeywords,
        topKeywords,
        trafficByCountry,
        trafficSources,
        monthlyTrend,
        competitorAnalysis,
        estimatedRevenue,
        domainMetrics
      };
      
      console.log(`✅ Generated traffic simulation:
        - Monthly Visitors: ${monthlyVisitors.toLocaleString()}
        - Organic Keywords: ${organicKeywords}
        - Top Countries: ${trafficByCountry.slice(0, 3).map(c => c.country).join(', ')}
        - Domain Authority: ${domainMetrics.domainAuthority}`);
      
      return trafficData;
    } catch (error) {
      console.error('Error generating traffic data:', error);
      throw error;
    }
  },

  /**
   * Analyze domain characteristics for traffic estimation
   */
  async analyzeDomain(url: string): Promise<DomainMetrics> {
    let domain = 'example.com';
    try {
      if (url && url.startsWith('http')) {
        domain = new URL(url).hostname.toLowerCase();
      }
    } catch (error) {
      console.warn('Invalid URL for domain analysis:', url);
    }
    const domainHash = this.generateDomainHash(domain);
    const timestamp = Date.now();
    
    // Generate consistent metrics based on domain characteristics
    const domainAge = this.calculateDomainAge(domain, domainHash);
    const domainAuthority = this.calculateDomainAuthority(domain, domainHash, timestamp);
    const backlinks = this.calculateBacklinks(domain, domainHash, timestamp);
    const referringDomains = Math.floor(backlinks * 0.3);
    const socialSignals = this.calculateSocialSignals(domain, domainHash);
    const contentPages = this.calculateContentPages(domain, domainHash);
    const technicalScore = this.calculateTechnicalScore(domain, domainHash);
    
    return {
      domainAge,
      domainAuthority,
      backlinks,
      referringDomains,
      socialSignals,
      contentPages,
      technicalScore
    };
  },

  /**
   * Calculate monthly visitors based on domain metrics
   */
  calculateMonthlyVisitors(metrics: DomainMetrics): number {
    // Base calculation using domain authority and content
    let baseVisitors = (metrics.domainAuthority * 150) + (metrics.contentPages * 25);
    
    // Adjust for domain age (older domains get more traffic)
    const ageMultiplier = Math.min(1 + (metrics.domainAge / 100), 2.5);
    baseVisitors *= ageMultiplier;
    
    // Adjust for backlinks (more backlinks = more traffic)
    const backlinkMultiplier = Math.min(1 + (metrics.backlinks / 10000), 3);
    baseVisitors *= backlinkMultiplier;
    
    // Add some randomness for realism
    const randomFactor = 0.8 + (Math.random() * 0.4); // 0.8 to 1.2
    baseVisitors *= randomFactor;
    
    // Ensure realistic range
    return Math.max(100, Math.min(1000000, Math.floor(baseVisitors)));
  },

  /**
   * Calculate organic keywords count
   */
  calculateOrganicKeywords(metrics: DomainMetrics): number {
    const baseKeywords = Math.floor(metrics.contentPages * 2.5);
    const authorityMultiplier = Math.min(1 + (metrics.domainAuthority / 50), 3);
    const backlinkMultiplier = Math.min(1 + (metrics.backlinks / 5000), 2);
    
    return Math.floor(baseKeywords * authorityMultiplier * backlinkMultiplier);
  },

  /**
   * Generate realistic keyword data
   */
  generateKeywordData(url: string, metrics: DomainMetrics): KeywordData[] {
    const domain = new URL(url).hostname.toLowerCase();
    const siteName = domain.split('.')[0].replace(/[-_]/g, ' ');
    
    // Generate industry-specific keywords based on domain
    const keywordTemplates = this.getKeywordTemplates(domain);
    
    // Reduce keyword count for faster generation (max 8 instead of 15)
    const keywordCount = Math.min(8, Math.max(5, Math.floor(metrics.organicKeywords / 20)));
    const keywords: KeywordData[] = [];
    
    // Pre-calculate common values to avoid repeated calculations
    const authorityFactor = Math.max(1, Math.floor(metrics.domainAuthority / 20));
    
    for (let i = 0; i < keywordCount; i++) {
      const template = keywordTemplates[i % keywordTemplates.length];
      const keyword = this.generateKeyword(template, siteName, i);
      
      // Optimize calculations by combining them
      const position = Math.min(50, Math.max(1, (1 + (i * 2)) - authorityFactor));
      const monthlySearches = Math.floor((1000 + (i * 500)) * Math.max(0.5, 1 - (keyword.length / 100)));
      const ctr = this.getCTR(position);
      const traffic = Math.floor(monthlySearches * ctr);
      const difficulty = Math.min(100, Math.max(0, 30 + (keyword.length * 2) + Math.max(0, 50 - metrics.domainAuthority)));
      const cpc = Math.round(((0.5 + (i * 0.2)) * Math.max(0.5, 1 + (keyword.length / 50))) * 100) / 100;
      
      keywords.push({
        keyword,
        position,
        monthlySearches,
        traffic,
        difficulty,
        cpc
      });
    }
    
    return keywords.sort((a, b) => b.traffic - a.traffic);
  },

  /**
   * Generate country-wise traffic distribution with smart geographic detection
   */
  generateCountryData(monthlyVisitors: number, metrics: DomainMetrics, websiteContent?: any): CountryData[] {
    try {
      // Detect primary market based on content analysis
      const primaryMarket = this.detectPrimaryMarket(websiteContent);
      
      // Get market-specific distribution patterns
      const distributionPattern = this.getMarketSpecificDistribution(primaryMarket, websiteContent);
    
    // Generate country data based on detected market
    const countries = [
      { name: "United States", flag: "🇺🇸" },
      { name: "United Kingdom", flag: "🇬🇧" },
      { name: "Canada", flag: "🇨🇦" },
      { name: "Australia", flag: "🇦🇺" },
      { name: "Germany", flag: "🇩🇪" },
      { name: "France", flag: "🇫🇷" },
      { name: "India", flag: "🇮🇳" },
      { name: "Netherlands", flag: "🇳🇱" },
      { name: "Sweden", flag: "🇸🇪" },
      { name: "Norway", flag: "🇳🇴" },
      { name: "Austria", flag: "🇦🇹" },
      { name: "Switzerland", flag: "🇨🇭" },
      { name: "Ireland", flag: "🇮🇪" },
      { name: "New Zealand", flag: "🇳🇿" },
      { name: "Denmark", flag: "🇩🇰" }
    ];

      return countries.map(country => {
        const percentage = distributionPattern[country.name] || 0;
        const visitors = Math.floor((monthlyVisitors * percentage) / 100);

        return {
          country: country.name,
          visitors,
          percentage: Math.round(percentage * 10) / 10,
          flag: country.flag
        };
      }).filter(c => c.visitors > 0).sort((a, b) => b.visitors - a.visitors);
    } catch (error) {
      console.error('Error in generateCountryData:', error);
      // Fallback to default US distribution
      const countries = [
        { name: "United States", flag: "🇺🇸", percentage: 45 },
        { name: "United Kingdom", flag: "🇬🇧", percentage: 15 },
        { name: "Canada", flag: "🇨🇦", percentage: 12 },
        { name: "Australia", flag: "🇦🇺", percentage: 10 },
        { name: "Germany", flag: "🇩🇪", percentage: 8 },
        { name: "France", flag: "🇫🇷", percentage: 6 },
        { name: "India", flag: "🇮🇳", percentage: 4 }
      ];
      
      return countries.map(country => {
        const visitors = Math.floor((monthlyVisitors * country.percentage) / 100);
        return {
          country: country.name,
          visitors,
          percentage: country.percentage,
          flag: country.flag
        };
      }).filter(c => c.visitors > 0).sort((a, b) => b.visitors - a.visitors);
    }
  },

  /**
   * Generate traffic sources breakdown
   */
  generateTrafficSources(monthlyVisitors: number): TrafficSourceData[] {
    const sources = [
      { name: "Organic Search", percentage: 45, color: "#10B981" },
      { name: "Direct", percentage: 25, color: "#3B82F6" },
      { name: "Social Media", percentage: 15, color: "#8B5CF6" },
      { name: "Referral", percentage: 10, color: "#F59E0B" },
      { name: "Email", percentage: 3, color: "#EF4444" },
      { name: "Paid Search", percentage: 2, color: "#6B7280" }
    ];
    
    return sources.map(source => ({
      source: source.name,
      visitors: Math.floor((monthlyVisitors * source.percentage) / 100),
      percentage: source.percentage,
      color: source.color
    }));
  },

  /**
   * Generate monthly trend data
   */
  generateMonthlyTrend(monthlyVisitors: number, metrics: DomainMetrics): MonthlyTrendData[] {
    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];
    
    return months.map((month, index) => {
      // Add seasonal variation
      const seasonalFactor = this.getSeasonalFactor(index);
      const growthFactor = 1 + (index * 0.05); // 5% growth per month
      const randomFactor = 0.9 + (Math.random() * 0.2);
      
      const totalVisitors = Math.floor(monthlyVisitors * seasonalFactor * growthFactor * randomFactor);
      
      return {
        month,
        visitors: totalVisitors,
        organic: Math.floor(totalVisitors * 0.45),
        direct: Math.floor(totalVisitors * 0.25),
        social: Math.floor(totalVisitors * 0.15),
        referral: Math.floor(totalVisitors * 0.15)
      };
    });
  },

  /**
   * Generate competitor analysis data
   */
  generateCompetitorData(url: string, metrics: DomainMetrics): CompetitorData[] {
    const domain = new URL(url).hostname.toLowerCase();
    const competitors = this.generateCompetitorDomains(domain);
    
    return competitors.map(competitor => {
      const competitorMetrics = this.analyzeDomain(`https://${competitor}`);
      const gap = metrics.monthlyVisitors - competitorMetrics.monthlyVisitors;
      
      return {
        domain: competitor,
        monthlyVisitors: competitorMetrics.monthlyVisitors,
        organicKeywords: competitorMetrics.organicKeywords,
        domainAuthority: competitorMetrics.domainAuthority,
        backlinks: competitorMetrics.backlinks,
        gap: gap
      };
    });
  },

  /**
   * Generate revenue estimates
   */
  generateRevenueData(monthlyVisitors: number, keywords: KeywordData[]): RevenueData {
    const revenuePerVisitor = 0.5 + (Math.random() * 2); // $0.50 to $2.50
    const estimatedMonthlyRevenue = monthlyVisitors * revenuePerVisitor;
    
    const topRevenueKeywords = keywords
      .filter(k => k.cpc > 1)
      .slice(0, 5)
      .map(k => k.keyword);
    
    const revenueByCountry = [
      { country: "United States", revenue: estimatedMonthlyRevenue * 0.4 },
      { country: "United Kingdom", revenue: estimatedMonthlyRevenue * 0.2 },
      { country: "Canada", revenue: estimatedMonthlyRevenue * 0.15 },
      { country: "Australia", revenue: estimatedMonthlyRevenue * 0.1 },
      { country: "Germany", revenue: estimatedMonthlyRevenue * 0.1 },
      { country: "Other", revenue: estimatedMonthlyRevenue * 0.05 }
    ];
    
    return {
      estimatedMonthlyRevenue,
      revenuePerVisitor,
      topRevenueKeywords,
      revenueByCountry
    };
  },

  // Helper methods
  generateDomainHash(domain: string): number {
    let hash = 0;
    for (let i = 0; i < domain.length; i++) {
      const char = domain.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  },

  calculateDomainAge(domain: string, hash: number): number {
    const baseAge = 2 + (hash % 8); // 2-10 years
    return baseAge;
  },

  calculateDomainAuthority(domain: string, hash: number, timestamp: number): number {
    const baseAuthority = 20 + (hash % 60); // 20-80
    const timeVariation = (timestamp % 1000) / 100;
    return Math.min(100, Math.max(10, baseAuthority + timeVariation));
  },

  calculateBacklinks(domain: string, hash: number, timestamp: number): number {
    const baseBacklinks = 100 + (hash % 5000);
    const timeVariation = (timestamp % 10000) / 100;
    return Math.floor(baseBacklinks + timeVariation);
  },

  calculateSocialSignals(domain: string, hash: number): number {
    return 50 + (hash % 200);
  },

  calculateContentPages(domain: string, hash: number): number {
    return 10 + (hash % 100);
  },

  calculateTechnicalScore(domain: string, hash: number): number {
    return 60 + (hash % 40);
  },

  getKeywordTemplates(domain: string): string[] {
    const templates = {
      'blog': ['blog', 'articles', 'news', 'posts', 'content'],
      'shop': ['buy', 'shop', 'store', 'products', 'ecommerce'],
      'business': ['services', 'solutions', 'company', 'professional', 'business'],
      'tech': ['software', 'technology', 'development', 'coding', 'programming'],
      'health': ['health', 'medical', 'wellness', 'fitness', 'healthcare'],
      'education': ['learn', 'course', 'education', 'training', 'tutorial']
    };
    
    for (const [type, keywords] of Object.entries(templates)) {
      if (domain.includes(type)) {
        return keywords;
      }
    }
    
    return templates.business;
  },

  generateKeyword(template: string, siteName: string, index: number): string {
    const variations = [
      `${siteName} ${template}`,
      `${template} ${siteName}`,
      `best ${template}`,
      `${template} services`,
      `${template} solutions`,
      `professional ${template}`,
      `${template} company`,
      `${template} experts`
    ];
    
    return variations[index % variations.length];
  },

  calculatePosition(metrics: DomainMetrics, index: number): number {
    const basePosition = 1 + (index * 2);
    const authorityFactor = Math.max(1, Math.floor(metrics.domainAuthority / 20));
    return Math.min(50, Math.max(1, basePosition - authorityFactor));
  },

  calculateMonthlySearches(keyword: string, index: number): number {
    const baseSearches = 1000 + (index * 500);
    const keywordLength = keyword.length;
    const lengthFactor = Math.max(0.5, 1 - (keywordLength / 100));
    return Math.floor(baseSearches * lengthFactor);
  },

  calculateKeywordTraffic(keyword: string, metrics: DomainMetrics, index: number): number {
    const monthlySearches = this.calculateMonthlySearches(keyword, index);
    const position = this.calculatePosition(metrics, index);
    const ctr = this.getCTR(position);
    return Math.floor(monthlySearches * ctr);
  },

  calculateDifficulty(keyword: string, metrics: DomainMetrics): number {
    const baseDifficulty = 30 + (keyword.length * 2);
    const authorityFactor = Math.max(0, 50 - metrics.domainAuthority);
    return Math.min(100, Math.max(0, baseDifficulty + authorityFactor));
  },

  calculateCPC(keyword: string, index: number): number {
    const baseCPC = 0.5 + (index * 0.2);
    const keywordLength = keyword.length;
    const lengthFactor = Math.max(0.5, 1 + (keywordLength / 50));
    return Math.round((baseCPC * lengthFactor) * 100) / 100;
  },

  getCTR(position: number): number {
    const ctrRates = [0.3, 0.15, 0.1, 0.08, 0.06, 0.05, 0.04, 0.03, 0.02, 0.01];
    return ctrRates[Math.min(position - 1, ctrRates.length - 1)] || 0.005;
  },

  getSeasonalFactor(monthIndex: number): number {
    const seasonalFactors = [0.8, 0.9, 1.1, 1.2, 1.1, 1.0, 0.9, 0.8, 1.0, 1.1, 1.2, 1.3];
    return seasonalFactors[monthIndex] || 1.0;
  },

  generateCompetitorDomains(domain: string): string[] {
    const domainParts = domain.split('.');
    const baseDomain = domainParts[0];
    const extension = domainParts[1];
    
    return [
      `${baseDomain}-competitor.${extension}`,
      `my${baseDomain}.${extension}`,
      `${baseDomain}pro.${extension}`,
      `best${baseDomain}.${extension}`,
      `${baseDomain}hub.${extension}`
    ];
  },

  /**
   * Detect primary market based on content analysis
   */
  detectPrimaryMarket(websiteContent?: any): string {
    try {
      if (!websiteContent) {
        console.log('No website content provided, defaulting to US');
        return 'United States';
      }

      const content = (websiteContent.title || '') + ' ' + (websiteContent.metaDescription || '') + ' ' + (websiteContent.content || '');
      const contentLower = content.toLowerCase();

      console.log('Analyzing content for geographic signals:', content.substring(0, 100) + '...');

      // Analyze content for geographic signals
      const signals = this.analyzeContentSignals(contentLower);

      // Calculate geographic scores
      const scores = this.calculateGeographicScores(signals);

      console.log('Geographic scores:', scores);

      // Determine primary market
      const maxScore = Math.max(...Object.values(scores));
      const primaryMarket = Object.keys(scores).find(key => scores[key] === maxScore);

      console.log('Detected primary market:', primaryMarket, 'with score:', maxScore);

      // If no clear winner or low confidence, default to US
      return maxScore > 20 ? primaryMarket : 'United States';
    } catch (error) {
      console.error('Error in detectPrimaryMarket:', error);
      return 'United States';
    }
  },

  /**
   * Analyze content for geographic signals
   */
  analyzeContentSignals(content: string) {
    return {
      currency: this.detectCurrency(content),
      language: this.detectLanguage(content),
      business: this.detectBusinessKeywords(content),
      contact: this.detectContactInfo(content),
      services: this.detectServiceKeywords(content)
    };
  },

  /**
   * Detect currency signals
   */
  detectCurrency(content: string): string[] {
    const currencies = [];
    if (content.includes('₹') || content.includes('rupee') || content.includes('inr') || content.includes('rs.')) currencies.push('₹');
    if (content.includes('£') || content.includes('pound') || content.includes('gbp')) currencies.push('£');
    if (content.includes('€') || content.includes('euro')) currencies.push('€');
    if (content.includes('a$') || content.includes('aud')) currencies.push('A$');
    if (content.includes('c$') || content.includes('cad')) currencies.push('C$');
    return currencies;
  },

  /**
   * Detect language signals
   */
  detectLanguage(content: string): string[] {
    const languages = [];
    if (content.includes('hindi') || content.includes('tamil') || content.includes('telugu') || content.includes('bengali') || content.includes('gujarati')) languages.push('hindi');
    if (content.includes('german') || content.includes('deutsch')) languages.push('german');
    if (content.includes('french') || content.includes('français')) languages.push('french');
    if (content.includes('spanish') || content.includes('español')) languages.push('spanish');
    if (content.includes('dutch') || content.includes('nederlands')) languages.push('dutch');
    if (content.includes('swedish') || content.includes('svenska')) languages.push('swedish');
    return languages;
  },

  /**
   * Detect business keywords
   */
  detectBusinessKeywords(content: string): string[] {
    const keywords = [];
    if (content.includes('indian') || content.includes('india') || content.includes('delhi') || content.includes('mumbai') || content.includes('bangalore') || content.includes('chennai') || content.includes('kolkata')) keywords.push('indian');
    if (content.includes('british') || content.includes('uk') || content.includes('london') || content.includes('manchester') || content.includes('birmingham')) keywords.push('british');
    if (content.includes('german') || content.includes('deutschland') || content.includes('berlin') || content.includes('munich') || content.includes('hamburg')) keywords.push('german');
    if (content.includes('australian') || content.includes('australia') || content.includes('sydney') || content.includes('melbourne')) keywords.push('australian');
    if (content.includes('canadian') || content.includes('canada') || content.includes('toronto') || content.includes('vancouver')) keywords.push('canadian');
    return keywords;
  },

  /**
   * Detect contact information
   */
  detectContactInfo(content: string): string[] {
    const contacts = [];
    if (content.includes('+91') || content.includes('india phone') || content.includes('indian contact')) contacts.push('india');
    if (content.includes('+44') || content.includes('uk phone')) contacts.push('uk');
    if (content.includes('+49') || content.includes('german phone')) contacts.push('german');
    if (content.includes('+61') || content.includes('australia phone')) contacts.push('australia');
    if (content.includes('+1') && (content.includes('canada') || content.includes('toronto'))) contacts.push('canada');
    return contacts;
  },

  /**
   * Detect service keywords
   */
  detectServiceKeywords(content: string): string[] {
    const services = [];
    if (content.includes('indian food') || content.includes('bollywood') || content.includes('yoga') || content.includes('ayurveda') || content.includes('indian restaurant') || content.includes('indian delivery')) services.push('indian');
    if (content.includes('british food') || content.includes('premier league') || content.includes('royal mail')) services.push('british');
    if (content.includes('german food') || content.includes('oktoberfest') || content.includes('autobahn')) services.push('german');
    if (content.includes('australian food') || content.includes('afl') || content.includes('aussie')) services.push('australian');
    return services;
  },

  /**
   * Calculate geographic scores
   */
  calculateGeographicScores(signals: any): { [key: string]: number } {
    const scores = {
      'India': 0,
      'United Kingdom': 0,
      'Germany': 0,
      'Australia': 0,
      'Canada': 0,
      'United States': 0
    };

    // Currency signals (30 points each)
    if (signals.currency.includes('₹')) scores.India += 30;
    if (signals.currency.includes('£')) scores['United Kingdom'] += 30;
    if (signals.currency.includes('€')) scores.Germany += 25;
    if (signals.currency.includes('A$')) scores.Australia += 30;
    if (signals.currency.includes('C$')) scores.Canada += 30;

    // Language signals (25 points each)
    if (signals.language.includes('hindi')) scores.India += 25;
    if (signals.language.includes('german')) scores.Germany += 25;
    if (signals.language.includes('french')) scores.Germany += 20;
    if (signals.language.includes('spanish')) scores.Germany += 15;

    // Business keywords (20 points each)
    if (signals.business.includes('indian')) scores.India += 20;
    if (signals.business.includes('british')) scores['United Kingdom'] += 20;
    if (signals.business.includes('german')) scores.Germany += 20;
    if (signals.business.includes('australian')) scores.Australia += 20;
    if (signals.business.includes('canadian')) scores.Canada += 20;

    // Contact signals (15 points each)
    if (signals.contact.includes('india')) scores.India += 15;
    if (signals.contact.includes('uk')) scores['United Kingdom'] += 15;
    if (signals.contact.includes('german')) scores.Germany += 15;
    if (signals.contact.includes('australia')) scores.Australia += 15;
    if (signals.contact.includes('canada')) scores.Canada += 15;

    // Service signals (10 points each)
    if (signals.services.includes('indian')) scores.India += 10;
    if (signals.services.includes('british')) scores['United Kingdom'] += 10;
    if (signals.services.includes('german')) scores.Germany += 10;
    if (signals.services.includes('australian')) scores.Australia += 10;

    return scores;
  },

  /**
   * Get market-specific distribution patterns
   */
  getMarketSpecificDistribution(primaryMarket: string, websiteContent?: any): { [key: string]: number } {
    const patterns = {
      'India': {
        'India': 75,
        'United States': 15,
        'United Kingdom': 5,
        'Canada': 3,
        'Australia': 2
      },
      'United Kingdom': {
        'United Kingdom': 75,
        'United States': 15,
        'Ireland': 5,
        'Australia': 3,
        'Canada': 2
      },
      'Germany': {
        'Germany': 70,
        'Austria': 10,
        'Switzerland': 8,
        'United States': 7,
        'Netherlands': 3,
        'France': 2
      },
      'Australia': {
        'Australia': 80,
        'New Zealand': 8,
        'United States': 7,
        'United Kingdom': 3,
        'Canada': 2
      },
      'Canada': {
        'Canada': 75,
        'United States': 15,
        'United Kingdom': 5,
        'Australia': 3,
        'France': 2
      },
      'United States': {
        'United States': 45,
        'United Kingdom': 15,
        'Canada': 12,
        'Australia': 10,
        'Germany': 8,
        'France': 6,
        'India': 4
      }
    };

    return patterns[primaryMarket as keyof typeof patterns] || patterns['United States'];
  }
};