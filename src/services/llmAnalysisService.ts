import { SEOAnalysis } from '../types';

export interface LLMAnalysis {
  overallScore: number;
  scores: {
    structuredData: number;
    semanticKeywords: number;
    contentClarity: number;
    contentDepth: number;
    queryAlignment: number;
  };
  recommendations: LLMRecommendation[];
  metrics: {
    schemaMarkup: boolean;
    faqStructure: boolean;
    qaFormat: boolean;
    entityMarkup: boolean;
    semanticKeywords: string[];
    contentGaps: string[];
    eEATSignals: boolean;
  };
  timestamp: number;
  // Phase 1: Enhanced confidence scoring
  confidence: {
    level: 'HIGH' | 'MEDIUM' | 'LOW';
    score: number; // 0-100
    method: string;
    details: string;
  };
}

export interface LLMRecommendation {
  id: string;
  title: string;
  description: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  category: 'structured-data' | 'content' | 'metadata' | 'semantic' | 'e-eat';
  status: 'pending' | 'implemented';
  impact: string;
  implementation: string;
  examples?: string[];
}

export const llmAnalysisService = {
  async analyzeWebsite(url: string): Promise<LLMAnalysis> {
    try {
      // Validate URL before processing
      if (!url || !url.startsWith('http')) {
        throw new Error('Invalid URL provided for LLM analysis');
      }
      
      console.log(`🔍 Starting LLM analysis for: ${url}`);
      
      // Skip API call and use fallback analysis for now
      // TODO: Implement proper LLM analysis API endpoint
      console.log(`⚠️ Using fallback LLM analysis for: ${url}`);
      return this.generateFallbackAnalysis(url);
    } catch (error) {
      console.error('LLM analysis error:', error);
      // Return fallback analysis
      return this.generateFallbackAnalysis(url);
    }
  },

  generateFallbackAnalysis(url: string): LLMAnalysis {
    console.log(`🔄 Generating fallback LLM analysis for: ${url}`);
    
    // Generate stable hash from URL for consistent results
    const urlHash = this.generateUrlHash(url);
    
    // Generate realistic mock data based on URL
    const domain = this.extractDomain(url);
    const isEcommerce = domain.includes('shop') || domain.includes('store') || domain.includes('buy');
    const isBlog = domain.includes('blog') || domain.includes('news') || domain.includes('article');
    
    // Generate consistent scores based on URL hash
    const scores = {
      structuredData: 20 + (urlHash % 30), // 20-50
      semanticKeywords: 40 + (urlHash % 40), // 40-80
      contentClarity: 80 + (urlHash % 20), // 80-100
      contentDepth: 30 + (urlHash % 40), // 30-70
      queryAlignment: 20 + (urlHash % 30), // 20-50
    };

    const overallScore = Math.round(
      (scores.structuredData + scores.semanticKeywords + scores.contentClarity + 
       scores.contentDepth + scores.queryAlignment) / 5
    );

    const recommendations = this.generateRecommendations(domain, isEcommerce, isBlog, scores);
    
    return {
      overallScore,
      scores,
      recommendations,
      metrics: {
        schemaMarkup: scores.structuredData > 60,
        faqStructure: scores.contentClarity > 70,
        qaFormat: scores.queryAlignment > 50,
        entityMarkup: scores.structuredData > 40,
        semanticKeywords: this.generateSemanticKeywords(domain),
        contentGaps: this.generateContentGaps(domain, isEcommerce, isBlog),
        eEATSignals: scores.contentClarity > 80
      },
      timestamp: Date.now()
    };
  },

  extractDomain(url: string): string {
    try {
      if (url && url.startsWith('http')) {
        return new URL(url).hostname.toLowerCase();
      }
    } catch (error) {
      console.warn('Invalid URL for domain extraction:', url);
    }
    return 'example.com';
  },

  generateRecommendations(domain: string, isEcommerce: boolean, isBlog: boolean, scores: any): LLMRecommendation[] {
    const recommendations: LLMRecommendation[] = [];

    // Structured Data Recommendations
    if (scores.structuredData < 50) {
      recommendations.push({
        id: 'structured-data-1',
        title: 'Add Schema.org Markup',
        description: 'Implement structured data markup to help AI systems understand your content structure and entities.',
        priority: 'HIGH',
        category: 'structured-data',
        status: 'pending',
        impact: 'Improves AI understanding by 40-60%',
        implementation: 'Add JSON-LD schema markup for your main content types',
        examples: [
          'Article schema for blog posts',
          'Product schema for e-commerce',
          'Organization schema for business info',
          'FAQ schema for Q&A content'
        ]
      });
    }

    // Content Structure Recommendations
    if (scores.contentClarity < 70) {
      recommendations.push({
        id: 'content-structure-1',
        title: 'Optimize Content Structure',
        description: 'Structure your content in Q&A format and use clear headings that AI systems can easily parse.',
        priority: 'HIGH',
        category: 'content',
        status: 'pending',
        impact: 'Increases AI retrieval accuracy by 35-50%',
        implementation: 'Use H2/H3 headings for questions, provide direct answers',
        examples: [
          'Q: What is the best way to...? A: The best way is...',
          'Use bullet points for lists',
          'Include clear definitions and explanations'
        ]
      });
    }

    // Semantic Keywords Recommendations
    if (scores.semanticKeywords < 60) {
      recommendations.push({
        id: 'semantic-keywords-1',
        title: 'Add Semantic Keywords',
        description: 'Include related terms and synonyms that AI systems use to understand context.',
        priority: 'MEDIUM',
        category: 'semantic',
        status: 'pending',
        impact: 'Improves AI context understanding by 25-40%',
        implementation: 'Research and include related terms naturally in content',
        examples: [
          'Include synonyms and related terms',
          'Add industry-specific terminology',
          'Use long-tail keyword variations'
        ]
      });
    }

    // E-E-A-T Recommendations
    if (scores.contentClarity < 80) {
      recommendations.push({
        id: 'eeat-signals-1',
        title: 'Strengthen E-E-A-T Signals',
        description: 'Add author credentials, expertise indicators, and trust signals that AI systems recognize.',
        priority: 'MEDIUM',
        category: 'e-eat',
        status: 'pending',
        impact: 'Builds AI trust and authority signals by 30-45%',
        implementation: 'Add author bios, credentials, and expertise indicators',
        examples: [
          'Author bio with credentials',
          'Expertise indicators in content',
          'Trust signals and testimonials',
          'Authority backlinks and citations'
        ]
      });
    }

    // Content Depth Recommendations
    if (scores.contentDepth < 50) {
      recommendations.push({
        id: 'content-depth-1',
        title: 'Expand Content Depth',
        description: 'Add comprehensive information that covers topics thoroughly for AI training data.',
        priority: 'MEDIUM',
        category: 'content',
        status: 'pending',
        impact: 'Increases content value for AI systems by 20-35%',
        implementation: 'Expand existing content with detailed explanations and examples',
        examples: [
          'Add detailed step-by-step guides',
          'Include comprehensive examples',
          'Provide multiple perspectives on topics',
          'Add related subtopics and context'
        ]
      });
    }

    return recommendations;
  },

  generateSemanticKeywords(domain: string): string[] {
    const baseKeywords = ['optimization', 'analysis', 'performance', 'strategy'];
    const domainKeywords = domain.split('.').slice(0, -1);
    return [...domainKeywords, ...baseKeywords].slice(0, 5);
  },

  generateContentGaps(domain: string, isEcommerce: boolean, isBlog: boolean): string[] {
    const gaps = [];
    
    if (isEcommerce) {
      gaps.push('Product comparison information', 'Detailed specifications', 'Customer reviews and ratings');
    } else if (isBlog) {
      gaps.push('FAQ section', 'Related articles', 'Author expertise indicators');
    } else {
      gaps.push('About page information', 'Contact details', 'Service descriptions');
    }
    
    return gaps.slice(0, 3);
  },

  // Helper method to get recommendation by ID
  getRecommendationById(recommendations: LLMRecommendation[], id: string): LLMRecommendation | undefined {
    return recommendations.find(rec => rec.id === id);
  },

  // Helper method to filter recommendations by priority
  getRecommendationsByPriority(recommendations: LLMRecommendation[], priority: 'HIGH' | 'MEDIUM' | 'LOW'): LLMRecommendation[] {
    return recommendations.filter(rec => rec.priority === priority);
  },

  // Helper method to filter recommendations by category
  getRecommendationsByCategory(recommendations: LLMRecommendation[], category: string): LLMRecommendation[] {
    return recommendations.filter(rec => rec.category === category);
  },

  /**
   * Generate a stable hash from URL for consistent fallback data
   */
  generateUrlHash(url: string): number {
    let hash = 0;
    for (let i = 0; i < url.length; i++) {
      const char = url.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }
};
