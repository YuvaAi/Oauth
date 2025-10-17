import React from 'react';
import { motion } from 'framer-motion';
import { Tag, Zap, FileText, Settings, TrendingUp } from 'lucide-react';

interface CategoryScoresProps {
  categoryScores?: {
    metaTags?: number;
    pageSpeed?: number;
    contentOptimization?: number;
    technicalSEO?: number;
    performance?: number;
    onPageScore?: number;
    accessibility?: number;
    seo?: number;
    bestPractices?: number;
  };
}

const categories = [
  {
    key: 'metaTags',
    name: 'Meta Tags',
    icon: Tag,
    weight: '20%',
    color: 'blue'
  },
  {
    key: 'pageSpeed',
    name: 'Page Speed',
    icon: Zap,
    weight: '25%',
    color: 'green'
  },
  {
    key: 'contentOptimization',
    name: 'Content',
    icon: FileText,
    weight: '20%',
    color: 'purple'
  },
  {
    key: 'technicalSEO',
    name: 'Technical SEO',
    icon: Settings,
    weight: '20%',
    color: 'orange'
  },
  {
    key: 'performance',
    name: 'Performance',
    icon: TrendingUp,
    weight: '15%',
    color: 'red'
  }
];

const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-green-600 bg-green-100';
  if (score >= 60) return 'text-yellow-600 bg-yellow-100';
  return 'text-red-600 bg-red-100';
};

const getProgressColor = (score: number) => {
  if (score >= 80) return 'bg-green-500';
  if (score >= 60) return 'bg-yellow-500';
  return 'bg-red-500';
};

export function CategoryScores({ categoryScores }: CategoryScoresProps) {
  // Provide fallback data if categoryScores is undefined
  const safeCategoryScores = categoryScores || {
    metaTags: 0,
    pageSpeed: 0,
    contentOptimization: 0,
    technicalSEO: 0,
    performance: 0
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="bg-white rounded-2xl shadow-lg p-8"
    >
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Category Breakdown</h2>
        <p className="text-gray-600">Detailed scores for each SEO category</p>
      </div>

      <div className="space-y-6">
        {categories.map((category, index) => {
          const score = safeCategoryScores[category.key as keyof typeof safeCategoryScores] || 0;
          const IconComponent = category.icon;
          
          return (
            <motion.div
              key={category.key}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="flex items-center space-x-4"
            >
              <div className="bg-blue-100 p-3 rounded-lg">
                <IconComponent className="h-6 w-6 text-blue-600" />
              </div>
              
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-900">{category.name}</h3>
                    <p className="text-sm text-gray-500">Weight: {category.weight}</p>
                  </div>
                  <div className={`px-3 py-1 rounded-full font-semibold ${getScoreColor(score)}`}>
                    {Math.round(score)}%
                  </div>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${score}%` }}
                    transition={{ duration: 1, delay: index * 0.1 }}
                    className={`h-3 rounded-full ${getProgressColor(score)}`}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-semibold text-blue-900 mb-2">Scoring Formula</h4>
        <p className="text-sm text-blue-800">
          Overall Score = (Meta Tags × 20%) + (Page Speed × 25%) + (Content × 20%) + (Technical SEO × 20%) + (Performance × 15%)
        </p>
      </div>
    </motion.div>
  );
}