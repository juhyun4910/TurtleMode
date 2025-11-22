import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuthStore } from '../store';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';

export const RootNavigator = () => {
  const { user, isOnboarded, setOnboarded, initialize } = useAuthStore();

  useEffect(() => {
    // 앱 시작 시 Auth 초기화 (저장된 세션 복원)
    console.log('[RootNavigator] 초기화 시작');
    initialize();
  }, [initialize]);

  const handleAuthComplete = () => {
    // 로그인 완료 후 onboarding만 완료 처리
    console.log('[RootNavigator] handleAuthComplete 호출');
    setOnboarded(true);
  };

  const isAuthenticated = user !== null && isOnboarded;

  console.log('[RootNavigator] 상태:', {
    hasUser: !!user,
    isOnboarded,
    isAuthenticated
  });

  return (
    <NavigationContainer>
      {isAuthenticated ? (
        <MainTabNavigator />
      ) : (
        <AuthNavigator onAuthComplete={handleAuthComplete} />
      )}
    </NavigationContainer>
  );
};
