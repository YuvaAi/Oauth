export interface User {
  uid: string;
  email: string;
  displayName?: string;
}


// Real Lighthouse data types
export interface LighthouseMetrics {
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  cumulativeLayoutShift: number;
  totalBlockingTime: number;
  speedIndex: number;
}

export interface LighthouseOpportunity {
  id: string;
  title: string;
  description: string;
  score: number;
  savings: number;
  details: string;
}


export interface ChartData {
  name: string;
  value: number;
  color: string;
}

export interface DevicePreviewSettings {
  userId: string;
  selectedDevice: 'desktop' | 'tablet' | 'mobile';
  lastUpdated: number;
}


export type DeviceType = 'desktop' | 'tablet' | 'mobile';