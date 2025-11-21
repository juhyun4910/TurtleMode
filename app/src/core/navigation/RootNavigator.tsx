import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuthStore } from '../store';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';

export const RootNavigator = () => {
  const { user, isOnboarded, setUser, setOnboarded } = useAuthStore();

  const handleAuthComplete = () => {
    // 임시로 유저 설정 (실제로는 Firebase Auth 연동)
    setUser({
      uid: 'temp-user-id',
      email: 'user@example.com',
      displayName: '사용자',
      photoURL: null,
      isPremium: false,
    });
    setOnboarded(true);
  };

  const isAuthenticated = user !== null && isOnboarded;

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
