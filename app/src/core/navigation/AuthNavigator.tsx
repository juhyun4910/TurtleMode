import React, { useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthStackParamList } from './types';
import { useAuthStore } from '../store/useAuthStore';

import { LoginScreen } from '../../features/auth/screens/LoginScreen';
import { OnboardingScreen } from '../../features/auth/screens/OnboardingScreen';
import { PermissionScreen } from '../../features/auth/screens/PermissionScreen';

const Stack = createNativeStackNavigator<AuthStackParamList>();

interface AuthNavigatorProps {
  onAuthComplete: () => void;
}

export const AuthNavigator = ({ onAuthComplete }: AuthNavigatorProps) => {
  const [currentStep, setCurrentStep] = useState<'login' | 'onboarding' | 'permission'>('login');
  const { completeOnboarding } = useAuthStore();

  const handleLogin = () => {
    // TODO: 실제 Google 로그인 구현
    setCurrentStep('onboarding');
  };

  const handleOnboardingComplete = () => {
    setCurrentStep('permission');
  };

  const handlePermissionComplete = async () => {
    try {
      // 온보딩 완료를 DB에 저장
      await completeOnboarding();
      console.log('[AuthNavigator] 온보딩 완료 처리됨');
    } catch (error) {
      console.error('[AuthNavigator] 온보딩 완료 처리 실패:', error);
    }
    onAuthComplete();
  };

  if (currentStep === 'login') {
    return <LoginScreen onLogin={handleLogin} />;
  }

  if (currentStep === 'onboarding') {
    return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  }

  return <PermissionScreen onComplete={handlePermissionComplete} />;
};
