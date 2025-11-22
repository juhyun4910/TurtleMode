import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LayoutDashboard, ShieldBan, Bell, User } from 'lucide-react-native';
import { MainTabParamList, DashboardStackParamList } from './types';
import { colors } from '../../shared/theme/colors';
import { theme } from '../../shared/theme';

import { DashboardScreen } from '../../features/dashboard/screens/DashboardScreen';
import { StatisticsDetailScreen } from '../../features/dashboard/screens/StatisticsDetailScreen';
import { DailyTimelineScreen } from '../../features/dashboard/screens/DailyTimelineScreen';
import { BlockingScreen } from '../../features/blocking/screens/BlockingScreen';
import { NotificationScreen } from '../../features/notification/screens/NotificationScreen';
import { ProfileScreen } from '../../features/profile/screens/ProfileScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<DashboardStackParamList>();

// Dashboard Stack (Dashboard + StatisticsDetail + DailyTimeline)
const DashboardStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="DashboardHome" component={DashboardScreen} />
      <Stack.Screen name="StatisticsDetail" component={StatisticsDetailScreen} />
      <Stack.Screen name="DailyTimeline" component={DailyTimelineScreen} />
    </Stack.Navigator>
  );
};

export const MainTabNavigator = () => {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary[400],
        tabBarInactiveTintColor: colors.text.tertiary,
        tabBarStyle: {
          ...styles.tabBar,
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
        },
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardStack}
        options={{
          tabBarLabel: '대시보드',
          tabBarIcon: ({ focused, color }) => (
            <LayoutDashboard size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
          ),
        }}
      />
      <Tab.Screen
        name="Blocking"
        component={BlockingScreen}
        options={{
          tabBarLabel: '앱 차단',
          tabBarIcon: ({ focused, color }) => (
            <ShieldBan size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
          ),
        }}
      />
      <Tab.Screen
        name="Notification"
        component={NotificationScreen}
        options={{
          tabBarLabel: '알림',
          tabBarIcon: ({ focused, color }) => (
            <Bell size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: '프로필',
          tabBarIcon: ({ focused, color }) => (
            <User size={22} color={color} strokeWidth={focused ? 2.5 : 2} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.background.primary,
    borderTopColor: colors.border.light,
    height: 60,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: theme.fontSize.xs,
    fontWeight: '500',
  },
});
