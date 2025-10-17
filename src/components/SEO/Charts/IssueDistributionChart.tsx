import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { motion } from 'framer-motion';
import { SEOIssue } from '../../types';

interface IssueDistributionChartProps {
  issues: SEOIssue[];
}

const COLORS = {
  'meta-tags': '#EF4444',
  'performance': '#F59E0B',
  'keywords': '#10B981',
  'accessibility': '#3B82F6',
  'broken-links': '#8B5CF6',
  'technical': '#6B7280'
};

const CATEGORY_NAMES = {
  'meta-tags': 'Meta Tags',
  'performance': 'Performance',
  'keywords': 'Keywords',
  'accessibility': 'Accessibility',
  'broken-links': 'Broken Links',
  'technical': 'Technical SEO'
};

export function IssueDistributionChart({ issues }: IssueDistributionChartProps) {
  const chartData = Object.entries(
    issues.reduce((acc, issue) => {
      acc[issue.category] = (acc[issue.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([category, count]) => ({
    name: CATEGORY_NAMES[category as keyof typeof CATEGORY_NAMES] || category,
    value: count,
    color: COLORS[category as keyof typeof COLORS] || '#6B7280'
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border">
          <p className="font-semibold text-gray-900">{data.name}</p>
          <p className="text-sm text-gray-600">
            {data.value} issue{data.value !== 1 ? 's' : ''}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl shadow-lg p-6"
    >
      <h3 className="text-xl font-bold text-gray-900 mb-6">Issue Distribution</h3>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={120}
              paddingAngle={2}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              formatter={(value, entry) => (
                <span style={{ color: entry.color }}>{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}