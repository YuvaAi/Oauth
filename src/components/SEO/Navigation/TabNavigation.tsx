import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Search, Globe } from 'lucide-react';

export type TabType = 'ai-seo' | 'traditional-seo' | 'website-analyze-seo';

interface TabNavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export function TabNavigation({ activeTab, onTabChange }: TabNavigationProps) {
  const tabs = [
    {
      id: 'ai-seo' as TabType,
      label: 'AI SEO Analysis',
      icon: Brain,
      description: 'LLM Optimization & AI-friendly content analysis'
    },
    {
      id: 'traditional-seo' as TabType,
      label: 'Traditional SEO Analysis',
      icon: Search,
      description: 'Classic SEO metrics and website optimization'
    },
    {
      id: 'website-analyze-seo' as TabType,
      label: 'Website Analyze SEO',
      icon: Globe,
      description: 'Real-time SEO analysis with Website Analyze API'
    }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
      <div className="flex">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`
                flex-1 flex items-center justify-center px-6 py-4 text-sm font-medium transition-all duration-200
                ${isActive 
                  ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-500' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }
                first:rounded-l-lg last:rounded-r-lg
              `}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`h-5 w-5 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                <div className="text-left">
                  <div className="font-semibold">{tab.label}</div>
                  <div className="text-xs text-gray-500 hidden sm:block">{tab.description}</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
