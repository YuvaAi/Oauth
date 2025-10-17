import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { DevicePreviewSettings, DeviceType } from '../types';

export const firestoreService = {
  async saveDevicePreference(userId: string, device: DeviceType): Promise<void> {
    try {
      const settings: DevicePreviewSettings = {
        userId,
        selectedDevice: device,
        lastUpdated: Date.now()
      };
      
      await setDoc(doc(db, 'devicePreferences', userId), settings);
    } catch (error) {
      console.error('Failed to save device preference:', error);
    }
  },

  async getDevicePreference(userId: string): Promise<DeviceType | null> {
    try {
      const docRef = doc(db, 'devicePreferences', userId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data() as DevicePreviewSettings;
        return data.selectedDevice;
      }
      
      return null;
    } catch (error) {
      console.error('Failed to get device preference:', error);
      return null;
    }
  }
};