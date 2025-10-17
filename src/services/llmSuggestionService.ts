import { geminiModel } from '../config/gemini';

export interface LLMSuggestion {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'pending' | 'implemented';
  impact: string;
  implementation: string;
  examples?: string[];
}

export interface LLMSuggestionResponse {
  whatIsTheIssue: string;
  whyItMatters: string;
  howToFix: string[];
  implementationSteps: string[];
  codeExamples?: string[];
  expectedImpact: string;
  relatedRecommendations: string[];
}

export const llmSuggestionService = {
  /**
   * Generate AI-powered suggestions for LLM recommendations
   */
  async generateSuggestion(recommendation: LLMSuggestion, websiteContext?: any): Promise<LLMSuggestionResponse> {
    try {
      const prompt = this.buildPrompt(recommendation, websiteContext);
      
      const result = await geminiModel.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return this.parseResponse(text, recommendation);
    } catch (error) {
      console.error('LLM suggestion generation failed:', error);
      return this.getFallbackResponse(recommendation);
    }
  },

  /**
   * Build prompt for Gemini based on recommendation and context
   */
  buildPrompt(recommendation: LLMSuggestion, websiteContext?: any): string {
    const contextInfo = websiteContext ? `
WEBSITE CONTEXT:
- URL: ${websiteContext.websiteUrl || 'Not specified'}
- Industry: ${websiteContext.userIndustry || 'Not specified'}
- Current Issues: ${websiteContext.currentIssues?.join(', ') || 'None identified'}
- Content: ${websiteContext.websiteContent?.substring(0, 500) || 'Not available'}
` : '';

    return `
You are an expert in LLM (Large Language Model) search optimization. Provide detailed guidance for implementing this recommendation.

${contextInfo}

LLM RECOMMENDATION:
- Title: ${recommendation.title}
- Description: ${recommendation.description}
- Category: ${recommendation.category}
- Priority: ${recommendation.priority}
- Current Status: ${recommendation.status}

Please provide a comprehensive response that includes:

1. WHAT IS THE ISSUE: A clear explanation of the specific problem this recommendation addresses
2. WHY IT MATTERS: Detailed explanation of why this is important for LLM search optimization
3. HOW TO FIX: 3-5 specific, actionable steps to implement this recommendation
4. IMPLEMENTATION STEPS: Detailed step-by-step instructions
5. CODE EXAMPLES: If applicable, provide code snippets or examples
6. EXPECTED IMPACT: What results to expect after implementation
7. RELATED RECOMMENDATIONS: 2-3 other related optimization opportunities

Format your response as JSON:
{
  "whatIsTheIssue": "Clear explanation of the problem",
  "whyItMatters": "Why this matters for LLM search",
  "howToFix": ["Step 1", "Step 2", "Step 3"],
  "implementationSteps": ["Detailed step 1", "Detailed step 2", "Detailed step 3"],
  "codeExamples": ["Code example 1", "Code example 2"],
  "expectedImpact": "Expected results and benefits",
  "relatedRecommendations": ["Related recommendation 1", "Related recommendation 2"]
}

Focus on practical, actionable advice that can be implemented immediately. Consider the user's context if provided.
`;
  },

  /**
   * Parse Gemini response into structured format
   */
  parseResponse(text: string, recommendation: LLMSuggestion): LLMSuggestionResponse {
    try {
      // Try to extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          whatIsTheIssue: parsed.whatIsTheIssue || this.getDefaultIssue(recommendation),
          whyItMatters: parsed.whyItMatters || this.getDefaultWhy(recommendation),
          howToFix: parsed.howToFix || this.getDefaultHowToFix(recommendation),
          implementationSteps: parsed.implementationSteps || this.getDefaultImplementation(recommendation),
          codeExamples: parsed.codeExamples || [],
          expectedImpact: parsed.expectedImpact || this.getDefaultImpact(recommendation),
          relatedRecommendations: parsed.relatedRecommendations || this.getDefaultRelated(recommendation)
        };
      }
    } catch (error) {
      console.warn('Failed to parse JSON response:', error);
    }

    // Fallback: create structured response from text
    return {
      whatIsTheIssue: this.getDefaultIssue(recommendation),
      whyItMatters: this.getDefaultWhy(recommendation),
      howToFix: this.getDefaultHowToFix(recommendation),
      implementationSteps: this.getDefaultImplementation(recommendation),
      codeExamples: [],
      expectedImpact: this.getDefaultImpact(recommendation),
      relatedRecommendations: this.getDefaultRelated(recommendation)
    };
  },

  /**
   * Get default issue explanation
   */
  getDefaultIssue(recommendation: LLMSuggestion): string {
    const defaults = {
      'structured-data': 'Your website lacks structured data markup, which prevents AI systems from understanding your content structure and entities.',
      'content': 'Your content structure and organization need optimization for better AI comprehension and retrieval.',
      'semantic': 'Your content lacks semantic keywords and related terms that AI systems use to understand context.',
      'e-eat': 'Your website needs stronger E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness) signals for AI systems.',
      'metadata': 'Your metadata and technical elements need optimization for better AI search visibility.'
    };
    
    return defaults[recommendation.category as keyof typeof defaults] || 
           `Your website needs optimization in the ${recommendation.category} area for better LLM search performance.`;
  },

  /**
   * Get default why it matters explanation
   */
  getDefaultWhy(recommendation: LLMSuggestion): string {
    const defaults = {
      'structured-data': 'Structured data helps AI systems understand your content structure, entities, and relationships, leading to better visibility in AI-powered search results.',
      'content': 'Well-structured content with clear headings and logical organization helps AI systems parse and understand your information more effectively.',
      'semantic': 'Semantic keywords and related terms help AI systems understand the context and meaning of your content, improving relevance in search results.',
      'e-eat': 'Strong E-E-A-T signals help AI systems recognize your content as authoritative and trustworthy, leading to better ranking in AI search results.',
      'metadata': 'Optimized metadata provides AI systems with clear signals about your content\'s purpose, topic, and relevance.'
    };
    
    return defaults[recommendation.category as keyof typeof defaults] || 
           `This optimization improves your website's visibility and performance in AI-powered search engines.`;
  },

  /**
   * Get default how to fix steps
   */
  getDefaultHowToFix(recommendation: LLMSuggestion): string[] {
    const defaults = {
      'structured-data': [
        'Identify your main content types (articles, products, organizations)',
        'Choose appropriate Schema.org markup types',
        'Implement JSON-LD structured data',
        'Test and validate your markup',
        'Monitor performance and make adjustments'
      ],
      'content': [
        'Audit your current content structure',
        'Implement clear heading hierarchy (H1, H2, H3)',
        'Add FAQ sections for common questions',
        'Optimize content for conversational queries',
        'Include comprehensive information on topics'
      ],
      'semantic': [
        'Research related terms and synonyms',
        'Include semantic keywords naturally in content',
        'Add related topic coverage',
        'Use long-tail keyword variations',
        'Include industry-specific terminology'
      ],
      'e-eat': [
        'Add author bios with credentials',
        'Include expertise indicators in content',
        'Build authority through quality backlinks',
        'Add trust signals and testimonials',
        'Showcase industry recognition and awards'
      ],
      'metadata': [
        'Optimize title tags with target keywords',
        'Write compelling meta descriptions',
        'Add proper heading structure',
        'Implement Open Graph tags',
        'Add Twitter Card metadata'
      ]
    };
    
    return defaults[recommendation.category as keyof typeof defaults] || [
      'Analyze your current implementation',
      'Research best practices for this optimization',
      'Implement the recommended changes',
      'Test and validate the implementation',
      'Monitor results and make improvements'
    ];
  },

  /**
   * Get default implementation steps
   */
  getDefaultImplementation(recommendation: LLMSuggestion): string[] {
    return [
      `Step 1: Analyze your current ${recommendation.category} implementation`,
      `Step 2: Research best practices for ${recommendation.title}`,
      `Step 3: Implement the recommended changes`,
      `Step 4: Test and validate the implementation`,
      `Step 5: Monitor results and make improvements`
    ];
  },

  /**
   * Get default expected impact
   */
  getDefaultImpact(recommendation: LLMSuggestion): string {
    return `After implementing this recommendation, you can expect improved visibility in AI-powered search results, better content understanding by AI systems, and enhanced user experience. The impact will be most noticeable in conversational search queries and AI-generated responses.`;
  },

  /**
   * Get default related recommendations
   */
  getDefaultRelated(recommendation: LLMSuggestion): string[] {
    const related = {
      'structured-data': ['Optimize content structure', 'Add FAQ sections', 'Improve metadata'],
      'content': ['Add structured data', 'Optimize for semantic keywords', 'Strengthen E-E-A-T signals'],
      'semantic': ['Improve content structure', 'Add structured data', 'Optimize metadata'],
      'e-eat': ['Add structured data', 'Optimize content', 'Improve technical SEO'],
      'metadata': ['Add structured data', 'Optimize content', 'Improve technical performance']
    };
    
    return related[recommendation.category as keyof typeof related] || [
      'Optimize content structure',
      'Add structured data markup',
      'Improve technical SEO'
    ];
  },

  /**
   * Get fallback response when API fails
   */
  getFallbackResponse(recommendation: LLMSuggestion): LLMSuggestionResponse {
    return {
      whatIsTheIssue: this.getDefaultIssue(recommendation),
      whyItMatters: this.getDefaultWhy(recommendation),
      howToFix: this.getDefaultHowToFix(recommendation),
      implementationSteps: this.getDefaultImplementation(recommendation),
      codeExamples: [],
      expectedImpact: this.getDefaultImpact(recommendation),
      relatedRecommendations: this.getDefaultRelated(recommendation)
    };
  }
};



