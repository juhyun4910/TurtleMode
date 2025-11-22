import { NativeModules, Platform } from 'react-native';

const { AppBlocker } = NativeModules;

export interface AppInfo {
  packageName: string;
  appName: string;
  icon?: string;
}

export interface AppBlockerAPI {
  // 권한 확인
  hasUsageStatsPermission(): Promise<boolean>;
  hasOverlayPermission(): Promise<boolean>;
  hasNotificationPermission(): Promise<boolean>;
  hasAllRequiredPermissions(): Promise<boolean>;

  // 권한 요청
  requestUsageStatsPermission(): Promise<boolean>;
  requestOverlayPermission(): Promise<boolean>;

  // 앱 목록
  getInstalledApps(): Promise<AppInfo[]>;

  // 차단 제어
  startBlocking(packageNames: string[]): Promise<boolean>;
  stopBlocking(): Promise<boolean>;
  getBlockedPackages(): Promise<string[]>;
  isBlocking(): Promise<boolean>;
}

const createMockAPI = (): AppBlockerAPI => ({
  hasUsageStatsPermission: () => Promise.resolve(false),
  hasOverlayPermission: () => Promise.resolve(false),
  hasNotificationPermission: () => Promise.resolve(false),
  hasAllRequiredPermissions: () => Promise.resolve(false),
  requestUsageStatsPermission: () => Promise.resolve(false),
  requestOverlayPermission: () => Promise.resolve(false),
  getInstalledApps: () => Promise.resolve([]),
  startBlocking: () => Promise.resolve(false),
  stopBlocking: () => Promise.resolve(false),
  getBlockedPackages: () => Promise.resolve([]),
  isBlocking: () => Promise.resolve(false),
});

export const AppBlockerModule: AppBlockerAPI = Platform.OS === 'android' && AppBlocker
  ? {
      hasUsageStatsPermission: () => AppBlocker.hasUsageStatsPermission(),
      hasOverlayPermission: () => AppBlocker.hasOverlayPermission(),
      hasNotificationPermission: () => AppBlocker.hasNotificationPermission(),
      hasAllRequiredPermissions: () => AppBlocker.hasAllRequiredPermissions(),
      requestUsageStatsPermission: () => AppBlocker.requestUsageStatsPermission(),
      requestOverlayPermission: () => AppBlocker.requestOverlayPermission(),
      getInstalledApps: () => AppBlocker.getInstalledApps(),
      startBlocking: (packageNames: string[]) => AppBlocker.startBlocking(packageNames),
      stopBlocking: () => AppBlocker.stopBlocking(),
      getBlockedPackages: () => AppBlocker.getBlockedPackages(),
      isBlocking: () => AppBlocker.isBlocking(),
    }
  : createMockAPI();
