/**
 * Advanced Content Analysis Engine
 * Provides sophisticated content parsing, semantic analysis, and quality assessment
 */

export interface ContentStructure {
  headings: { level: number; text: string; id?: string }[];
  paragraphs: string[];
  lists: string[][];
  links: { text: string; href: string; external: boolean }[];
  images: { src: string; alt: string; title?: string }[];
  wordCount: number;
  readingTime: number;
}

export interface SemanticAnalysis {
  keywords: { word: string; frequency: number; relevance: number }[];
  entities: { entity: string; type: string; confidence: number }[];
  topics: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
  readability: {
    fleschKincaid: number;
    gunningFog: number;
    grade: string;
  };
}

export interface QualityAssessment {
  contentDepth: number;
  engagementFactors: number;
  expertiseIndicators: number;
  trustSignals: number;
  clarityScore: number;
  comprehensiveness: number;
}

export interface TechnicalValidation {
  structuredData: {
    present: boolean;
    types: string[];
    quality: number;
    errors: string[];
  };
  metaTags: {
    title: string | null;
    description: string | null;
    keywords: string | null;
    ogTags: Record<string, string>;
    twitterTags: Record<string, string>;
  };
  contentElements: {
    headingStructure: number;
    imageAltTags: number;
    internalLinking: number;
    externalLinking: number;
  };
}

export interface AuthoritySignals {
  eEATFactors: {
    experience: number;
    expertise: number;
    authoritativeness: number;
    trustworthiness: number;
  };
  authorInfo: {
    present: boolean;
    credentials: string[];
    bio: string | null;
  };
  trustIndicators: {
    testimonials: boolean;
    reviews: boolean;
    certifications: boolean;
    awards: boolean;
    contactInfo: boolean;
  };
  citations: {
    internal: number;
    external: number;
    quality: number;
  };
}

export interface AdvancedAnalysisResult {
  contentStructure: ContentStructure;
  semanticAnalysis: SemanticAnalysis;
  qualityAssessment: QualityAssessment;
  technicalValidation: TechnicalValidation;
  authoritySignals: AuthoritySignals;
  overallScore: number;
  recommendations: string[];
}

