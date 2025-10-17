import React from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { 
  SimulatedTrafficData, 
  CountryData, 
  TrafficSourceData, 
  KeywordData,
  MonthlyTrendData 
} from '../../services/trafficSimulationService';

interface SimulatedTrafficChartProps {
  trafficData: SimulatedTrafficData;
  type: 'countries' | 'sources' | 'keywords' | 'trends' | 'competitors';
}

export function SimulatedTrafficChart({ trafficData, type }: SimulatedTrafficChartProps) {
  const getChartData = () => {
    switch (type) {
      case 'countries':
        return trafficData.trafficByCountry.slice(0, 8);
      case 'sources':
        return trafficData.trafficSources;
      case 'keywords':
        return trafficData.topKeywords.slice(0, 10);
      case 'trends':
        return trafficData.monthlyTrend;
      case 'competitors':
        return trafficData.competitorAnalysis.slice(0, 5);
      default:
        return [];
    }
  };

  const getChartColors = () => {
    switch (type) {
      case 'countries':
        return ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16', '#F97316'];
      case 'sources':
        return trafficData.trafficSources.map(source => source.color);
      case 'keywords':
        return ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16', '#F97316', '#EC4899', '#6366F1'];
      case 'trends':
        return ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];
      case 'competitors':
        return ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
      default:
        return ['#3B82F6'];
    }
  };

  const renderChart = () => {
    const data = getChartData();
    const colors = getChartColors();

    switch (type) {
      case 'countries':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="country" 
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                formatter={(value: number) => [value.toLocaleString(), 'Visitors']}
                labelFormatter={(label) => `Country: ${label}`}
              />
              <Bar dataKey="visitors" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'sources':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ source, percentage }) => `${source}: ${percentage}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="visitors"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => [value.toLocaleString(), 'Visitors']} />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'keywords':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} layout="horizontal" margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis 
                dataKey="keyword" 
                type="category" 
                tick={{ fontSize: 12 }}
                width={120}
              />
              <Tooltip 
                formatter={(value: number) => [value.toLocaleString(), 'Traffic']}
                labelFormatter={(label) => `Keyword: ${label}`}
              />
              <Bar dataKey="traffic" fill="#10B981" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'trends':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                formatter={(value: number) => [value.toLocaleString(), 'Visitors']}
                labelFormatter={(label) => `Month: ${label}`}
              />
              <Line 
                type="monotone" 
                dataKey="visitors" 
                stroke="#3B82F6" 
                strokeWidth={3}
                dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
              />
              <Line 
                type="monotone" 
                dataKey="organic" 
                stroke="#10B981" 
                strokeWidth={2}
                dot={{ fill: '#10B981', strokeWidth: 2, r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'competitors':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="domain" 
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                formatter={(value: number) => [value.toLocaleString(), 'Visitors']}
                labelFormatter={(label) => `Domain: ${label}`}
              />
              <Bar dataKey="monthlyVisitors" fill="#F59E0B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );

      default:
        return <div>No chart data available</div>;
    }
  };

  const getChartTitle = () => {
    switch (type) {
      case 'countries':
        return 'Traffic by Country';
      case 'sources':
        return 'Traffic Sources';
      case 'keywords':
        return 'Top Performing Keywords';
      case 'trends':
        return 'Monthly Traffic Trends';
      case 'competitors':
        return 'Competitor Analysis';
      default:
        return 'Traffic Data';
    }
  };

  const getChartDescription = () => {
    switch (type) {
      case 'countries':
        return 'Geographic distribution of your organic traffic';
      case 'sources':
        return 'Where your visitors are coming from';
      case 'keywords':
        return 'Keywords driving the most traffic to your site';
      case 'trends':
        return 'Monthly traffic patterns and growth';
      case 'competitors':
        return 'How you compare to similar websites';
      default:
        return 'Simulated traffic data based on domain analysis';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-lg p-6"
    >
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          {getChartTitle()}
        </h3>
        <p className="text-sm text-gray-600">
          {getChartDescription()}
        </p>
      </div>

      <div className="h-80">
        {renderChart()}
      </div>

      {type === 'countries' && (
        <div className="mt-4 grid grid-cols-2 gap-4">
          {trafficData.trafficByCountry.slice(0, 4).map((country, index) => (
            <div key={country.country} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">{country.flag}</span>
                <span className="font-medium text-gray-900">{country.country}</span>
              </div>
              <div className="text-right">
                <div className="font-semibold text-gray-900">{country.visitors.toLocaleString()}</div>
                <div className="text-sm text-gray-600">{country.percentage}%</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {type === 'sources' && (
        <div className="mt-4 space-y-2">
          {trafficData.trafficSources.map((source, index) => (
            <div key={source.source} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div 
                  className="w-4 h-4 rounded-full" 
                  style={{ backgroundColor: source.color }}
                />
                <span className="font-medium text-gray-900">{source.source}</span>
              </div>
              <div className="text-right">
                <div className="font-semibold text-gray-900">{source.visitors.toLocaleString()}</div>
                <div className="text-sm text-gray-600">{source.percentage}%</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {type === 'keywords' && (
        <div className="mt-4 space-y-2">
          {trafficData.topKeywords.slice(0, 5).map((keyword, index) => (
            <div key={keyword.keyword} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="font-medium text-gray-900">{keyword.keyword}</div>
                <div className="text-sm text-gray-600">Position #{keyword.position}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-gray-900">{keyword.traffic.toLocaleString()}</div>
                <div className="text-sm text-gray-600">{keyword.monthlySearches.toLocaleString()} searches</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {type === 'competitors' && (
        <div className="mt-4 space-y-3">
          {trafficData.competitorAnalysis.slice(0, 3).map((competitor, index) => (
            <div key={competitor.domain} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="font-medium text-gray-900">{competitor.domain}</div>
                <div className="text-sm text-gray-600">DA: {competitor.domainAuthority}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-gray-900">{competitor.monthlyVisitors.toLocaleString()}</div>
                <div className={`text-sm ${competitor.gap > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {competitor.gap > 0 ? '+' : ''}{competitor.gap.toLocaleString()} gap
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

