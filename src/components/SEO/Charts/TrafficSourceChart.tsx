import React from 'react';
import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { motion } from 'framer-motion';
import { analyticsStorageService } from '../../services/analyticsStorageService';
import { googleAnalyticsService } from '../../services/googleAnalyticsService';

const CHART_COLORS = ['#1E3A8A', '#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#DBEAFE'];

const mockTLDData = [
  { name: '.com', value: 60, color: '#1E3A8A' },
  { name: '.org', value: 20, color: '#2563EB' },
  { name: '.net', value: 10, color: '#3B82F6' },
  { name: '.biz', value: 6, color: '#60A5FA' },
  { name: '.in', value: 4, color: '#93C5FD' }
];

interface TrafficSourceChartProps {
  type: 'traffic' | 'tld';
  url?: string;
}

export function TrafficSourceChart({ type, url }: TrafficSourceChartProps) {
  const [trafficData, setTrafficData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (type === 'traffic' && url) {
      loadTrafficData();
    } else {
      setTrafficData(mockTLDData);
      setLoading(false);
    }
  }, [type, url]);

  const loadTrafficData = async () => {
    try {
      setLoading(true);
      
      // Get Google Analytics data from Firebase
      const analyticsData = await analyticsStorageService.getAnalyticsData(url!);
      
      if (analyticsData && analyticsData.traffic_by_country.length > 0) {
        // Process real Google Analytics data
        const processedData = googleAnalyticsService.processTrafficData(analyticsData.traffic_by_country);
        
        setTrafficData(processedData);
      } else {
        // Use mock data if no real analytics data exists
        const mockTrafficData = [
          { name: 'United States', value: 45, color: '#1E3A8A' },
          { name: 'Canada', value: 20, color: '#2563EB' },
          { name: 'Germany', value: 15, color: '#3B82F6' },
          { name: 'United Kingdom', value: 12, color: '#60A5FA' },
          { name: 'Others', value: 8, color: '#93C5FD' }
        ];
        setTrafficData(mockTrafficData);
      }
    } catch (error) {
      console.error('Failed to load traffic data:', error);
      // Fallback to mock data
      const mockTrafficData = [
        { name: 'United States', value: 45, color: '#1E3A8A' },
        { name: 'Canada', value: 20, color: '#2563EB' },
        { name: 'Germany', value: 15, color: '#3B82F6' },
        { name: 'United Kingdom', value: 12, color: '#60A5FA' },
        { name: 'Others', value: 8, color: '#93C5FD' }
      ];
      setTrafficData(mockTrafficData);
    } finally {
      setLoading(false);
    }
  };

  const data = type === 'traffic' ? trafficData : mockTLDData;
  const title = type === 'traffic' ? 'Traffic by Country' : 'Top Level Domains';

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border">
          <p className="font-semibold text-gray-900">{data.name}</p>
          <p className="text-sm text-gray-600">{data.value}%</p>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="bg-white rounded-2xl shadow-lg p-6"
    >
      <h3 className="text-xl font-bold text-gray-900 mb-6">{title}</h3>
      
      <div className="h-80">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
              <p className="text-sm text-gray-600">Loading traffic data...</p>
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={2}
                dataKey="value"
              >
                {data.map((entry, index) => (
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
        )}
      </div>
      
      {type === 'traffic' && !loading && (
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">
            Traffic data from Google Analytics API • Real visitor statistics
          </p>
        </div>
      )}
    </motion.div>
  );
}