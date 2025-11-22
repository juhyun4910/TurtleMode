import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../../shared/theme/colors';
import { theme } from '../../../shared/theme';
import { useAuthStore } from '../../../core/store/useAuthStore';

interface LoginScreenProps {
  onLogin: () => void;
}

export const LoginScreen = ({ onLogin }: LoginScreenProps) => {
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isKakaoLoading, setIsKakaoLoading] = useState(false);
  const signInWithGoogle = useAuthStore((state) => state.signInWithGoogle);
  const signInWithKakao = useAuthStore((state) => state.signInWithKakao);
  const isOnboarded = useAuthStore((state) => state.isOnboarded);

  const handleGoogleLogin = async () => {
    try {
      setIsGoogleLoading(true);
      console.log('[LoginScreen] Google login 시작');
      await signInWithGoogle();
      console.log('[LoginScreen] Google login 완료');

      // 온보딩을 완료하지 않은 신규 사용자만 온보딩 화면으로 이동
      const currentOnboardingStatus = useAuthStore.getState().isOnboarded;
      if (!currentOnboardingStatus) {
        console.log('[LoginScreen] 신규 사용자 - 온보딩 시작');
        onLogin();
      } else {
        console.log('[LoginScreen] 기존 사용자 - 대시보드로 이동');
      }
    } catch (error) {
      console.error('[LoginScreen] Google login error:', error);
      Alert.alert(
        '로그인 실패',
        'Google 로그인에 실패했습니다. 다시 시도해주세요.',
        [{ text: '확인' }]
      );
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleKakaoLogin = async () => {
    try {
      setIsKakaoLoading(true);
      console.log('[LoginScreen] Kakao login 시작');
      await signInWithKakao();
      console.log('[LoginScreen] Kakao login 완료');

      // 온보딩을 완료하지 않은 신규 사용자만 온보딩 화면으로 이동
      const currentOnboardingStatus = useAuthStore.getState().isOnboarded;
      if (!currentOnboardingStatus) {
        console.log('[LoginScreen] 신규 사용자 - 온보딩 시작');
        onLogin();
      } else {
        console.log('[LoginScreen] 기존 사용자 - 대시보드로 이동');
      }
    } catch (error) {
      console.error('[LoginScreen] Kakao login error:', error);
      Alert.alert(
        '로그인 실패',
        'Kakao 로그인에 실패했습니다. 다시 시도해주세요.',
        [{ text: '확인' }]
      );
    } finally {
      setIsKakaoLoading(false);
    }
  };

  const isLoading = isGoogleLoading || isKakaoLoading;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Image
            source={require('../../../../assets/images/mascot.png')}
            style={styles.mascot}
            resizeMode="contain"
          />
          <Text style={styles.appName}>TurtleMode</Text>
          <Text style={styles.tagline}>집중의 시작, 쉽게 톤업하세요</Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.kakaoButton}
            onPress={handleKakaoLogin}
            disabled={isLoading}
          >
            {isKakaoLoading ? (
              <ActivityIndicator color="#000000" />
            ) : (
              <>
                <View style={styles.kakaoIcon} />
                <Text style={styles.kakaoButtonText}>Kakao로 계속하기</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.googleButton}
            onPress={handleGoogleLogin}
            disabled={isLoading}
          >
            {isGoogleLoading ? (
              <ActivityIndicator color={colors.primary[400]} />
            ) : (
              <>
                <Text style={styles.googleIcon}>G</Text>
                <Text style={styles.googleButtonText}>Google로 계속하기</Text>
              </>
            )}
          </TouchableOpacity>

          <Text style={styles.termsText}>
            계속 진행하면{' '}
            <Text style={styles.termsLink}>이용약관</Text> 및{' '}
            <Text style={styles.termsLink}>개인정보처리방침</Text>에 동의하게 됩니다.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    padding: theme.spacing.lg,
  },
  logoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mascot: {
    width: 180,
    height: 180,
    marginBottom: theme.spacing.lg,
  },
  appName: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.primary[400],
    marginBottom: theme.spacing.sm,
  },
  tagline: {
    fontSize: theme.fontSize.lg,
    color: colors.text.secondary,
  },
  buttonContainer: {
    paddingBottom: theme.spacing.xl,
  },
  kakaoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE500',
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  kakaoIcon: {
    width: 20,
    height: 20,
    backgroundColor: '#000000',
    borderRadius: 10,
    marginRight: theme.spacing.sm,
  },
  kakaoButtonText: {
    fontSize: theme.fontSize.md,
    color: '#000000',
    fontWeight: '600',
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.default,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  googleIcon: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary[400],
    marginRight: theme.spacing.sm,
  },
  googleButtonText: {
    fontSize: theme.fontSize.md,
    color: colors.text.primary,
    fontWeight: '500',
  },
  termsText: {
    fontSize: theme.fontSize.sm,
    color: colors.text.tertiary,
    textAlign: 'center',
    lineHeight: 20,
  },
  termsLink: {
    color: colors.primary[400],
    textDecorationLine: 'underline',
  },
});
