import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Search, 
  DollarSign, 
  Target,
  BarChart3,
  LineChart,
  MapPin,
  Zap
} from 'lucide-react';
import { SimulatedTrafficChart } from '../Charts/SimulatedTrafficChart';
import { trafficSimulationService, SimulatedTrafficData } from '../../services/trafficSimulationService';

interface SimulatedTrafficDashboardProps {
  url: string;
}

export function SimulatedTrafficDashboard({ url }: SimulatedTrafficDashboardProps) {
  const [trafficData, setTrafficData] = useState<SimulatedTrafficData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'keywords' | 'geography' | 'trends' | 'competitors'>('overview');

  useEffect(() => {
    const generateTrafficData = async () => {
      if (!url || !url.startsWith('http')) {
        console.warn('Invalid URL for traffic simulation:', url);
        return;
      }
      
      setLoading(true);
      try {
        const data = await trafficSimulationService.generateTrafficData(url);
        setTrafficData(data);
      } catch (error) {
        console.error('Error generating traffic data:', error);
      } finally {
        setLoading(false);
      }
    };

    generateTrafficData();
  }, [url]);

  if (loading) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white rounded-2xl shadow-lg p-8 text-center"
      >
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mx-auto mb-4"></div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Generating Traffic Analysis</h3>
        <p className="text-gray-600">Analyzing domain characteristics and simulating organic traffic data...</p>
      </motion.div>
    );
  }

  if (!trafficData) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="text-red-500 mb-4">❌ Failed to generate traffic data</div>
        <p className="text-gray-600">Please try again or check the URL format.</p>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'keywords', label: 'Keywords', icon: Search },
    { id: 'geography', label: 'Geography', icon: MapPin },
    { id: 'trends', label: 'Trends', icon: LineChart }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">Organic Traffic Analysis</h2>
            <p className="text-blue-100">Simulated data based on domain analysis</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{trafficData.monthlyVisitors.toLocaleString()}</div>
            <div className="text-blue-100">Monthly Visitors</div>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Monthly Visitors</p>
              <p className="text-2xl font-bold text-gray-900">{trafficData.monthlyVisitors.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Organic Keywords</p>
              <p className="text-2xl font-bold text-gray-900">{trafficData.organicKeywords.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Search className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Domain Authority</p>
              <p className="text-2xl font-bold text-gray-900">{trafficData.domainMetrics.domainAuthority}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <Target className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Est. Monthly Revenue</p>
              <p className="text-2xl font-bold text-gray-900">${trafficData.estimatedRevenue.estimatedMonthlyRevenue.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <DollarSign className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-xl shadow-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedTab(tab.id as any)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    selectedTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {selectedTab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <SimulatedTrafficChart trafficData={trafficData} type="sources" />
                    <SimulatedTrafficChart trafficData={trafficData} type="countries" />
                  </div>
                  
                  {/* Domain Metrics */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Domain Analysis</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">{trafficData.domainMetrics.domainAge}</div>
                        <div className="text-sm text-gray-600">Years Old</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{trafficData.domainMetrics.backlinks.toLocaleString()}</div>
                        <div className="text-sm text-gray-600">Backlinks</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">{trafficData.domainMetrics.contentPages}</div>
                        <div className="text-sm text-gray-600">Content Pages</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600">{trafficData.domainMetrics.technicalScore}</div>
                        <div className="text-sm text-gray-600">Tech Score</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedTab === 'keywords' && (
                <div className="space-y-6">
                  {/* Top Performing Keywords */}
                  <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Keywords</h3>
                    <p className="text-sm text-gray-600 mb-6">Keywords driving the most traffic to your site</p>
                    
                    <div className="space-y-3">
                      {trafficData.topKeywords.length > 0 ? (
                        trafficData.topKeywords.slice(0, 8).map((keyword, index) => (
                          <div key={keyword.keyword} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center space-x-4">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="text-sm font-semibold text-blue-600">#{index + 1}</span>
                              </div>
                              <div>
                                <div className="font-medium text-gray-900">{keyword.keyword}</div>
                                <div className="text-sm text-gray-600">Position #{keyword.position} • {keyword.monthlySearches.toLocaleString()} monthly searches</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold text-gray-900">{keyword.traffic.toLocaleString()} traffic</div>
                              <div className="text-sm text-gray-600">${keyword.cpc} CPC</div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                          <div className="text-sm">Generating keyword data...</div>
                          <div className="text-xs mt-1">Analyzing domain and creating keyword suggestions</div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Keyword Performance Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white rounded-xl shadow-lg p-6">
                      <h4 className="font-semibold text-gray-900 mb-2">Total Keywords</h4>
                      <div className="text-2xl font-bold text-blue-600">{trafficData.organicKeywords.toLocaleString()}</div>
                      <div className="text-sm text-gray-600">Organic keywords tracked</div>
                    </div>
                    
                    <div className="bg-white rounded-xl shadow-lg p-6">
                      <h4 className="font-semibold text-gray-900 mb-2">Avg. Position</h4>
                      <div className="text-2xl font-bold text-green-600">
                        {trafficData.topKeywords.length > 0 
                          ? Math.round(trafficData.topKeywords.reduce((sum, k) => sum + k.position, 0) / trafficData.topKeywords.length)
                          : 0
                        }
                      </div>
                      <div className="text-sm text-gray-600">Average ranking position</div>
                    </div>
                    
                    <div className="bg-white rounded-xl shadow-lg p-6">
                      <h4 className="font-semibold text-gray-900 mb-2">Avg. CPC</h4>
                      <div className="text-2xl font-bold text-purple-600">
                        ${trafficData.topKeywords.length > 0 
                          ? (trafficData.topKeywords.reduce((sum, k) => sum + k.cpc, 0) / trafficData.topKeywords.length).toFixed(2)
                          : "0.00"
                        }
                      </div>
                      <div className="text-sm text-gray-600">Average cost per click</div>
                    </div>
                  </div>
                  
                  {/* Top Revenue Keywords */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Revenue Keywords</h3>
                    <div className="space-y-2">
                      {trafficData.topKeywords
                        .filter(keyword => keyword.cpc > 1.0)
                        .sort((a, b) => b.cpc - a.cpc)
                        .slice(0, 5)
                        .map((keyword) => (
                          <div key={keyword.keyword} className="flex items-center justify-between p-3 bg-white rounded-lg">
                            <div>
                              <span className="font-medium text-gray-900">{keyword.keyword}</span>
                              <div className="text-sm text-gray-600">Position #{keyword.position} • {keyword.traffic.toLocaleString()} traffic</div>
                            </div>
                            <div className="text-right">
                              <span className="text-sm text-green-600 font-semibold">${keyword.cpc} CPC</span>
                              <div className="text-xs text-gray-500">High Value</div>
                            </div>
                          </div>
                        ))
                      }
                      {trafficData.topKeywords.filter(keyword => keyword.cpc > 1.0).length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          <div className="text-sm">No high-value keywords found</div>
                          <div className="text-xs mt-1">Keywords with CPC &gt; $1.00 will appear here</div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {selectedTab === 'geography' && (
                <div className="space-y-6">
                  <SimulatedTrafficChart trafficData={trafficData} type="countries" />
                  
                  {/* Revenue by Country */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue by Country</h3>
                    <div className="space-y-2">
                          {trafficData.estimatedRevenue.revenueByCountry.map((country) => (
                        <div key={country.country} className="flex items-center justify-between p-3 bg-white rounded-lg">
                          <span className="font-medium text-gray-900">{country.country}</span>
                          <span className="font-semibold text-green-600">${country.revenue.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {selectedTab === 'trends' && (
                <div className="space-y-6">
                  <SimulatedTrafficChart trafficData={trafficData} type="trends" />
                  
                  {/* Growth Insights */}
                  <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Growth Insights</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">+15%</div>
                        <div className="text-sm text-gray-600">Monthly Growth</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">+8%</div>
                        <div className="text-sm text-gray-600">Organic Growth</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">+12%</div>
                        <div className="text-sm text-gray-600">Keyword Growth</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
        <div className="flex items-start space-x-3">
          <Zap className="h-5 w-5 text-yellow-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-yellow-800">Simulated Data</h4>
            <p className="text-sm text-yellow-700 mt-1">
              This traffic data is generated based on domain analysis and industry benchmarks. 
              It provides realistic estimates for educational purposes and SEO planning.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
