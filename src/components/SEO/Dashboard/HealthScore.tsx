import React from 'react';
import { motion } from 'framer-motion';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

interface HealthScoreProps {
  score: number;
  url: string;
}

export function HealthScore({ score, url }: HealthScoreProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return '#10B981'; // Green
    if (score >= 60) return '#F59E0B'; // Yellow
    return '#EF4444'; // Red
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Needs Work';
    return 'Critical Issues';
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl shadow-lg p-8"
    >
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">SEO Health Score</h2>
        <p className="text-gray-600 mb-6 break-all">{url}</p>
        
        <div className="flex justify-center items-center mb-6">
          <div className="w-32 h-32">
            <CircularProgressbar
              value={score}
              text={`${score}`}
              styles={buildStyles({
                textSize: '24px',
                pathColor: getScoreColor(score),
                textColor: getScoreColor(score),
                trailColor: '#E5E7EB',
                strokeLinecap: 'round',
              })}
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className={`inline-flex items-center px-4 py-2 rounded-full font-semibold`}>
            <div 
              className="w-3 h-3 rounded-full mr-2"
              style={{ backgroundColor: getScoreColor(score) }}
            ></div>
            <span style={{ color: getScoreColor(score) }}>
              {getScoreLabel(score)}
            </span>
          </div>
          
          <p className="text-gray-600 max-w-md mx-auto">
            {score >= 80 && "Your website has excellent SEO health with minimal issues to address."}
            {score >= 60 && score < 80 && "Your website has good SEO health with some opportunities for improvement."}
            {score >= 40 && score < 60 && "Your website needs attention in several SEO areas for better performance."}
            {score < 40 && "Your website has critical SEO issues that need immediate attention."}
          </p>
        </div>
      </div>
    </motion.div>
  );
}