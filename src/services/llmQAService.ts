import { geminiModel } from '../config/gemini';

export interface QAResponse {
  answer: string;
  recommendations: string[];
  priority: 'high' | 'medium' | 'low';
  category: string;
  followUpQuestions: string[];
}

export interface QAContext {
  websiteUrl?: string;
  websiteContent?: string;
  currentIssues?: string[];
  userIndustry?: string;
}

export const llmQAService = {
  /**
   * Process user question about LLM search optimization
   */
  async processQuestion(question: string, context?: QAContext): Promise<QAResponse> {
    try {
      const prompt = this.buildPrompt(question, context);
      
      const result = await geminiModel.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return this.parseResponse(text, question);
    } catch (error) {
      console.error('LLM Q&A processing failed:', error);
      return this.getFallbackResponse(question);
    }
  },

  /**
   * Build prompt for Gemini based on question and context
   */
  buildPrompt(question: string, context?: QAContext): string {
    const contextInfo = context ? `
CONTEXT:
- Website: ${context.websiteUrl || 'Not specified'}
- Industry: ${context.userIndustry || 'Not specified'}
- Current Issues: ${context.currentIssues?.join(', ') || 'None identified'}
- Content: ${context.websiteContent?.substring(0, 500) || 'Not available'}
` : '';

    return `
You are an expert in LLM (Large Language Model) search optimization. Help users optimize their websites for AI-powered search engines like ChatGPT, Gemini, Claude, and Perplexity.

${contextInfo}

USER QUESTION: ${question}

Please provide a comprehensive answer that includes:

1. DIRECT ANSWER: A clear, specific answer to the user's question
2. ACTIONABLE RECOMMENDATIONS: 3-5 specific, implementable recommendations
3. PRIORITY LEVEL: High, Medium, or Low priority
4. CATEGORY: The main optimization category (e.g., "Content Optimization", "Technical SEO", "Authority Building")
5. FOLLOW-UP QUESTIONS: 2-3 related questions the user might want to ask

Format your response as JSON:
{
  "answer": "Your direct answer here",
  "recommendations": ["Recommendation 1", "Recommendation 2", "Recommendation 3"],
  "priority": "high|medium|low",
  "category": "Category name",
  "followUpQuestions": ["Question 1", "Question 2", "Question 3"]
}

Focus on practical, actionable advice that can be implemented immediately. Consider the user's context if provided.
`;
  },

  /**
   * Parse Gemini response into structured format
   */
  parseResponse(text: string, originalQuestion: string): QAResponse {
    try {
      // Try to extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          answer: parsed.answer || this.getDefaultAnswer(originalQuestion),
          recommendations: parsed.recommendations || [],
          priority: parsed.priority || 'medium',
          category: parsed.category || 'General Optimization',
          followUpQuestions: parsed.followUpQuestions || []
        };
      }
    } catch (error) {
      console.warn('Failed to parse JSON response:', error);
    }

    // Fallback: create structured response from text
    return {
      answer: text.substring(0, 500) + (text.length > 500 ? '...' : ''),
      recommendations: this.extractRecommendations(text),
      priority: 'medium',
      category: 'General Optimization',
      followUpQuestions: this.generateFollowUpQuestions(originalQuestion)
    };
  },

  /**
   * Extract recommendations from text response
   */
  extractRecommendations(text: string): string[] {
    const recommendations: string[] = [];
    const lines = text.split('\n');
    
    for (const line of lines) {
      if (line.match(/^\d+\.|^[-*]|^•/)) {
        const cleanLine = line.replace(/^\d+\.\s*|^[-*•]\s*/, '').trim();
        if (cleanLine.length > 10) {
          recommendations.push(cleanLine);
        }
      }
    }
    
    return recommendations.slice(0, 5); // Limit to 5 recommendations
  },

  /**
   * Generate follow-up questions based on original question
   */
  generateFollowUpQuestions(originalQuestion: string): string[] {
    const followUps: string[] = [];
    
    if (originalQuestion.toLowerCase().includes('chatgpt')) {
      followUps.push('How can I optimize for other AI search engines like Perplexity?');
      followUps.push('What content formats work best for AI search?');
    } else if (originalQuestion.toLowerCase().includes('content')) {
      followUps.push('How can I improve my website\'s technical SEO for AI?');
      followUps.push('What structured data should I implement?');
    } else if (originalQuestion.toLowerCase().includes('rank')) {
      followUps.push('How can I build authority signals for AI search?');
      followUps.push('What metrics should I track for LLM optimization?');
    } else {
      followUps.push('How can I optimize my content for conversational queries?');
      followUps.push('What technical factors affect LLM search visibility?');
    }
    
    return followUps;
  },

  /**
   * Get default answer for common questions
   */
  getDefaultAnswer(question: string): string {
    const lowerQuestion = question.toLowerCase();
    
    if (lowerQuestion.includes('chatgpt') || lowerQuestion.includes('ai search')) {
      return 'To optimize for AI search engines like ChatGPT, focus on creating comprehensive, well-structured content with clear headings, detailed explanations, and authoritative information. Implement structured data markup and ensure your content answers common questions in your industry.';
    } else if (lowerQuestion.includes('content')) {
      return 'Optimize your content for LLM search by writing in a clear, conversational tone, using proper heading structure, and including comprehensive information that thoroughly covers topics. Add FAQ sections and ensure your content directly answers user questions.';
    } else if (lowerQuestion.includes('technical')) {
      return 'Technical optimization for LLM search includes implementing Schema.org markup, ensuring fast page load speeds, optimizing for mobile devices, and creating a clear site structure with logical navigation.';
    } else {
      return 'LLM search optimization involves creating high-quality, comprehensive content that AI systems can easily understand and reference. Focus on authority, clarity, and thorough coverage of topics relevant to your audience.';
    }
  },

  /**
   * Get fallback response when API fails
   */
  getFallbackResponse(question: string): QAResponse {
    return {
      answer: this.getDefaultAnswer(question),
      recommendations: [
        'Implement structured data markup (Schema.org)',
        'Create comprehensive FAQ sections',
        'Optimize content for conversational queries',
        'Build authority through quality backlinks',
        'Ensure fast page load speeds'
      ],
      priority: 'medium',
      category: 'General Optimization',
      followUpQuestions: [
        'How can I measure my LLM search performance?',
        'What are the most important LLM optimization factors?',
        'How often should I update my content for AI search?'
      ]
    };
  },

  /**
   * Get pre-defined common questions
   */
  getPredefinedQuestions(): string[] {
    return [
      'How can my website rank higher in ChatGPT?',
      'What\'s the best way to optimize for Perplexity search?',
      'How do I improve my LLM visibility?',
      'What makes content AI-friendly?',
      'How can I optimize for conversational queries?',
      'What structured data should I implement for AI search?',
      'How do I build authority signals for LLM search?',
      'What content formats work best for AI search engines?',
      'How can I measure my LLM search performance?',
      'What are the most important LLM optimization factors?',
      'How can I optimize my content for AI training data?',
      'What\'s the difference between traditional SEO and LLM optimization?',
      'How do I create content that AI systems can easily understand?',
      'What role does E-A-T play in LLM search optimization?',
      'How can I improve my website\'s authority for AI search?',
      'What technical factors affect LLM search visibility?',
      'How do I optimize for voice search and AI assistants?',
      'What content structure works best for AI search engines?',
      'How can I track my performance in AI search results?',
      'What are the best practices for LLM search optimization?'
    ];
  }
};
