import React from 'react';
import { motion } from 'framer-motion';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import { 
  Zap, 
  Eye, 
  Search, 
  Shield,
  TrendingUp 
} from 'lucide-react';
import 'react-circular-progressbar/dist/styles.css';

interface CircularScoreDisplayProps {
  scores: {
    onPageScore: number;
    performance: number;
    accessibility: number;
    seo: number;
    bestPractices: number;
  };
  url: string;
}

const getScoreColor = (score: number) => {
  if (score >= 70) return '#10B981'; // Green
  if (score >= 40) return '#F59E0B'; // Orange
  return '#EF4444'; // Red
};

const getScoreLabel = (score: number) => {
  if (score >= 70) return 'Good';
  if (score >= 40) return 'Fair';
  return 'Poor';
};

const getScoreEmoji = (score: number) => {
  if (score >= 70) return '🟢';
  if (score >= 40) return '🟠';
  return '🔴';
};

export function CircularScoreDisplay({ scores, url }: CircularScoreDisplayProps) {
  const metrics = [
    {
      key: 'performance',
      label: 'Performance',
      value: scores.performance,
      icon: Zap,
    },
    {
      key: 'accessibility',
      label: 'Accessibility',
      value: scores.accessibility,
      icon: Eye,
    },
    {
      key: 'seo',
      label: 'SEO',
      value: scores.seo,
      icon: Search,
    },
    {
      key: 'bestPractices',
      label: 'Best Practices',
      value: scores.bestPractices,
      icon: Shield,
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
      className="bg-white rounded-2xl shadow-lg p-4"
    >
      {/* Header */}
      <div className="text-center mb-4">
        <div className="flex items-center justify-center mb-2">
          <div className="bg-blue-100 p-1.5 rounded-lg mr-2">
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">Website Audit Report</h2>
            <p className="text-xs text-gray-600 break-all">{url}</p>
          </div>
        </div>
      </div>

      {/* Central On-Page Score */}
      <div className="flex justify-center mb-6">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative"
        >
          <div className="w-32 h-32">
            <CircularProgressbar
              value={scores.onPageScore}
              text={`${scores.onPageScore}`}
              styles={buildStyles({
                textSize: '20px',
                pathColor: getScoreColor(scores.onPageScore),
                textColor: getScoreColor(scores.onPageScore),
                trailColor: '#E5E7EB',
                strokeLinecap: 'round',
                pathTransitionDuration: 1.5,
              })}
            />
          </div>
          <div className="text-center mt-2">
            <div className="flex items-center justify-center space-x-1">
              <span className="text-lg">{getScoreEmoji(scores.onPageScore)}</span>
              <span className="text-sm font-semibold" style={{ color: getScoreColor(scores.onPageScore) }}>
                On-Page Score
              </span>
            </div>
            <p className="text-xs text-gray-600">{getScoreLabel(scores.onPageScore)}</p>
          </div>
        </motion.div>
      </div>

      {/* Horizontal Metrics Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {metrics.map((metric, index) => {
          const IconComponent = metric.icon;
          
          return (
            <motion.div
              key={metric.key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 + (index * 0.1) }}
              className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg"
            >
              <div className="flex-shrink-0">
                <IconComponent 
                  className="h-4 w-4" 
                  style={{ color: getScoreColor(metric.value) }} 
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-900 truncate">
                    {metric.label}
                  </span>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs">{getScoreEmoji(metric.value)}</span>
                    <span 
                      className="text-xs font-bold"
                      style={{ color: getScoreColor(metric.value) }}
                    >
                      {metric.value}/100
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Compact Score Legend */}
      <div className="bg-gray-50 rounded-lg p-3">
        <h4 className="text-xs font-semibold text-gray-900 mb-2 text-center">Score Legend</h4>
        <p className="text-xs text-gray-600 mb-2 text-center">
          SEO Health Score = Meta Tags (20%) + Page Speed (20%) + Content (20%) + Technical SEO (20%) + Accessibility & Best Practices (20%)
        </p>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="flex items-center justify-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-xs text-green-700 font-medium">🟢 Good (70-100)</span>
          </div>
          <div className="flex items-center justify-center space-x-1">
            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
            <span className="text-xs text-yellow-700 font-medium">🟠 Fair (40-69)</span>
          </div>
          <div className="flex items-center justify-center space-x-1">
            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
            <span className="text-xs text-red-700 font-medium">🔴 Poor (0-39)</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}