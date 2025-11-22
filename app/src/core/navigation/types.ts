import { NavigatorScreenParams } from '@react-navigation/native';

// Auth Stack
export type AuthStackParamList = {
  Login: undefined;
  Onboarding: undefined;
  Permission: undefined;
};

// Dashboard Stack Navigator
export type DashboardStackParamList = {
  DashboardHome: undefined;
  StatisticsDetail: undefined;
  DailyTimeline: undefined;
};

// Main Tab Navigator
export type MainTabParamList = {
  Dashboard: NavigatorScreenParams<DashboardStackParamList>;
  Blocking: undefined;
  Notification: undefined;
  Profile: undefined;
};

// Root Navigator
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  AppSelect: { mode: 'blocking' | 'notification' };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
