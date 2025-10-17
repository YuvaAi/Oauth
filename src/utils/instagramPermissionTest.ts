// Instagram Permission Test Utility
import { checkInstagramPermissions } from '../api/instagram';

export interface PermissionTestResult {
  success: boolean;
  hasRequiredPermissions: boolean;
  missingPermissions: string[];
  error?: string;
}

/**
 * Test Instagram permissions for a given access token
 * This utility helps diagnose permission issues
 */
export async function testInstagramPermissions(
  accessToken: string
): Promise<PermissionTestResult> {
  try {
    console.log('🧪 Testing Instagram permissions...');
    
    const result = await checkInstagramPermissions(accessToken);
    
    if (!result.success) {
      return {
        success: false,
        hasRequiredPermissions: false,
        missingPermissions: [],
        error: result.error
      };
    }

    const requiredPermissions = [
      'instagram_basic',
      'instagram_content_publish',
      'pages_show_list'
    ];

    const missingPermissions = result.missingPermissions || [];
    const hasRequiredPermissions = missingPermissions.length === 0;

    console.log('📋 Permission test results:', {
      hasRequiredPermissions,
      missingPermissions,
      grantedPermissions: result.permissions
    });

    return {
      success: true,
      hasRequiredPermissions,
      missingPermissions,
      error: undefined
    };

  } catch (error) {
    console.error('❌ Permission test failed:', error);
    return {
      success: false,
      hasRequiredPermissions: false,
      missingPermissions: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Generate a user-friendly permission status message
 */
export function generatePermissionStatusMessage(result: PermissionTestResult): string {
  if (!result.success) {
    return `❌ Permission check failed: ${result.error}`;
  }

  if (result.hasRequiredPermissions) {
    return '✅ All required Instagram permissions are granted. You can publish to Instagram.';
  }

  const missingList = result.missingPermissions.join(', ');
  
  if (result.missingPermissions.includes('instagram_content_publish')) {
    return `❌ Missing critical permission: instagram_content_publish. This requires Facebook App Review. Missing permissions: ${missingList}`;
  }

  return `⚠️ Missing some permissions: ${missingList}. Some features may not work properly.`;
}

/**
 * Get recommended actions based on permission status
 */
export function getRecommendedActions(result: PermissionTestResult): string[] {
  const actions: string[] = [];

  if (!result.success) {
    actions.push('Check your access token and try again');
    actions.push('Verify your Facebook app configuration');
    return actions;
  }

  if (result.hasRequiredPermissions) {
    actions.push('All permissions are granted - Instagram publishing should work');
    return actions;
  }

  if (result.missingPermissions.includes('instagram_content_publish')) {
    actions.push('Submit your app for Facebook App Review with instagram_content_publish permission');
    actions.push('Contact your administrator to request app review');
    actions.push('Consider using alternative Instagram publishing methods');
  }

  if (result.missingPermissions.includes('instagram_basic')) {
    actions.push('Re-authenticate with Facebook to get instagram_basic permission');
    actions.push('Check your Instagram account is connected to Facebook');
  }

  if (result.missingPermissions.includes('pages_show_list')) {
    actions.push('Re-authenticate with Facebook to get pages_show_list permission');
    actions.push('Ensure your Facebook page is properly connected');
  }

  return actions;
}
