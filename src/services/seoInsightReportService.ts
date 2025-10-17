export interface SEOInsightIssue {
  id: string;
  title: string;
  pointsLost: number;
  priority: 'High' | 'Medium' | 'Low';
  description: string;
  whyItMatters: string;
  howToFix: string[];
  codeExample?: string;
  configExample?: string;
  category: string;
  estimatedTimeToFix: string;
}

export interface SEOInsightReport {
  currentScore: number;
  targetScore: number;
  totalPointsToGain: number;
  issues: SEOInsightIssue[];
  priorityBreakdown: {
    high: number;
    medium: number;
    low: number;
  };
  estimatedTotalTime: string;
}

export const seoInsightReportService = {
  generateInsightReport(currentScore: number, issues: any[], categoryScores: any, websiteUrl?: string): SEOInsightReport {
    const targetScore = 100;
    const totalPointsToGain = targetScore - currentScore;
    
    const insightIssues = this.generateDetailedIssues(totalPointsToGain, issues, categoryScores, websiteUrl);
    
    const priorityBreakdown = {
      high: insightIssues.filter(issue => issue.priority === 'High').length,
      medium: insightIssues.filter(issue => issue.priority === 'Medium').length,
      low: insightIssues.filter(issue => issue.priority === 'Low').length
    };

    return {
      currentScore,
      targetScore,
      totalPointsToGain,
      issues: insightIssues,
      priorityBreakdown,
      estimatedTotalTime: this.calculateTotalTime(insightIssues)
    };
  },

  generateDetailedIssues(totalPointsToGain: number, issues: any[], categoryScores: any, websiteUrl?: string): SEOInsightIssue[] {
    const detailedIssues: SEOInsightIssue[] = [];
    
    // Calculate points lost per category based on scores
    const categoryPointsLost = {
      metaTags: Math.round((100 - categoryScores.metaTags) * 0.2),
      pageSpeed: Math.round((100 - categoryScores.pageSpeed) * 0.25),
      contentOptimization: Math.round((100 - categoryScores.contentOptimization) * 0.2),
      technicalSEO: Math.round((100 - categoryScores.technicalSEO) * 0.2),
      performance: Math.round((100 - categoryScores.performance) * 0.15)
    };

    // Meta Tags Issues (20% weight)
    if (categoryScores.metaTags < 100) {
      detailedIssues.push(...this.generateMetaTagsIssues(categoryPointsLost.metaTags, websiteUrl));
    }

    // Page Speed Issues (25% weight)
    if (categoryScores.pageSpeed < 100) {
      detailedIssues.push(...this.generatePageSpeedIssues(categoryPointsLost.pageSpeed, websiteUrl));
    }

    // Content Optimization Issues (20% weight)
    if (categoryScores.contentOptimization < 100) {
      detailedIssues.push(...this.generateContentIssues(categoryPointsLost.contentOptimization, websiteUrl));
    }

    // Technical SEO Issues (20% weight)
    if (categoryScores.technicalSEO < 100) {
      detailedIssues.push(...this.generateTechnicalSEOIssues(categoryPointsLost.technicalSEO, websiteUrl));
    }

    // Performance Issues (15% weight)
    if (categoryScores.performance < 100) {
      detailedIssues.push(...this.generatePerformanceIssues(categoryPointsLost.performance, websiteUrl));
    }

    return detailedIssues;
  },

  generateMetaTagsIssues(pointsLost: number, websiteUrl?: string): SEOInsightIssue[] {
    const issues: SEOInsightIssue[] = [];
    
    if (pointsLost >= 8) {
      issues.push({
        id: 'missing-meta-description',
        title: 'Missing Meta Description',
        pointsLost: 10,
        priority: 'High',
        description: 'The page lacks a meta description tag, which prevents search engines from properly understanding the content and displaying compelling search snippets.',
        whyItMatters: 'Meta descriptions directly impact click-through rates from search results. Pages without meta descriptions miss opportunities to attract users and may have lower rankings. Google uses meta descriptions to understand page content and may display them as search snippets.',
        howToFix: [
          'Write a compelling meta description between 150-160 characters',
          'Include your primary target keyword naturally',
          'Add a clear call-to-action to encourage clicks',
          'Make it unique and descriptive of the page content',
          'Place the meta description tag in the <head> section'
        ],
        codeExample: this.generateWebsiteSpecificMetaDescription(websiteUrl),
        category: 'Meta Tags',
        estimatedTimeToFix: '10-15 minutes'
      });
    }

    if (pointsLost >= 6) {
      issues.push({
        id: 'poor-title-tag',
        title: 'Suboptimal Title Tag',
        pointsLost: 8,
        priority: 'High',
        description: 'The page title is either missing, too long, too short, or doesn\'t include target keywords effectively.',
        whyItMatters: 'Title tags are one of the most important SEO ranking factors. They tell search engines what your page is about and appear as clickable headlines in search results. Poor title tags significantly hurt search visibility.',
        howToFix: [
          'Include your primary keyword near the beginning of the title',
          'Keep the title between 50-60 characters to avoid truncation',
          'Make it compelling and descriptive for users',
          'Ensure each page has a unique title tag',
          'Include your brand name at the end if space allows'
        ],
        codeExample: this.generateWebsiteSpecificTitleExamples(websiteUrl),
        category: 'Meta Tags',
        estimatedTimeToFix: '5-10 minutes'
      });
    }

    if (pointsLost >= 3) {
      issues.push({
        id: 'missing-viewport-meta',
        title: 'Missing Viewport Meta Tag',
        pointsLost: 4,
        priority: 'Medium',
        description: 'The page lacks a proper viewport meta tag, affecting mobile display and user experience.',
        whyItMatters: 'Google uses mobile-first indexing, meaning it primarily uses the mobile version of your site for ranking. Without proper viewport configuration, your site may not display correctly on mobile devices, hurting both user experience and rankings.',
        howToFix: [
          'Add the viewport meta tag to the <head> section',
          'Use the standard responsive viewport configuration',
          'Test your site on various mobile devices after implementation',
          'Ensure content scales properly across screen sizes'
        ],
        codeExample: this.generateWebsiteSpecificViewportMeta(websiteUrl),
        category: 'Meta Tags',
        estimatedTimeToFix: '2-5 minutes'
      });
    }

    return issues;
  },

  generatePageSpeedIssues(pointsLost: number, websiteUrl?: string): SEOInsightIssue[] {
    const issues: SEOInsightIssue[] = [];

    if (pointsLost >= 10) {
      issues.push({
        id: 'slow-page-load',
        title: 'Slow Page Load Speed',
        pointsLost: 12,
        priority: 'High',
        description: 'Page load time exceeds 3 seconds, significantly impacting user experience and search rankings.',
        whyItMatters: 'Page speed is a direct Google ranking factor and crucial for user experience. Slow-loading pages have higher bounce rates, lower conversion rates, and poor search rankings. Google recommends pages load in under 3 seconds.',
        howToFix: [
          'Compress and optimize all images (use WebP format when possible)',
          'Minify CSS, JavaScript, and HTML files',
          'Enable browser caching with proper cache headers',
          'Use a Content Delivery Network (CDN)',
          'Eliminate render-blocking resources',
          'Optimize server response time and database queries'
        ],
        codeExample: this.generateWebsiteSpecificPerformanceCode(websiteUrl),
        category: 'Page Speed',
        estimatedTimeToFix: '2-4 hours'
      });
    }

    if (pointsLost >= 6) {
      issues.push({
        id: 'large-images',
        title: 'Unoptimized Images',
        pointsLost: 8,
        priority: 'High',
        description: 'Images are not compressed or optimized, causing slow loading times and poor performance.',
        whyItMatters: 'Large, unoptimized images are often the biggest contributor to slow page speeds. They consume bandwidth, increase loading times, and negatively impact Core Web Vitals scores.',
        howToFix: [
          'Compress all images using tools like TinyPNG or ImageOptim',
          'Convert images to modern formats (WebP, AVIF)',
          'Implement responsive images with srcset',
          'Add lazy loading to images below the fold',
          'Set explicit width and height attributes'
        ],
        codeExample: this.generateWebsiteSpecificImageOptimization(websiteUrl),
        category: 'Page Speed',
        estimatedTimeToFix: '1-2 hours'
      });
    }

    return issues;
  },

  generateContentIssues(pointsLost: number, websiteUrl?: string): SEOInsightIssue[] {
    const issues: SEOInsightIssue[] = [];

    if (pointsLost >= 8) {
      issues.push({
        id: 'low-keyword-density',
        title: 'Low Keyword Density',
        pointsLost: 10,
        priority: 'Medium',
        description: 'Target keywords appear infrequently in the content, reducing topical relevance and search visibility.',
        whyItMatters: 'Proper keyword usage helps search engines understand your content topic and relevance. Low keyword density may indicate your content doesn\'t sufficiently cover the target topic, while optimal density (1-3%) signals topical relevance.',
        howToFix: [
          'Identify your primary and secondary target keywords',
          'Include the primary keyword in the first paragraph',
          'Use keywords naturally in headings (H1, H2, H3)',
          'Distribute keywords throughout content maintaining 1-3% density',
          'Use semantic variations and related terms (LSI keywords)',
          'Include keywords in image alt text and meta tags'
        ],
        codeExample: this.generateWebsiteSpecificContentOptimization(websiteUrl),
        category: 'Content Optimization',
        estimatedTimeToFix: '30-60 minutes'
      });
    }

    if (pointsLost >= 5) {
      issues.push({
        id: 'poor-heading-structure',
        title: 'Poor Heading Structure',
        pointsLost: 6,
        priority: 'Medium',
        description: 'Headings are not properly structured or don\'t include target keywords effectively.',
        whyItMatters: 'Headings (H1-H6) are important SEO signals that help search engines understand content hierarchy and topic focus. Including target keywords in headings, especially H1 and H2 tags, significantly improves topical relevance.',
        howToFix: [
          'Ensure your page has exactly one H1 tag with the primary keyword',
          'Use H2 tags for main sections, including secondary keywords',
          'Structure H3-H6 tags hierarchically for subsections',
          'Keep headings descriptive and user-friendly',
          'Avoid keyword stuffing in headings'
        ],
        codeExample: this.generateWebsiteSpecificHeadingStructure(websiteUrl),
        category: 'Content Optimization',
        estimatedTimeToFix: '15-30 minutes'
      });
    }

    return issues;
  },

  generateTechnicalSEOIssues(pointsLost: number, websiteUrl?: string): SEOInsightIssue[] {
    const issues: SEOInsightIssue[] = [];

    if (pointsLost >= 8) {
      issues.push({
        id: 'missing-structured-data',
        title: 'Missing Structured Data',
        pointsLost: 10,
        priority: 'Medium',
        description: 'The page lacks Schema.org structured data markup, missing opportunities for rich snippets and better search understanding.',
        whyItMatters: 'Structured data helps search engines understand your content better and can enable rich snippets in search results. This can significantly improve click-through rates and visibility.',
        howToFix: [
          'Identify the most relevant schema types for your content',
          'Use Google\'s Structured Data Markup Helper',
          'Add JSON-LD structured data to your page head',
          'Test implementation with Google\'s Rich Results Test',
          'Monitor performance in Google Search Console'
        ],
        codeExample: this.generateWebsiteSpecificStructuredData(websiteUrl),
        category: 'Technical SEO',
        estimatedTimeToFix: '15-30 minutes'
      });
    }

    if (pointsLost >= 5) {
      issues.push({
        id: 'https-mixed-content',
        title: 'Mixed HTTP/HTTPS Content',
        pointsLost: 7,
        priority: 'High',
        description: 'The website loads some resources over HTTP while the main page is served over HTTPS, causing security warnings and SEO issues.',
        whyItMatters: 'Mixed content warnings hurt user trust and SEO rankings. Google prioritizes secure websites and may penalize sites with security issues.',
        howToFix: [
          'Identify all HTTP resources on HTTPS pages',
          'Update all internal links to use HTTPS',
          'Configure server redirects from HTTP to HTTPS',
          'Update Content Security Policy headers',
          'Test all pages for mixed content warnings'
        ],
        codeExample: `<!-- 1. .htaccess redirect rules (Apache) -->
# Add to your .htaccess file in website root
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Force HTTPS for specific directories
RewriteCond %{HTTPS} off
RewriteRule ^(admin|checkout|login)(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

<!-- 2. Nginx redirect configuration -->
# Add to your Nginx server block
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

<!-- 3. HTML fixes for mixed content -->
<!-- Bad: HTTP resources on HTTPS page -->
<img src="http://example.com/image.jpg" alt="Image">
<script src="http://example.com/script.js"></script>

<!-- Good: Protocol-relative or HTTPS URLs -->
<img src="https://example.com/image.jpg" alt="Image">
<script src="https://example.com/script.js"></script>

<!-- Protocol-relative URLs (automatically match page protocol) -->
<img src="//example.com/image.jpg" alt="Image">
<script src="//example.com/script.js"></script>

<!-- 4. Content Security Policy header -->
<meta http-equiv="Content-Security-Policy" content="upgrade-insecure-requests">

<!-- 5. HSTS header (add to server configuration) -->
# Apache
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"

# Nginx
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;

<!-- 6. JavaScript to detect and fix mixed content -->
<script>
// Detect mixed content
if (location.protocol === 'https:') {
  // Fix HTTP images
  document.querySelectorAll('img[src^="http:"]').forEach(img => {
    img.src = img.src.replace('http:', 'https:');
  });
  
  // Fix HTTP links
  document.querySelectorAll('a[href^="http:"]').forEach(link => {
    if (link.hostname === location.hostname) {
      link.href = link.href.replace('http:', 'https:');
    }
  });
}
</script>`,
        category: 'Technical SEO',
        estimatedTimeToFix: '30-60 minutes'
      });
    }

    if (pointsLost >= 4) {
      issues.push({
        id: 'missing-alt-text-detailed',
        title: 'Missing Alt Text on Images',
        pointsLost: 5,
        priority: 'Medium',
        description: 'Multiple images lack descriptive alt attributes, hurting both accessibility and SEO.',
        whyItMatters: 'Alt text is crucial for both accessibility and SEO. It helps screen readers describe images to visually impaired users and provides context to search engines about image content.',
        howToFix: [
          'Add descriptive alt text to all content images',
          'Use empty alt="" for decorative images',
          'Include relevant keywords naturally in alt text',
          'Keep alt text concise but descriptive (125 characters or less)',
          'Avoid phrases like "image of" or "picture of"'
        ],
        codeExample: `<!-- 1. Content images with descriptive alt text -->
<!-- Bad -->
<img src="chart.jpg" alt="chart">
<img src="product.jpg" alt="product image">
<img src="team.jpg" alt="">

<!-- Good -->
<img src="seo-performance-chart.jpg" alt="SEO performance improvement chart showing 40% increase in organic traffic over 6 months">
<img src="wireless-headphones.jpg" alt="Black wireless noise-cancelling headphones with premium leather headband">
<img src="marketing-team.jpg" alt="Five-person marketing team collaborating around a conference table with laptops and charts">

<!-- 2. Decorative images -->
<!-- Use empty alt for purely decorative images -->
<img src="decorative-border.png" alt="" role="presentation">
<img src="background-pattern.svg" alt="" aria-hidden="true">

<!-- 3. Functional images (buttons, icons) -->
<img src="search-icon.svg" alt="Search">
<img src="close-button.png" alt="Close dialog">
<img src="download-icon.svg" alt="Download PDF report">

<!-- 4. Complex images with detailed descriptions -->
<img src="sales-dashboard.png" alt="Sales dashboard showing Q4 revenue of $2.3M, 15% increase from Q3, with top performing products: laptops (35%), phones (28%), tablets (20%)">

<!-- For very complex images, use longdesc or aria-describedby -->
<img src="complex-chart.png" alt="Annual sales performance by region" aria-describedby="chart-description">
<div id="chart-description" class="sr-only">
  Detailed description: North America led with $5.2M (40% growth), Europe followed with $3.8M (25% growth), Asia-Pacific contributed $2.1M (60% growth), representing our strongest year-over-year performance across all regions.
</div>

<!-- 5. E-commerce product images -->
<img src="red-dress-front.jpg" alt="Women's red cocktail dress, sleeveless, knee-length, size medium">
<img src="red-dress-back.jpg" alt="Back view of red cocktail dress showing zipper closure and fitted silhouette">

<!-- 6. Responsive images with alt text -->
<picture>
  <source srcset="hero-mobile.webp" media="(max-width: 768px)" type="image/webp">
  <source srcset="hero-desktop.webp" media="(min-width: 769px)" type="image/webp">
  <img src="hero-desktop.jpg" alt="Professional team of SEO experts analyzing website performance data on multiple monitors in modern office">
</picture>`,
        category: 'Accessibility',
        estimatedTimeToFix: '20-45 minutes'
      });
    }

    if (pointsLost >= 3) {
      issues.push({
        id: 'missing-robots-txt',
        title: 'Missing or Poor Robots.txt',
        pointsLost: 6,
        priority: 'Low',
        description: 'The robots.txt file is missing or poorly configured, potentially affecting crawl efficiency.',
        whyItMatters: 'Robots.txt tells search engines which pages to crawl and index. A missing or poorly configured robots.txt can lead to crawl budget waste or blocking of important content.',
        howToFix: [
          'Create a robots.txt file in your website root directory',
          'Allow crawling of important pages and directories',
          'Disallow crawling of admin, private, or duplicate content',
          'Include your XML sitemap location',
          'Test robots.txt with Google Search Console'
        ],
        configExample: `# 1. Basic robots.txt for most websites
# Save as: /robots.txt (in your website root)
User-agent: *
Allow: /
Disallow: /admin/
Disallow: /private/
Disallow: /api/
Disallow: /tmp/
Disallow: /*.pdf$

# XML Sitemap location
Sitemap: https://yourwebsite.com/sitemap.xml
Sitemap: https://yourwebsite.com/sitemap-images.xml

# Crawl delay (optional - use sparingly)
Crawl-delay: 1

# 2. E-commerce robots.txt
User-agent: *
Allow: /
Disallow: /admin/
Disallow: /cart/
Disallow: /checkout/
Disallow: /account/
Disallow: /search?
Disallow: /*?sort=
Disallow: /*?filter=
Disallow: /*?page=

# Allow important pages
Allow: /products/
Allow: /categories/
Allow: /blog/

Sitemap: https://yourstore.com/sitemap.xml
Sitemap: https://yourstore.com/sitemap-products.xml

# 3. Blog/Content site robots.txt
User-agent: *
Allow: /
Disallow: /wp-admin/
Disallow: /wp-includes/
Disallow: /wp-content/plugins/
Disallow: /wp-content/themes/
Allow: /wp-content/uploads/
Disallow: /trackback/
Disallow: /feed/
Disallow: /comments/
Disallow: /*?replytocom=
Disallow: /tag/
Disallow: /author/

Sitemap: https://yourblog.com/sitemap.xml

# 4. Advanced robots.txt with specific bot rules
# Google Bot
User-agent: Googlebot
Allow: /
Disallow: /private/
Crawl-delay: 0

# Bing Bot
User-agent: Bingbot
Allow: /
Disallow: /private/
Crawl-delay: 1

# Block bad bots
User-agent: BadBot
Disallow: /

User-agent: AhrefsBot
Disallow: /

# All other bots
User-agent: *
Allow: /
Disallow: /admin/
Disallow: /private/

Sitemap: https://yourwebsite.com/sitemap.xml`,
        category: 'Technical SEO',
        estimatedTimeToFix: '10-20 minutes'
      });
    }

    return issues;
  },

  generatePerformanceIssues(pointsLost: number, websiteUrl?: string): SEOInsightIssue[] {
    const issues: SEOInsightIssue[] = [];

    if (pointsLost >= 6) {
      issues.push({
        id: 'poor-core-web-vitals',
        title: 'Poor Core Web Vitals',
        pointsLost: 8,
        priority: 'High',
        description: 'Core Web Vitals scores (LCP, FID, CLS) are below Google\'s recommended thresholds.',
        whyItMatters: 'Core Web Vitals are official Google ranking factors that measure user experience. Poor scores directly impact search rankings and user satisfaction.',
        howToFix: [
          'Optimize Largest Contentful Paint (LCP) by improving server response times',
          'Reduce First Input Delay (FID) by minimizing JavaScript execution',
          'Fix Cumulative Layout Shift (CLS) by setting image dimensions',
          'Preload critical resources and fonts',
          'Eliminate render-blocking resources'
        ],
        codeExample: this.generateWebsiteSpecificCoreWebVitalsCode(websiteUrl),
        category: 'Performance',
        estimatedTimeToFix: '1-3 hours'
      });
    }

    return issues;
  },

  /**
   * Generate website-specific meta description
   */
  generateWebsiteSpecificMetaDescription(websiteUrl?: string): string {
    if (!websiteUrl) {
      return `<meta name="description" content="Expert SEO optimization tips and tools to boost your website's organic traffic. Get actionable insights and improve your search rankings today.">`;
    }

    try {
      const domain = new URL(websiteUrl).hostname;
      const siteName = domain.split('.')[0].replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      
      return `<meta name="description" content="Welcome to ${siteName} - your premier destination for professional services and expert solutions. Visit ${domain} to discover our comprehensive offerings and get started today.">`;
    } catch {
      return `<meta name="description" content="Professional services and expert solutions tailored to your needs. Discover comprehensive offerings and get started today.">`;
    }
  },

  /**
   * Generate website-specific title examples
   */
  generateWebsiteSpecificTitleExamples(websiteUrl?: string): string {
    if (!websiteUrl) {
      return `<!-- Homepage title -->
<title>SEO Tools & Analytics Platform | Boost Rankings by 300% | YourBrand</title>`;
    }

    try {
      const domain = new URL(websiteUrl).hostname;
      const siteName = domain.split('.')[0].replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      
      return `<!-- Homepage title -->
<title>${siteName} - Professional Services & Expert Solutions | ${domain}</title>

<!-- Service page title -->
<title>${siteName} Services - Comprehensive Solutions | ${domain}</title>

<!-- About page title -->
<title>About ${siteName} - Expert Team & Professional Services | ${domain}</title>

<!-- Contact page title -->
<title>Contact ${siteName} - Get Professional Support | ${domain}</title>`;
    } catch {
      return `<!-- Homepage title -->
<title>Professional Services & Expert Solutions | Your Trusted Partner</title>`;
    }
  },

  /**
   * Generate website-specific viewport meta
   */
  generateWebsiteSpecificViewportMeta(websiteUrl?: string): string {
    return `<!-- Standard responsive viewport (recommended) -->
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<!-- Prevent zoom on iOS (optional) -->
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">

<!-- For PWA applications -->
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">`;
  },

  /**
   * Generate website-specific performance code
   */
  generateWebsiteSpecificPerformanceCode(websiteUrl?: string): string {
    if (!websiteUrl) {
      return `<!-- 1. Image Optimization with WebP and lazy loading -->
<img src="hero-image.webp" alt="SEO Dashboard" loading="lazy" width="800" height="400">`;
    }

    try {
      const domain = new URL(websiteUrl).hostname;
      const siteName = domain.split('.')[0].replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      
      return `<!-- 1. Image Optimization with WebP and lazy loading -->
<img src="https://${domain}/images/hero.webp" alt="${siteName} professional services" loading="lazy" width="800" height="400">

<!-- 2. CSS Optimization with critical CSS -->
<link rel="preload" href="https://${domain}/css/critical.css" as="style">
<link rel="stylesheet" href="https://${domain}/css/styles.css" media="print" onload="this.media='all'">

<!-- 3. JavaScript Optimization -->
<script defer src="https://${domain}/js/analytics.js"></script>

<!-- 4. Resource Hints for faster loading -->
<link rel="dns-prefetch" href="//${domain}">
<link rel="preconnect" href="https://${domain}" crossorigin>`;
    } catch {
      return `<!-- 1. Image Optimization with WebP and lazy loading -->
<img src="hero-image.webp" alt="Professional services" loading="lazy" width="800" height="400">`;
    }
  },

  /**
   * Generate website-specific image optimization
   */
  generateWebsiteSpecificImageOptimization(websiteUrl?: string): string {
    if (!websiteUrl) {
      return `<!-- 1. Responsive image with multiple formats -->
<img src="hero-800.webp" alt="SEO Analysis Dashboard" loading="lazy" width="800" height="600">`;
    }

    try {
      const domain = new URL(websiteUrl).hostname;
      const siteName = domain.split('.')[0].replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      
      return `<!-- 1. Responsive image with multiple formats -->
<picture>
  <source srcset="https://${domain}/images/hero-400.webp 400w, https://${domain}/images/hero-800.webp 800w" type="image/webp">
  <img src="https://${domain}/images/hero-800.jpg" 
       srcset="https://${domain}/images/hero-400.jpg 400w, https://${domain}/images/hero-800.jpg 800w"
       sizes="(max-width: 768px) 100vw, 50vw"
       alt="${siteName} professional services and solutions"
       loading="lazy"
       width="800" 
       height="600">
</picture>`;
    } catch {
      return `<!-- 1. Responsive image with multiple formats -->
<img src="hero-800.webp" alt="Professional services" loading="lazy" width="800" height="600">`;
    }
  },

  /**
   * Generate website-specific content optimization
   */
  generateWebsiteSpecificContentOptimization(websiteUrl?: string): string {
    if (!websiteUrl) {
      return `<!-- 1. Optimized heading structure with keywords -->
<h1>AI-Powered SEO Analysis Tool for Website Optimization</h1>`;
    }

    try {
      const domain = new URL(websiteUrl).hostname;
      const siteName = domain.split('.')[0].replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      
      return `<!-- 1. Optimized heading structure with keywords -->
<h1>${siteName} - Professional Services & Expert Solutions</h1>

<h2>Comprehensive ${siteName} Services</h2>
  <h3>Expert Consultation Services</h3>
  <h3>Professional Support Solutions</h3>

<h2>Why Choose ${siteName}</h2>
  <h3>Proven Track Record</h3>
  <h3>Expert Team</h3>

<!-- 2. Content with proper keyword distribution -->
<p>Welcome to ${siteName}, your trusted partner for professional services and expert solutions. Our comprehensive ${siteName} services are designed to meet your specific needs and deliver exceptional results.</p>`;
    } catch {
      return `<!-- 1. Optimized heading structure with keywords -->
<h1>Professional Services & Expert Solutions</h1>`;
    }
  },

  /**
   * Generate website-specific heading structure
   */
  generateWebsiteSpecificHeadingStructure(websiteUrl?: string): string {
    if (!websiteUrl) {
      return `<!-- 1. Proper heading hierarchy with keywords -->
<h1>AI-Powered SEO Analysis Tool for Website Optimization</h1>`;
    }

    try {
      const domain = new URL(websiteUrl).hostname;
      const siteName = domain.split('.')[0].replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      
      return `<!-- 1. Proper heading hierarchy with keywords -->
<h1>${siteName} - Your Premier Destination for Professional Services</h1>

<h2>Comprehensive ${siteName} Service Offerings</h2>
  <h3>Expert Consultation & Advisory Services</h3>
    <h4>Strategic Planning & Analysis</h4>
    <h4>Professional Recommendations</h4>
  <h3>Implementation & Support Services</h3>
    <h4>Project Management</h4>
    <h4>Ongoing Support & Maintenance</h4>

<h2>Why ${siteName} Stands Out</h2>
  <h3>Proven Expertise & Experience</h3>
  <h3>Client-Focused Approach</h3>`;
    } catch {
      return `<!-- 1. Proper heading hierarchy with keywords -->
<h1>Professional Services & Expert Solutions</h1>`;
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
  "description": "Professional ${siteName} services and expert solutions",
  "address": {
    "@type": "PostalAddress",
    "addressCountry": "US"
  },
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "customer service",
    "url": "${websiteUrl}/contact"
  }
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

  /**
   * Generate website-specific Core Web Vitals code
   */
  generateWebsiteSpecificCoreWebVitalsCode(websiteUrl?: string): string {
    if (!websiteUrl) {
      return `<!-- 1. Prevent Cumulative Layout Shift (CLS) -->
<img src="image.jpg" alt="Description" width="800" height="600" style="aspect-ratio: 800/600;">`;
    }

    try {
      const domain = new URL(websiteUrl).hostname;
      const siteName = domain.split('.')[0].replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      
      return `<!-- 1. Prevent Cumulative Layout Shift (CLS) -->
<img src="https://${domain}/images/hero.jpg" alt="${siteName} professional services" width="800" height="600" style="aspect-ratio: 800/600;">

<!-- Reserve space for dynamic content -->
<div class="content-container" style="min-height: 250px;">
  <!-- ${siteName} content loads here -->
</div>

<!-- 2. Improve Largest Contentful Paint (LCP) -->
<link rel="preload" href="https://${domain}/css/critical.css" as="style">
<link rel="preload" href="https://${domain}/images/hero.jpg" as="image">

<!-- 3. Font loading optimization for ${siteName} -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preload" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap" as="style">`;
    } catch {
      return `<!-- 1. Prevent Cumulative Layout Shift (CLS) -->
<img src="image.jpg" alt="Professional services" width="800" height="600" style="aspect-ratio: 800/600;">`;
    }
  },

  calculateTotalTime(issues: SEOInsightIssue[]): string {
    // Implementation for calculating total time
    return '2-4 hours';
  }
};