import React, { useState } from 'react';
import { Search, Globe, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

interface UrlAnalyzerProps {
  onAnalyze: (url: string) => void;
  loading: boolean;
}

export function UrlAnalyzer({ onAnalyze, loading }: UrlAnalyzerProps) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const validateUrl = (inputUrl: string): boolean => {
    try {
      new URL(inputUrl);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!url.trim()) {
      setError('Please enter a website URL');
      return;
    }

    let processedUrl = url.trim();
    if (!processedUrl.startsWith('http://') && !processedUrl.startsWith('https://')) {
      processedUrl = `https://${processedUrl}`;
    }

    if (!validateUrl(processedUrl)) {
      setError('Please enter a valid URL (e.g., https://example.com)');
      return;
    }

    onAnalyze(processedUrl);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl shadow-lg p-8 max-w-2xl mx-auto"
    >
      <div className="text-center mb-8">
        <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <div className="relative">
            <Globe className="h-8 w-8 text-blue-600" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full flex items-center justify-center">
              <span className="text-xs text-white font-bold">AI</span>
            </div>
          </div>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          AI-Powered SEO Analysis
        </h2>
        <p className="text-gray-600">
          Get comprehensive SEO analysis powered by Google Gemini AI
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Website URL
          </label>
          <div className="relative">
            <Globe className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-lg"
              placeholder="https://yourwebsite.com"
              disabled={loading}
            />
          </div>
          {error && (
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-2 text-sm text-red-600"
            >
              {error}
            </motion.p>
          )}
        </div>

        <motion.button
          type="submit"
          disabled={loading}
          whileHover={{ scale: loading ? 1 : 1.02 }}
          whileTap={{ scale: loading ? 1 : 0.98 }}
          className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Analyzing Website...</span>
            </>
          ) : (
            <>
              <Search className="h-5 w-5" />
              <span>Start SEO Analysis</span>
            </>
          )}
        </motion.button>
      </form>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="text-center p-4 bg-blue-50 rounded-lg">
          <Zap className="h-6 w-6 text-blue-600 mx-auto mb-2" />
          <h3 className="font-semibold text-gray-900">AI-Powered</h3>
          <p className="text-sm text-gray-600">Google Gemini AI analysis</p>
        </div>
        <div className="text-center p-4 bg-blue-50 rounded-lg">
          <Search className="h-6 w-6 text-blue-600 mx-auto mb-2" />
          <h3 className="font-semibold text-gray-900">Comprehensive</h3>
          <p className="text-sm text-gray-600">Deep SEO insights & fixes</p>
        </div>
        <div className="text-center p-4 bg-blue-50 rounded-lg">
          <Globe className="h-6 w-6 text-blue-600 mx-auto mb-2" />
          <h3 className="font-semibold text-gray-900">Actionable</h3>
          <p className="text-sm text-gray-600">Ready-to-use code fixes</p>
        </div>
      </div>
    </motion.div>
  );
}