export class ContentAnalysisEngine {
  private stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
    'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
    'will', 'would', 'could', 'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those'
  ]);

  /**
   * Parse HTML content and extract structure
   */
  parseContentStructure(html: string): ContentStructure {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    
    const headings = Array.from(doc.querySelectorAll('h1, h2, h3, h4, h5, h6'))
      .map(heading => ({
        level: parseInt(heading.tagName.charAt(1)),
        text: heading.textContent?.trim() || '',
        id: heading.id || undefined
      }));

    const paragraphs = Array.from(doc.querySelectorAll('p'))
      .map(p => p.textContent?.trim() || '')
      .filter(text => text.length > 0);

    const lists = Array.from(doc.querySelectorAll('ul, ol'))
      .map(list => Array.from(list.querySelectorAll('li'))
        .map(li => li.textContent?.trim() || ''));

    const links = Array.from(doc.querySelectorAll('a[href]'))
      .map(link => ({
        text: link.textContent?.trim() || '',
        href: link.getAttribute('href') || '',
        external: !link.getAttribute('href')?.startsWith('/') && 
                 !link.getAttribute('href')?.includes(window.location.hostname)
      }));

    const images = Array.from(doc.querySelectorAll('img'))
      .map(img => ({
        src: img.src,
        alt: img.alt || '',
        title: img.title || undefined
      }));

    const allText = doc.body.textContent || '';
    const wordCount = this.countWords(allText);
    const readingTime = Math.ceil(wordCount / 200); // Average reading speed: 200 words per minute

    return {
      headings,
      paragraphs,
      lists,
      links,
      images,
      wordCount,
      readingTime
    };
  }

  /**
   * Perform semantic analysis on content
   */
  analyzeSemantics(content: string): SemanticAnalysis {
    const words = this.tokenizeText(content);
    const wordFreq = this.calculateWordFrequency(words);
    const keywords = this.extractKeywords(wordFreq);
    const entities = this.extractEntities(content);
    const topics = this.identifyTopics(content);
    const sentiment = this.analyzeSentiment(content);
    const readability = this.calculateReadability(content);

    return {
      keywords,
      entities,
      topics,
      sentiment,
      readability
    };
  }

  /**
   * Assess content quality
   */
  assessQuality(content: string, structure: ContentStructure): QualityAssessment {
    const contentDepth = this.assessContentDepth(content, structure);
    const engagementFactors = this.assessEngagementFactors(content, structure);
    const expertiseIndicators = this.assessExpertiseIndicators(content);
    const trustSignals = this.assessTrustSignals(content);
    const clarityScore = this.assessClarity(content);
    const comprehensiveness = this.assessComprehensiveness(content);

    return {
      contentDepth,
      engagementFactors,
      expertiseIndicators,
      trustSignals,
      clarityScore,
      comprehensiveness
    };
  }

  /**
   * Validate technical implementation
   */
  validateTechnical(html: string): TechnicalValidation {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    const structuredData = this.validateStructuredData(doc);
    const metaTags = this.extractMetaTags(doc);
    const contentElements = this.validateContentElements(doc);

    return {
      structuredData,
      metaTags,
      contentElements
    };
  }

  /**
   * Analyze authority signals
   */
  analyzeAuthoritySignals(html: string, content: string): AuthoritySignals {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    const eEATFactors = this.analyzeEEATFactors(content);
    const authorInfo = this.extractAuthorInfo(doc, content);
    const trustIndicators = this.identifyTrustIndicators(doc, content);
    const citations = this.analyzeCitations(doc, content);

    return {
      eEATFactors,
      authorInfo,
      trustIndicators,
      citations
    };
  }

  /**
   * Generate comprehensive analysis
   */
  async analyzeWebsite(url: string, html: string): Promise<AdvancedAnalysisResult> {
    try {
      const contentStructure = this.parseContentStructure(html);
      const content = contentStructure.paragraphs.join(' ');
      
      const semanticAnalysis = this.analyzeSemantics(content);
      const qualityAssessment = this.assessQuality(content, contentStructure);
      const technicalValidation = this.validateTechnical(html);
      const authoritySignals = this.analyzeAuthoritySignals(html, content);

      const overallScore = this.calculateOverallScore(
        semanticAnalysis,
        qualityAssessment,
        technicalValidation,
        authoritySignals
      );

      const recommendations = this.generateRecommendations(
        semanticAnalysis,
        qualityAssessment,
        technicalValidation,
        authoritySignals
      );

      return {
        contentStructure,
        semanticAnalysis,
        qualityAssessment,
        technicalValidation,
        authoritySignals,
        overallScore,
        recommendations
      };
    } catch (error) {
      console.error('Error in advanced analysis:', error);
      throw new Error('Failed to analyze website content');
    }
  }

  // Helper methods
  private countWords(text: string): number {
    return text.split(/\s+/).filter(word => word.length > 0).length;
  }

  private tokenizeText(text: string): string[] {
    return text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 2 && !this.stopWords.has(word));
  }

  private calculateWordFrequency(words: string[]): Map<string, number> {
    const freq = new Map<string, number>();
    words.forEach(word => {
      freq.set(word, (freq.get(word) || 0) + 1);
    });
    return freq;
  }

  private extractKeywords(wordFreq: Map<string, number>): { word: string; frequency: number; relevance: number }[] {
    const sortedWords = Array.from(wordFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20);

    return sortedWords.map(([word, frequency]) => ({
      word,
      frequency,
      relevance: Math.min(frequency / 10, 1) // Normalize relevance score
    }));
  }

  private extractEntities(content: string): { entity: string; type: string; confidence: number }[] {
    // Simple entity extraction - can be enhanced with NLP libraries
    const entities: { entity: string; type: string; confidence: number }[] = [];
    
    // Extract potential entities (simplified approach)
    const words = content.split(/\s+/);
    const capitalizedWords = words.filter(word => /^[A-Z][a-z]+$/.test(word));
    
    capitalizedWords.forEach(word => {
      if (!entities.some(e => e.entity === word)) {
        entities.push({
          entity: word,
          type: 'PERSON', // Simplified - would need more sophisticated NLP
          confidence: 0.5
        });
      }
    });

    return entities.slice(0, 10);
  }

  private identifyTopics(content: string): string[] {
    // Simplified topic identification
    const topics: string[] = [];
    const words = content.toLowerCase().split(/\s+/);
    
    // Common topic indicators
    const topicKeywords = {
      'technology': ['software', 'app', 'digital', 'tech', 'computer', 'internet'],
      'business': ['company', 'business', 'marketing', 'sales', 'customer'],
      'health': ['health', 'medical', 'doctor', 'treatment', 'medicine'],
      'education': ['learn', 'study', 'school', 'university', 'course'],
      'finance': ['money', 'investment', 'financial', 'bank', 'credit']
    };

    Object.entries(topicKeywords).forEach(([topic, keywords]) => {
      const matches = keywords.filter(keyword => words.includes(keyword)).length;
      if (matches >= 2) {
        topics.push(topic);
      }
    });

    return topics;
  }

  private analyzeSentiment(content: string): 'positive' | 'neutral' | 'negative' {
    // Simplified sentiment analysis
    const positiveWords = ['good', 'great', 'excellent', 'amazing', 'wonderful', 'best'];
    const negativeWords = ['bad', 'terrible', 'awful', 'worst', 'horrible', 'poor'];
    
    const words = content.toLowerCase().split(/\s+/);
    const positiveCount = words.filter(word => positiveWords.includes(word)).length;
    const negativeCount = words.filter(word => negativeWords.includes(word)).length;
    
    if (positiveCount > negativeCount) return 'positive';
    if (negativeCount > positiveCount) return 'negative';
    return 'neutral';
  }

  private calculateReadability(content: string): { fleschKincaid: number; gunningFog: number; grade: string } {
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const words = content.split(/\s+/).filter(w => w.length > 0);
    const syllables = words.reduce((acc, word) => acc + this.countSyllables(word), 0);

    // Flesch-Kincaid Grade Level
    const fleschKincaid = 0.39 * (words.length / sentences.length) + 11.8 * (syllables / words.length) - 15.59;
    
    // Gunning Fog Index
    const complexWords = words.filter(word => this.countSyllables(word) > 2).length;
    const gunningFog = 0.4 * ((words.length / sentences.length) + (100 * complexWords / words.length));

    let grade = 'High School';
    if (fleschKincaid <= 8) grade = 'Elementary';
    else if (fleschKincaid <= 12) grade = 'High School';
    else if (fleschKincaid <= 16) grade = 'College';
    else grade = 'Graduate';

    return {
      fleschKincaid: Math.round(fleschKincaid * 10) / 10,
      gunningFog: Math.round(gunningFog * 10) / 10,
      grade
    };
  }

  private countSyllables(word: string): number {
    word = word.toLowerCase();
    if (word.length <= 3) return 1;
    return word.replace(/[^aeiou]/g, '').length;
  }

  private assessContentDepth(content: string, structure: ContentStructure): number {
    const wordCount = structure.wordCount;
    const headingCount = structure.headings.length;
    const paragraphCount = structure.paragraphs.length;
    
    // Score based on content length and structure
    let score = Math.min(wordCount / 100, 50); // Up to 50 points for length
    score += Math.min(headingCount * 5, 25); // Up to 25 points for structure
    score += Math.min(paragraphCount * 2, 25); // Up to 25 points for organization
    
    return Math.min(Math.round(score), 100);
  }

  private assessEngagementFactors(content: string, structure: ContentStructure): number {
    let score = 0;
    
    // Check for engaging elements
    const hasQuestions = /[?]/.test(content);
    const hasLists = structure.lists.length > 0;
    const hasImages = structure.images.length > 0;
    const hasLinks = structure.links.length > 0;
    
    if (hasQuestions) score += 25;
    if (hasLists) score += 25;
    if (hasImages) score += 25;
    if (hasLinks) score += 25;
    
    return score;
  }

  private assessExpertiseIndicators(content: string): number {
    let score = 0;
    
    // Look for expertise indicators
    const hasTechnicalTerms = /(algorithm|methodology|research|study|analysis|data|statistics)/i.test(content);
    const hasCredentials = /(phd|doctor|professor|expert|specialist|certified)/i.test(content);
    const hasCitations = /(source|reference|study shows|according to|research indicates)/i.test(content);
    const hasData = /\d+%|\d+\.\d+|\$\d+/.test(content);
    
    if (hasTechnicalTerms) score += 25;
    if (hasCredentials) score += 25;
    if (hasCitations) score += 25;
    if (hasData) score += 25;
    
    return score;
  }

  private assessTrustSignals(content: string): number {
    let score = 0;
    
    // Look for trust indicators
    const hasTestimonials = /(testimonial|review|customer says|client feedback)/i.test(content);
    const hasGuarantees = /(guarantee|warranty|money back|satisfaction)/i.test(content);
    const hasContact = /(contact|phone|email|address)/i.test(content);
    const hasAbout = /(about us|our story|company history)/i.test(content);
    
    if (hasTestimonials) score += 25;
    if (hasGuarantees) score += 25;
    if (hasContact) score += 25;
    if (hasAbout) score += 25;
    
    return score;
  }

  private assessClarity(content: string): number {
    const readability = this.calculateReadability(content);
    const avgSentenceLength = content.split(/[.!?]+/).reduce((acc, sentence) => acc + sentence.split(/\s+/).length, 0) / content.split(/[.!?]+/).length;
    
    let score = 100;
    
    // Penalize for poor readability
    if (readability.fleschKincaid > 12) score -= 20;
    if (readability.fleschKincaid > 16) score -= 30;
    
    // Penalize for long sentences
    if (avgSentenceLength > 20) score -= 15;
    if (avgSentenceLength > 30) score -= 25;
    
    return Math.max(score, 0);
  }

  private assessComprehensiveness(content: string): number {
    const wordCount = content.split(/\s+/).length;
    const uniqueWords = new Set(content.toLowerCase().split(/\s+/)).size;
    const vocabularyDiversity = uniqueWords / wordCount;
    
    let score = Math.min(wordCount / 50, 40); // Up to 40 points for length
    score += Math.min(vocabularyDiversity * 100, 30); // Up to 30 points for vocabulary
    score += Math.min((content.match(/[.!?]/g) || []).length * 2, 30); // Up to 30 points for structure
    
    return Math.min(Math.round(score), 100);
  }

  private validateStructuredData(doc: Document): { present: boolean; types: string[]; quality: number; errors: string[] } {
    const scripts = Array.from(doc.querySelectorAll('script[type="application/ld+json"]'));
    const types: string[] = [];
    const errors: string[] = [];
    let quality = 0;

    scripts.forEach(script => {
      try {
        const data = JSON.parse(script.textContent || '');
        if (data['@type']) {
          types.push(data['@type']);
          quality += 20; // Base quality score
        }
      } catch (error) {
        errors.push('Invalid JSON-LD format');
      }
    });

    return {
      present: scripts.length > 0,
      types,
      quality: Math.min(quality, 100),
      errors
    };
  }

  private extractMetaTags(doc: Document): any {
    const title = doc.querySelector('title')?.textContent || null;
    const description = doc.querySelector('meta[name="description"]')?.getAttribute('content') || null;
    const keywords = doc.querySelector('meta[name="keywords"]')?.getAttribute('content') || null;
    
    const ogTags: Record<string, string> = {};
    const twitterTags: Record<string, string> = {};
    
    Array.from(doc.querySelectorAll('meta[property^="og:"]')).forEach(meta => {
      const property = meta.getAttribute('property');
      const content = meta.getAttribute('content');
      if (property && content) {
        ogTags[property] = content;
      }
    });
    
    Array.from(doc.querySelectorAll('meta[name^="twitter:"]')).forEach(meta => {
      const name = meta.getAttribute('name');
      const content = meta.getAttribute('content');
      if (name && content) {
        twitterTags[name] = content;
      }
    });

    return {
      title,
      description,
      keywords,
      ogTags,
      twitterTags
    };
  }

  private validateContentElements(doc: Document): any {
    const headings = Array.from(doc.querySelectorAll('h1, h2, h3, h4, h5, h6'));
    const images = Array.from(doc.querySelectorAll('img'));
    const links = Array.from(doc.querySelectorAll('a[href]'));
    
    // Check heading structure
    let headingScore = 0;
    if (doc.querySelector('h1')) headingScore += 50;
    if (headings.length >= 3) headingScore += 25;
    if (headings.length >= 5) headingScore += 25;
    
    // Check image alt tags
    const imagesWithAlt = images.filter(img => img.alt && img.alt.trim().length > 0).length;
    const imageAltScore = images.length > 0 ? (imagesWithAlt / images.length) * 100 : 100;
    
    // Check internal linking
    const internalLinks = links.filter(link => {
      const href = link.getAttribute('href');
      return href && (href.startsWith('/') || href.includes(window.location.hostname));
    }).length;
    const internalLinkingScore = Math.min(internalLinks * 5, 100);
    
    // Check external linking
    const externalLinks = links.filter(link => {
      const href = link.getAttribute('href');
      return href && !href.startsWith('/') && !href.includes(window.location.hostname);
    }).length;
    const externalLinkingScore = Math.min(externalLinks * 3, 100);

    return {
      headingStructure: headingScore,
      imageAltTags: imageAltScore,
      internalLinking: internalLinkingScore,
      externalLinking: externalLinkingScore
    };
  }

  private analyzeEEATFactors(content: string): any {
    // Experience indicators
    const experienceScore = /(experience|years|worked|industry|background)/i.test(content) ? 75 : 25;
    
    // Expertise indicators
    const expertiseScore = /(expert|specialist|professional|certified|qualified)/i.test(content) ? 80 : 30;
    
    // Authoritativeness indicators
    const authorityScore = /(authority|leader|pioneer|recognized|award)/i.test(content) ? 70 : 35;
    
    // Trustworthiness indicators
    const trustScore = /(trust|reliable|honest|transparent|guarantee)/i.test(content) ? 75 : 40;

    return {
      experience: experienceScore,
      expertise: expertiseScore,
      authoritativeness: authorityScore,
      trustworthiness: trustScore
    };
  }

  private extractAuthorInfo(doc: Document, content: string): any {
    const authorElements = Array.from(doc.querySelectorAll('[class*="author"], [id*="author"], .author-info, .author-bio'));
    const hasAuthorInfo = authorElements.length > 0 || /author|written by|by\s+\w+/i.test(content);
    
    const credentials: string[] = [];
    if (/(phd|doctor|professor|md|rn)/i.test(content)) credentials.push('Medical/Educational');
    if (/(certified|licensed|qualified)/i.test(content)) credentials.push('Professional');
    if (/(expert|specialist)/i.test(content)) credentials.push('Expertise');
    
    const bio = authorElements.length > 0 ? authorElements[0].textContent : null;

    return {
      present: hasAuthorInfo,
      credentials,
      bio
    };
  }

  private identifyTrustIndicators(doc: Document, content: string): any {
    const testimonials = /(testimonial|review|customer says|client feedback)/i.test(content);
    const reviews = /(review|rating|star|feedback)/i.test(content);
    const certifications = /(certified|certification|license|accreditation)/i.test(content);
    const awards = /(award|recognition|honor|achievement)/i.test(content);
    const contactInfo = /(contact|phone|email|address|location)/i.test(content);

    return {
      testimonials,
      reviews,
      certifications,
      awards,
      contactInfo
    };
  }

  private analyzeCitations(doc: Document, content: string): any {
    const internalLinks = Array.from(doc.querySelectorAll('a[href]'))
      .filter(link => {
        const href = link.getAttribute('href');
        return href && (href.startsWith('/') || href.includes(window.location.hostname));
      }).length;
    
    const externalLinks = Array.from(doc.querySelectorAll('a[href]'))
      .filter(link => {
        const href = link.getAttribute('href');
        return href && !href.startsWith('/') && !href.includes(window.location.hostname);
      }).length;
    
    const citationQuality = /(source|reference|study|research|according to)/i.test(content) ? 80 : 40;

    return {
      internal: internalLinks,
      external: externalLinks,
      quality: citationQuality
    };
  }

  private calculateOverallScore(
    semantic: SemanticAnalysis,
    quality: QualityAssessment,
    technical: TechnicalValidation,
    authority: AuthoritySignals
  ): number {
    // Weighted scoring system
    const semanticScore = (semantic.keywords.reduce((acc, kw) => acc + kw.relevance, 0) / semantic.keywords.length) * 100;
    const qualityScore = (quality.contentDepth + quality.clarityScore + quality.comprehensiveness) / 3;
    const technicalScore = (technical.structuredData.quality + technical.contentElements.headingStructure + technical.contentElements.imageAltTags) / 3;
    const authorityScore = (authority.eEATFactors.experience + authority.eEATFactors.expertise + authority.eEATFactors.authoritativeness + authority.eEATFactors.trustworthiness) / 4;

    // Weighted average
    const overallScore = (
      semanticScore * 0.25 +
      qualityScore * 0.30 +
      technicalScore * 0.25 +
      authorityScore * 0.20
    );

    return Math.round(overallScore);
  }

  private generateRecommendations(
    semantic: SemanticAnalysis,
    quality: QualityAssessment,
    technical: TechnicalValidation,
    authority: AuthoritySignals
  ): string[] {
    const recommendations: string[] = [];

    // Semantic recommendations
    if (semantic.keywords.length < 5) {
      recommendations.push('Add more relevant keywords and semantic variations to improve AI understanding');
    }

    // Quality recommendations
    if (quality.contentDepth < 60) {
      recommendations.push('Expand content depth with more detailed explanations and examples');
    }
    if (quality.clarityScore < 70) {
      recommendations.push('Improve content clarity by using shorter sentences and simpler language');
    }

    // Technical recommendations
    if (!technical.structuredData.present) {
      recommendations.push('Implement structured data markup (Schema.org) to help AI systems understand your content');
    }
    if (technical.contentElements.headingStructure < 70) {
      recommendations.push('Improve heading structure with proper H1-H6 hierarchy');
    }

    // Authority recommendations
    if (authority.eEATFactors.expertise < 60) {
      recommendations.push('Add more expertise indicators and author credentials to build authority');
    }
    if (!authority.trustIndicators.contactInfo) {
      recommendations.push('Add contact information and trust signals to improve credibility');
    }

    return recommendations;
  }
}

