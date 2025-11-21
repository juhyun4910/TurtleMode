import React, { useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthStackParamList } from './types';

import { LoginScreen } from '../../features/auth/screens/LoginScreen';
import { OnboardingScreen } from '../../features/auth/screens/OnboardingScreen';
import { PermissionScreen } from '../../features/auth/screens/PermissionScreen';

const Stack = createNativeStackNavigator<AuthStackParamList>();

interface AuthNavigatorProps {
  onAuthComplete: () => void;
}

export const AuthNavigator = ({ onAuthComplete }: AuthNavigatorProps) => {
  const [currentStep, setCurrentStep] = useState<'login' | 'onboarding' | 'permission'>('login');

  const handleLogin = () => {
    // TODO: 실제 Google 로그인 구현
    setCurrentStep('onboarding');
  };

  const handleOnboardingComplete = () => {
    setCurrentStep('permission');
  };

  const handlePermissionComplete = () => {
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
