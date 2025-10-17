import React, { useState } from 'react';
import { useAuth } from '../Contexts/AuthContext';
import { getCredentials } from '../firebase/firestore';
import { checkInstagramPermissions } from '../api/instagram';
import { UserCredentials } from '../firebase/types';

const InstagramPermissionGuide: React.FC = () => {
  const { currentUser } = useAuth();
  const [credentials, setCredentials] = useState<UserCredentials | null>(null);
  const [permissionCheck, setPermissionCheck] = useState<any>(null);
  const [isChecking, setIsChecking] = useState(false);

  const loadCredentials = async () => {
    if (!currentUser) return;

    try {
      const { success, data } = await getCredentials(currentUser.uid);
      if (success && data) {
        const instagramCred = data.find((cred: UserCredentials) => cred.type === 'instagram');
        setCredentials(instagramCred || null);
      }
    } catch (error) {
      console.error('Error loading credentials:', error);
    }
  };

  const checkPermissions = async () => {
    if (!credentials?.accessToken) return;

    setIsChecking(true);
    try {
      const result = await checkInstagramPermissions(credentials.accessToken);
      setPermissionCheck(result);
    } catch (error) {
      console.error('Error checking permissions:', error);
      setPermissionCheck({ success: false, error: 'Failed to check permissions' });
    } finally {
      setIsChecking(false);
    }
  };

  React.useEffect(() => {
    loadCredentials();
  }, [currentUser]);

  return (
    <div className="bg-bg-alt rounded-xl shadow-md shadow-purple border border-border-purple p-6 max-w-4xl mx-auto hover:shadow-purple-strong transition-all duration-250 animate-slide-in-top">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-text text-glow">
          🔥 Instagram Permission Guide
        </h3>
        <button
          onClick={loadCredentials}
          className="bg-gradient-button text-primary-contrast px-4 py-2 rounded-lg hover:bg-gradient-reverse text-sm font-medium shadow-purple hover:shadow-purple-strong transition-all duration-250"
        >
          Refresh
        </button>
      </div>

      {/* Error Explanation */}
      <div className="bg-red-50 border-2 border-red-200 p-4 rounded-lg mb-6">
        <h4 className="text-lg font-bold text-red-800 mb-2">🚨 Current Error</h4>
        <p className="text-red-700 mb-2">
          <strong>Error:</strong> (#10) Requires instagram_content_publish permission to manage the object
        </p>
        <p className="text-red-700">
          This means your Facebook app doesn't have the required permission to publish to Instagram.
        </p>
      </div>

      {/* Permission Check */}
      {credentials && (
        <div className="bg-blue-50 p-4 rounded-lg mb-6">
          <h4 className="font-medium text-gray-900 mb-2">Permission Status:</h4>
          <button
            onClick={checkPermissions}
            disabled={isChecking}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 mb-4"
          >
            {isChecking ? 'Checking...' : 'Check Instagram Permissions'}
          </button>
          
          {permissionCheck && (
            <div className="mt-4 p-3 rounded-lg bg-white border">
              <div className="font-medium mb-2">
                Status: {permissionCheck.success ? '✅ All Permissions Granted' : '❌ Missing Permissions'}
              </div>
              
              {permissionCheck.permissions && (
                <div className="text-green-600 text-sm mb-2">
                  <strong>Granted Permissions:</strong> {permissionCheck.permissions.join(', ')}
                </div>
              )}
              
              {permissionCheck.missingPermissions && (
                <div className="text-red-600 text-sm mb-2">
                  <strong>Missing Permissions:</strong> {permissionCheck.missingPermissions.join(', ')}
                </div>
              )}
              
              {permissionCheck.error && (
                <div className="text-red-600 text-sm">
                  <strong>Error:</strong> {permissionCheck.error}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Solution Steps */}
      <div className="bg-yellow-50 p-4 rounded-lg mb-6">
        <h4 className="text-lg font-bold text-yellow-800 mb-3">🛠️ How to Fix This Issue</h4>
        
        <div className="space-y-4">
          <div className="bg-white p-3 rounded border">
            <h5 className="font-semibold text-gray-900 mb-2">Step 1: Facebook App Review</h5>
            <p className="text-sm text-gray-700 mb-2">
              The <code className="bg-gray-100 px-2 py-1 rounded text-xs">instagram_content_publish</code> permission requires Facebook App Review.
            </p>
            <ol className="text-sm text-gray-700 list-decimal list-inside space-y-1">
              <li>Go to <a href="https://developers.facebook.com/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Facebook Developers Console</a></li>
              <li>Select your app → App Review → Permissions and Features</li>
              <li>Find "instagram_content_publish" and click "Request"</li>
              <li>Submit your app for review with required documentation</li>
              <li>Wait for Facebook's approval (can take 1-7 days)</li>
            </ol>
          </div>

          <div className="bg-white p-3 rounded border">
            <h5 className="font-semibold text-gray-900 mb-2">Step 2: Alternative Solutions</h5>
            <div className="text-sm text-gray-700 space-y-2">
              <p><strong>Option A:</strong> Use Instagram Business Account with proper permissions</p>
              <p><strong>Option B:</strong> Implement Instagram Basic Display API (read-only)</p>
              <p><strong>Option C:</strong> Use third-party Instagram publishing services</p>
            </div>
          </div>

          <div className="bg-white p-3 rounded border">
            <h5 className="font-semibold text-gray-900 mb-2">Step 3: Test Permissions</h5>
            <p className="text-sm text-gray-700">
              After getting approval, use the "Check Instagram Permissions" button above to verify your permissions are working.
            </p>
          </div>
        </div>
      </div>

      {/* Technical Details */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2">Technical Details</h4>
        <div className="text-sm text-gray-700 space-y-2">
          <p><strong>Required Permissions:</strong></p>
          <ul className="list-disc list-inside ml-4 space-y-1">
            <li><code className="bg-gray-100 px-1 rounded">instagram_basic</code> - Basic Instagram access</li>
            <li><code className="bg-gray-100 px-1 rounded">instagram_content_publish</code> - Publish to Instagram (REQUIRES REVIEW)</li>
            <li><code className="bg-gray-100 px-1 rounded">pages_show_list</code> - List Facebook pages</li>
          </ul>
          
          <p className="mt-3"><strong>App Review Requirements:</strong></p>
          <ul className="list-disc list-inside ml-4 space-y-1">
            <li>App must be in production mode</li>
            <li>Must provide use case documentation</li>
            <li>Must demonstrate compliance with Instagram policies</li>
            <li>Must show user consent for content publishing</li>
          </ul>
        </div>
      </div>

      {/* Contact Information */}
      <div className="bg-green-50 p-4 rounded-lg mt-4">
        <h4 className="font-medium text-green-800 mb-2">Need Help?</h4>
        <p className="text-sm text-green-700">
          If you need assistance with the Facebook App Review process or have questions about Instagram API permissions, 
          please contact your development team or refer to the 
          <a href="https://developers.facebook.com/docs/instagram-api/getting-started" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline ml-1">
            Instagram API Documentation
          </a>.
        </p>
      </div>
    </div>
  );
};

export default InstagramPermissionGuide;
