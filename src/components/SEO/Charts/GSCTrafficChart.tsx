import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { motion } from 'framer-motion';
import { TrendingUp, Globe, Search, MousePointer } from 'lucide-react';
import { googleSearchConsoleService, GSCTrafficData } from '../../services/googleSearchConsoleService';
import { useAuth } from '../../hooks/useAuth';

interface GSCTrafficChartProps {
  url: string;
  type: 'countries' | 'keywords';
}

const CHART_COLORS = ['#1E3A8A', '#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#DBEAFE', '#EF4444', '#F59E0B', '#10B981', '#8B5CF6'];

export function GSCTrafficChart({ url, type }: GSCTrafficChartProps) {
  const [trafficData, setTrafficData] = useState<GSCTrafficData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    loadTrafficData();
  }, [url, type]);

  const loadTrafficData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await googleSearchConsoleService.getSearchAnalytics(url, undefined, undefined, user?.uid);
      setTrafficData(data);
    } catch (error) {
      console.error('Failed to load GSC traffic data:', error);
      setError(error instanceof Error ? error.message : 'Failed to load traffic data');
    } finally {
      setLoading(false);
    }
  };

  const getChartData = () => {
    if (!trafficData) return [];

    if (type === 'countries') {
      return trafficData.countryData.map((item, index) => ({
        name: getCountryName(item.country),
        value: item.clicks,
        clicks: item.clicks,
        impressions: item.impressions,
        ctr: item.ctr,
        position: item.position,
        color: CHART_COLORS[index % CHART_COLORS.length]
      }));
    } else {
      return trafficData.keywordData.slice(0, 10).map((item, index) => ({
        name: item.query.length > 20 ? item.query.substring(0, 20) + '...' : item.query,
        fullQuery: item.query,
        clicks: item.clicks,
        impressions: item.impressions,
        ctr: item.ctr,
        position: item.position,
        color: CHART_COLORS[index % CHART_COLORS.length]
      }));
    }
  };

  const getCountryName = (countryCode: string): string => {
    const countryNames: Record<string, string> = {
      'US': 'United States',
      'CA': 'Canada',
      'GB': 'United Kingdom',
      'DE': 'Germany',
      'FR': 'France',
      'JP': 'Japan',
      'AU': 'Australia',
      'BR': 'Brazil',
      'IN': 'India',
      'CN': 'China',
      'RU': 'Russia',
      'IT': 'Italy',
      'ES': 'Spain',
      'NL': 'Netherlands'
    };
    return countryNames[countryCode] || countryCode;
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border">
          <p className="font-semibold text-gray-900 mb-2">
            {type === 'keywords' ? data.fullQuery : data.name}
          </p>
          <div className="space-y-1 text-sm">
            <p className="text-gray-600">
              <MousePointer className="inline h-3 w-3 mr-1" />
              Clicks: <span className="font-medium">{data.clicks.toLocaleString()}</span>
            </p>
            <p className="text-gray-600">
              <Search className="inline h-3 w-3 mr-1" />
              Impressions: <span className="font-medium">{data.impressions.toLocaleString()}</span>
            </p>
            <p className="text-gray-600">
              CTR: <span className="font-medium">{data.ctr.toFixed(2)}%</span>
            </p>
            <p className="text-gray-600">
              Avg Position: <span className="font-medium">{data.position.toFixed(1)}</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  const chartData = getChartData();
  const title = type === 'countries' ? 'Organic Traffic by Country' : 'Top Keywords Performance';
  const icon = type === 'countries' ? Globe : Search;
  const IconComponent = icon;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="bg-white rounded-2xl shadow-lg p-6"
    >
      <div className="flex items-center mb-6">
        <div className="bg-blue-100 p-2 rounded-lg mr-3">
          <IconComponent className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900">{title}</h3>
          {trafficData && (
            <p className="text-sm text-gray-600">
              {trafficData.dateRange.startDate} to {trafficData.dateRange.endDate}
            </p>
          )}
        </div>
      </div>
      
      {loading && (
        <div className="flex items-center justify-center h-80">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">Loading search console data...</p>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-center h-80">
          <div className="text-center text-gray-500">
            <Search className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p className="text-sm">{error}</p>
          </div>
        </div>
      )}

      {!loading && !error && trafficData && (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-blue-50 p-3 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-blue-600 font-medium">Total Clicks</p>
                  <p className="text-lg font-bold text-blue-900">
                    {trafficData.totalClicks.toLocaleString()}
                  </p>
                </div>
                <MousePointer className="h-5 w-5 text-blue-500" />
              </div>
            </div>
            
            <div className="bg-green-50 p-3 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-green-600 font-medium">Impressions</p>
                  <p className="text-lg font-bold text-green-900">
                    {trafficData.totalImpressions.toLocaleString()}
                  </p>
                </div>
                <Search className="h-5 w-5 text-green-500" />
              </div>
            </div>
            
            <div className="bg-orange-50 p-3 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-orange-600 font-medium">Avg CTR</p>
                  <p className="text-lg font-bold text-orange-900">
                    {trafficData.averageCTR.toFixed(2)}%
                  </p>
                </div>
                <TrendingUp className="h-5 w-5 text-orange-500" />
              </div>
            </div>
            
            <div className="bg-purple-50 p-3 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-purple-600 font-medium">Avg Position</p>
                  <p className="text-lg font-bold text-purple-900">
                    {trafficData.averagePosition.toFixed(1)}
                  </p>
                </div>
                <Globe className="h-5 w-5 text-purple-500" />
              </div>
            </div>
          </div>

          {/* Chart */}
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              {type === 'countries' ? (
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
              ) : (
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="name" 
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    fontSize={12}
                  />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="clicks" fill="#3B82F6" />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Data Source */}
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">
              {googleSearchConsoleService.getAuthState().isAuthenticated 
                ? 'Real data from Google Search Console' 
                : 'Estimated data • Connect Google Search Console for real traffic data'
              }
            </p>
          </div>
        </>
      )}
    </motion.div>
  );
}