export interface DetailedSuggestion {
  id: string;
  issueId: string;
  category: string;
  title: string;
  explanation: string;
  stepByStepFix: string[];
  codeExample?: string;
  contentExample?: string;
  priority: 'high' | 'medium' | 'low';
  estimatedImpact: string;
  timeToImplement: string;
}

export const seoSuggestionsService = {
  generateDetailedSuggestions(issues: any[], websiteUrl?: string): DetailedSuggestion[] {
    const suggestions: DetailedSuggestion[] = [];

    issues.forEach(issue => {
      const suggestion = this.createSuggestionForIssue(issue, websiteUrl);
      if (suggestion) {
        suggestions.push(suggestion);
      }
    });

    return suggestions;
  },

  createSuggestionForIssue(issue: any, websiteUrl?: string): DetailedSuggestion | null {
    const suggestionTemplates = {
      'meta-tags': {
        'Missing Meta Description': {
          title: 'Add Optimized Meta Description',
          explanation: 'Meta descriptions are crucial for SEO as they appear in search results and directly impact click-through rates. Google uses them to understand page content and may display them as snippets. Pages without meta descriptions miss opportunities to attract users and may have lower rankings.',
          stepByStepFix: [
            '1. Identify the main topic and target keywords for your page',
            '2. Write a compelling description between 150-160 characters',
            '3. Include your primary keyword naturally in the description',
            '4. Add a call-to-action to encourage clicks',
            '5. Place the meta description tag in the <head> section of your HTML'
          ],
          codeExample: this.generateWebsiteSpecificMetaDescription(websiteUrl),
          priority: 'high' as const,
          estimatedImpact: 'High - Can improve click-through rates by 20-30%',
          timeToImplement: '5-10 minutes'
        },
        'Missing Title Tag': {
          title: 'Add Optimized Title Tag',
          explanation: 'Title tags are one of the most important SEO ranking factors. They tell search engines what your page is about and appear as clickable headlines in search results. Missing or poor title tags significantly hurt your search visibility.',
          stepByStepFix: [
            '1. Research your primary target keyword for the page',
            '2. Create a title that includes the keyword near the beginning',
            '3. Keep the title between 50-60 characters to avoid truncation',
            '4. Make it compelling and descriptive for users',
            '5. Ensure each page has a unique title tag'
          ],
          codeExample: this.generateWebsiteSpecificTitle(websiteUrl),
          priority: 'high' as const,
          estimatedImpact: 'Very High - Critical for search rankings',
          timeToImplement: '5-10 minutes'
        },
        'Missing Viewport Meta Tag': {
          title: 'Add Mobile Viewport Meta Tag',
          explanation: 'The viewport meta tag is essential for mobile SEO. Google uses mobile-first indexing, meaning it primarily uses the mobile version of your site for ranking. Without proper viewport configuration, your site may not display correctly on mobile devices, hurting both user experience and rankings.',
          stepByStepFix: [
            '1. Add the viewport meta tag to the <head> section',
            '2. Use the standard responsive viewport configuration',
            '3. Test your site on various mobile devices',
            '4. Ensure content scales properly across screen sizes',
            '5. Verify mobile-friendliness using Google\'s Mobile-Friendly Test'
          ],
          codeExample: `<meta name="viewport" content="width=device-width, initial-scale=1.0">`,
          priority: 'high' as const,
          estimatedImpact: 'High - Essential for mobile SEO',
          timeToImplement: '2-5 minutes'
        }
      },
      'performance': {
        'Slow Page Load Speed': {
          title: 'Optimize Page Loading Performance',
          explanation: 'Page speed is a direct Google ranking factor and crucial for user experience. Slow-loading pages have higher bounce rates, lower conversion rates, and poor search rankings. Google recommends pages load in under 3 seconds for optimal performance.',
          stepByStepFix: [
            '1. Compress and optimize all images (use WebP format when possible)',
            '2. Minify CSS, JavaScript, and HTML files',
            '3. Enable browser caching with proper cache headers',
            '4. Use a Content Delivery Network (CDN) for faster content delivery',
            '5. Eliminate render-blocking resources by deferring non-critical CSS/JS',
            '6. Optimize server response time and database queries'
          ],
          codeExample: `<!-- Image Optimization -->
<img src="hero-image.webp" alt="SEO Analysis Dashboard" loading="lazy" width="800" height="400">

<!-- CSS Optimization -->
<link rel="preload" href="critical.css" as="style">
<link rel="stylesheet" href="styles.css" media="print" onload="this.media='all'">

<!-- JavaScript Optimization -->
<script defer src="analytics.js"></script>

<!-- Resource Hints -->
<link rel="dns-prefetch" href="//fonts.googleapis.com">
<link rel="preconnect" href="https://api.example.com" crossorigin>`,
          priority: 'high' as const,
          estimatedImpact: 'Very High - Affects rankings and user experience',
          timeToImplement: '2-4 hours'
        },
        'Large Cumulative Layout Shift': {
          title: 'Fix Layout Stability Issues',
          explanation: 'Cumulative Layout Shift (CLS) measures visual stability. High CLS scores indicate elements moving unexpectedly during page load, creating poor user experience. Google considers CLS a Core Web Vital and uses it for ranking.',
          stepByStepFix: [
            '1. Add explicit width and height attributes to images and videos',
            '2. Reserve space for ads and dynamic content',
            '3. Avoid inserting content above existing content',
            '4. Use CSS aspect-ratio for responsive media',
            '5. Preload custom fonts to prevent font swap layout shifts'
          ],
          codeExample: `<!-- Prevent image layout shifts -->
<img src="image.jpg" alt="Description" width="800" height="600" style="aspect-ratio: 800/600;">

<!-- Reserve space for dynamic content -->
<div class="ad-container" style="min-height: 250px;">
  <!-- Ad content loads here -->
</div>

<!-- Font loading optimization -->
<link rel="preload" href="font.woff2" as="font" type="font/woff2" crossorigin>`,
          priority: 'medium' as const,
          estimatedImpact: 'Medium - Improves user experience and Core Web Vitals',
          timeToImplement: '1-3 hours'
        }
      },
      'keywords': {
        'Low Keyword Density': {
          title: 'Optimize Keyword Usage and Density',
          explanation: 'Proper keyword usage helps search engines understand your content topic and relevance. Low keyword density may indicate your content doesn\'t sufficiently cover the target topic, while optimal density (1-3%) signals topical relevance without keyword stuffing.',
          stepByStepFix: [
            '1. Identify your primary and secondary target keywords',
            '2. Include the primary keyword in the first paragraph',
            '3. Use keywords naturally in headings (H1, H2, H3)',
            '4. Distribute keywords throughout the content maintaining 1-3% density',
            '5. Use semantic variations and related terms (LSI keywords)',
            '6. Ensure keywords appear in image alt text and meta tags'
          ],
          contentExample: `Original: "Our tool helps websites perform better in search results."

Optimized: "Our SEO analysis tool helps websites improve their search engine rankings through comprehensive audits. The SEO optimizer identifies technical issues, analyzes keyword performance, and provides actionable recommendations to boost your site's visibility in search results."`,
          priority: 'medium' as const,
          estimatedImpact: 'Medium - Improves topical relevance and rankings',
          timeToImplement: '30-60 minutes'
        },
        'Missing Keywords in Headings': {
          title: 'Optimize Heading Structure with Target Keywords',
          explanation: 'Headings (H1-H6) are important SEO signals that help search engines understand content hierarchy and topic focus. Including target keywords in headings, especially H1 and H2 tags, significantly improves topical relevance and search rankings.',
          stepByStepFix: [
            '1. Ensure your page has exactly one H1 tag with the primary keyword',
            '2. Use H2 tags for main sections, including secondary keywords',
            '3. Structure H3-H6 tags hierarchically for subsections',
            '4. Keep headings descriptive and user-friendly',
            '5. Avoid keyword stuffing in headings',
            '6. Use heading tags for structure, not just styling'
          ],
          codeExample: `<!-- Optimized heading structure -->
<h1>AI-Powered SEO Analysis Tool for Website Optimization</h1>

<h2>Comprehensive SEO Audit Features</h2>
<h3>Technical SEO Analysis</h3>
<h3>Keyword Performance Tracking</h3>

<h2>How Our SEO Optimizer Improves Rankings</h2>
<h3>Automated Issue Detection</h3>
<h3>Actionable Optimization Recommendations</h3>`,
          priority: 'medium' as const,
          estimatedImpact: 'Medium - Improves content structure and keyword relevance',
          timeToImplement: '15-30 minutes'
        }
      },
      'accessibility': {
        'Missing Alt Text': {
          title: 'Add Descriptive Alt Text to Images',
          explanation: 'Alt text is crucial for both accessibility and SEO. It helps screen readers describe images to visually impaired users and provides context to search engines about image content. Missing alt text is a missed opportunity for keyword optimization and accessibility compliance.',
          stepByStepFix: [
            '1. Identify all images missing alt attributes',
            '2. Write descriptive alt text that explains the image content',
            '3. Include relevant keywords naturally when appropriate',
            '4. Keep alt text concise but descriptive (125 characters or less)',
            '5. Use empty alt="" for decorative images',
            '6. Avoid phrases like "image of" or "picture of"'
          ],
          codeExample: `<!-- Poor alt text -->
<img src="chart.jpg" alt="chart">

<!-- Optimized alt text -->
<img src="seo-performance-chart.jpg" alt="SEO performance improvement chart showing 40% increase in organic traffic over 6 months">

<!-- Decorative image -->
<img src="decoration.jpg" alt="" role="presentation">`,
          priority: 'medium' as const,
          estimatedImpact: 'Medium - Improves accessibility and image SEO',
          timeToImplement: '20-45 minutes'
        }
      },
      'technical': {
        'Missing Structured Data': {
          title: 'Implement Schema.org Structured Data',
          explanation: 'Structured data helps search engines understand your content better and can enable rich snippets in search results. This can significantly improve click-through rates and visibility. Missing structured data means you\'re not taking advantage of enhanced search features.',
          stepByStepFix: [
            '1. Identify the most relevant schema types for your content (Article, Organization, Product, etc.)',
            '2. Use Google\'s Structured Data Markup Helper to generate code',
            '3. Add JSON-LD structured data to your page head',
            '4. Test implementation with Google\'s Rich Results Test',
            '5. Monitor performance in Google Search Console',
            '6. Update structured data when content changes'
          ],
          codeExample: this.generateWebsiteSpecificStructuredData(websiteUrl),
          priority: 'medium' as const,
          estimatedImpact: 'Medium - Enables rich snippets and better search understanding',
          timeToImplement: '30-60 minutes'
        },
        'Missing Robots.txt': {
          title: 'Create and Optimize Robots.txt File',
          explanation: 'Robots.txt tells search engines which pages to crawl and index. A missing or poorly configured robots.txt can lead to crawl budget waste, indexation of unwanted pages, or blocking of important content. Proper robots.txt optimization is essential for technical SEO.',
          stepByStepFix: [
            '1. Create a robots.txt file in your website root directory',
            '2. Allow crawling of important pages and directories',
            '3. Disallow crawling of admin, private, or duplicate content',
            '4. Include your XML sitemap location',
            '5. Test robots.txt with Google Search Console',
            '6. Monitor crawl errors and adjust as needed'
          ],
          codeExample: `# Robots.txt for SEO Optimizer
User-agent: *
Allow: /
Disallow: /admin/
Disallow: /private/
Disallow: /api/
Disallow: /*?utm_*

# XML Sitemap location
Sitemap: https://yourwebsite.com/sitemap.xml

# Crawl delay (optional)
Crawl-delay: 1`,
          priority: 'low' as const,
          estimatedImpact: 'Low-Medium - Improves crawl efficiency',
          timeToImplement: '10-20 minutes'
        }
      }
    };

    const categoryTemplates = suggestionTemplates[issue.category as keyof typeof suggestionTemplates];
    if (!categoryTemplates) return null;

    const template = categoryTemplates[issue.title as keyof typeof categoryTemplates];
    if (!template) {
      // Return a generic suggestion if no specific template exists
      return this.createGenericSuggestion(issue);
    }

    return {
      id: `suggestion-${issue.id}`,
      issueId: issue.id,
      category: issue.category,
      title: template.title,
      explanation: template.explanation,
      stepByStepFix: template.stepByStepFix,
      codeExample: template.codeExample,
      contentExample: template.contentExample,
      priority: template.priority,
      estimatedImpact: template.estimatedImpact,
      timeToImplement: template.timeToImplement
    };
  },

  /**
   * Generate website-specific meta description
   */
  generateWebsiteSpecificMetaDescription(websiteUrl?: string): string {
    if (!websiteUrl) {
      return `<meta name="description" content="Comprehensive SEO analysis tools powered by AI. Get instant website audits, keyword insights, and actionable recommendations to boost your search rankings and organic traffic.">`;
    }

    try {
      const domain = new URL(websiteUrl).hostname;
      const siteName = domain.split('.')[0].replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      
      return `<meta name="description" content="Welcome to ${siteName} - your trusted source for professional services and solutions. Visit ${domain} to discover our comprehensive offerings and expert guidance tailored to your needs.">`;
    } catch {
      return `<meta name="description" content="Professional services and expert solutions. Discover comprehensive offerings tailored to your specific needs and requirements.">`;
    }
  },

  /**
   * Generate website-specific title tag
   */
  generateWebsiteSpecificTitle(websiteUrl?: string): string {
    if (!websiteUrl) {
      return `<title>AI SEO Analyzer - Free Website Audit & Optimization Tool | YourBrand</title>`;
    }

    try {
      const domain = new URL(websiteUrl).hostname;
      const siteName = domain.split('.')[0].replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      
      return `<title>${siteName} - Professional Services & Expert Solutions | ${domain}</title>`;
    } catch {
      return `<title>Professional Services & Expert Solutions | Your Trusted Partner</title>`;
    }
  },

  /**
   * Generate website-specific structured data
   */
  generateWebsiteSpecificStructuredData(websiteUrl?: string): string {
    if (!websiteUrl) {
      return `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Professional Services",
  "description": "Expert solutions and comprehensive services"
}
</script>`;
    }

    try {
      const domain = new URL(websiteUrl).hostname;
      const siteName = domain.split('.')[0].replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      
      return `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization", 
  "name": "${siteName}",
  "url": "${websiteUrl}",
  "description": "Professional ${siteName} services and expert solutions available at ${domain}"
}
</script>`;
    } catch {
      return `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Professional Services",
  "description": "Expert solutions and comprehensive services"
}
</script>`;
    }
  },

  createGenericSuggestion(issue: any): DetailedSuggestion {
    return {
      id: `suggestion-${issue.id}`,
      issueId: issue.id,
      category: issue.category,
      title: `Fix ${issue.title}`,
      explanation: `This ${issue.category} issue can impact your SEO performance. ${issue.description}`,
      stepByStepFix: [
        '1. Review the specific issue details',
        '2. Research best practices for this type of optimization',
        '3. Implement the necessary changes',
        '4. Test the changes thoroughly',
        '5. Monitor the impact on your SEO performance'
      ],
      priority: issue.severity === 'critical' ? 'high' : issue.severity === 'warning' ? 'medium' : 'low',
      estimatedImpact: 'Varies based on implementation quality',
      timeToImplement: '30-60 minutes'
    };
  }
};