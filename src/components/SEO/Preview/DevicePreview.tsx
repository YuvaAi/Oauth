import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Monitor, Tablet, Smartphone } from 'lucide-react';
import { DeviceType } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { firestoreService } from '../../services/firestoreService';

interface DevicePreviewProps {
  url: string;
}

const deviceConfigs = {
  desktop: {
    width: '100%',
    height: '600px',
    icon: Monitor,
    label: 'Desktop'
  },
  tablet: {
    width: '768px',
    height: '600px',
    icon: Tablet,
    label: 'Tablet'
  },
  mobile: {
    width: '375px',
    height: '600px',
    icon: Smartphone,
    label: 'Mobile'
  }
};

export function DevicePreview({ url }: DevicePreviewProps) {
  const [selectedDevice, setSelectedDevice] = useState<DeviceType>('desktop');
  const [loading, setLoading] = useState(true);
  const [iframeError, setIframeError] = useState(false);
  const { user } = useAuth();

  // Check if the URL is from a domain that typically blocks iframe embedding
  const isBlockedDomain = (url: string) => {
    const blockedDomains = ['google.com', 'facebook.com', 'twitter.com', 'instagram.com', 'linkedin.com', 'youtube.com'];
    try {
      const domain = new URL(url).hostname.toLowerCase();
      return blockedDomains.some(blocked => domain.includes(blocked));
    } catch {
      return false;
    }
  };

  const isDomainBlocked = isBlockedDomain(url);

  useEffect(() => {
    // Load saved device preference
    const loadDevicePreference = async () => {
      if (user) {
        const savedDevice = await firestoreService.getDevicePreference(user.uid);
        if (savedDevice) {
          setSelectedDevice(savedDevice);
        }
      }
    };

    loadDevicePreference();
    
    // Set iframe error immediately for blocked domains
    if (isDomainBlocked) {
      setIframeError(true);
      setLoading(false);
    }
  }, [user, isDomainBlocked]);

  const handleDeviceChange = async (device: DeviceType) => {
    setSelectedDevice(device);
    setLoading(true);
    
    // Save preference to Firebase
    if (user) {
      await firestoreService.saveDevicePreference(user.uid, device);
    }
  };

  const config = deviceConfigs[selectedDevice];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="bg-white rounded-2xl shadow-lg p-6"
    >
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Website Preview</h3>
        
        {/* Device Toggle */}
        <div className="flex bg-gray-100 rounded-lg p-1">
          {Object.entries(deviceConfigs).map(([device, deviceConfig]) => {
            const IconComponent = deviceConfig.icon;
            const isSelected = selectedDevice === device;
            
            return (
              <button
                key={device}
                onClick={() => handleDeviceChange(device as DeviceType)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all duration-200 ${
                  isSelected 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200'
                }`}
              >
                <IconComponent className="h-4 w-4" />
                <span className="font-medium">{deviceConfig.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Preview Container */}
      <div className="relative bg-gray-100 rounded-lg p-4 overflow-hidden">
        <div className="flex justify-center">
          <motion.div
            key={selectedDevice}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="relative bg-white rounded-lg shadow-lg overflow-hidden"
            style={{ 
              width: config.width,
              maxWidth: '100%',
              height: config.height
            }}
          >
            {loading && (
              <div className="absolute inset-0 bg-white flex items-center justify-center z-10">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                  <p className="text-sm text-gray-600">Loading preview...</p>
                </div>
              </div>
            )}
            
            {!iframeError && !isDomainBlocked ? (
              <iframe
                src={url}
                className="w-full h-full border-0"
                title={`${config.label} preview of ${url}`}
                onLoad={() => setLoading(false)}
                onError={() => setIframeError(true)}
                sandbox="allow-scripts allow-same-origin"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg">
                <div className="text-center p-6">
                  <div className="text-gray-400 mb-4">
                    <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Preview Not Available</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    {isDomainBlocked 
                      ? "This website blocks iframe embedding for security reasons."
                      : "This website cannot be displayed in a preview frame due to security restrictions."
                    }
                  </p>
                  <a 
                    href={url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Open in New Tab
                  </a>
                </div>
              </div>
            )}
          </motion.div>
        </div>
        
        {/* Device Info */}
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            Viewing in {config.label} mode
            {selectedDevice !== 'desktop' && (
              <span className="ml-2 text-blue-600 font-medium">
                ({config.width} width)
              </span>
            )}
          </p>
        </div>
      </div>
    </motion.div>
  );
}