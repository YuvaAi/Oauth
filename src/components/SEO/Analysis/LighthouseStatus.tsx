import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import { netlifyLighthouseService } from '../../services/netlifyLighthouseService';

interface LighthouseStatusProps {
  onStatusChange?: (isAvailable: boolean) => void;
}

export const LighthouseStatus: React.FC<LighthouseStatusProps> = ({ onStatusChange }) => {
  const [status, setStatus] = useState<{
    available: boolean;
    message: string;
    loading: boolean;
  }>({
    available: false,
    message: 'Checking Lighthouse function...',
    loading: true
  });

  useEffect(() => {
    checkLighthouseStatus();
  }, []);

  const checkLighthouseStatus = async () => {
    try {
      const result = await netlifyLighthouseService.getStatus();
      setStatus({
        available: result.available,
        message: result.message,
        loading: false
      });
      
      if (onStatusChange) {
        onStatusChange(result.available);
      }
    } catch (error) {
      setStatus({
        available: false,
        message: 'Failed to check Lighthouse function status',
        loading: false
      });
      
      if (onStatusChange) {
        onStatusChange(false);
      }
    }
  };

  const getStatusIcon = () => {
    if (status.loading) {
      return <Loader2 className="w-4 h-4 animate-spin" />;
    }
    
    if (status.available) {
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
    
    return <XCircle className="w-4 h-4 text-red-500" />;
  };

  const getStatusColor = () => {
    if (status.loading) return 'text-blue-600';
    if (status.available) return 'text-green-600';
    return 'text-red-600';
  };

  return (
    <div className="flex items-center space-x-2 text-sm">
      {getStatusIcon()}
      <span className={getStatusColor()}>
        {status.message}
      </span>
      {!status.loading && (
        <button
          onClick={checkLighthouseStatus}
          className="ml-2 text-blue-600 hover:text-blue-800 underline"
        >
          Refresh
        </button>
      )}
    </div>
  );
};

export default LighthouseStatus;
