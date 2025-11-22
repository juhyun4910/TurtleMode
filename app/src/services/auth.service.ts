import { Platform } from 'react-native';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import * as Crypto from 'expo-crypto';
import { supabase } from '../lib/supabase';

WebBrowser.maybeCompleteAuthSession();

export const authService = {
  /**
   * OAuth 로그인 공통 로직
   */
  async signInWithOAuth(provider: 'google' | 'kakao') {
    try {
      console.log(`[authService] ${provider} OAuth 시작, Platform:`, Platform.OS);

      if (Platform.OS === 'web') {
        // Web 플랫폼: Supabase의 기본 OAuth 사용
        console.log('[authService] Web OAuth 리다이렉트');
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider,
          options: {
            redirectTo: window.location.origin,
          },
        });

        if (error) throw error;
        // Web에서는 리다이렉트되므로 여기까지 도달하지 않을 수 있음
        return { data, error: null };
      } else {
        // iOS/Android: expo-auth-session 사용
        console.log('[authService] Mobile OAuth 시작');

        // Expo Go에서는 scheme 파라미터가 무시되므로 직접 URL 생성
        // Expo Go: exp://IP:PORT 사용 (자동 생성)
        // Production: turtlemode://auth/callback 사용
        const redirectUrl = AuthSession.makeRedirectUri({
          path: 'auth/callback',
        });

        console.log('[authService] Redirect URL:', redirectUrl);

        const { data, error } = await supabase.auth.signInWithOAuth({
          provider,
          options: {
            redirectTo: redirectUrl,
            skipBrowserRedirect: true,
          },
        });

        console.log('[authService] OAuth URL:', data?.url);

        if (error) throw error;
        if (!data?.url) throw new Error('No OAuth URL returned');

        // OAuth URL로 브라우저 열기
        console.log('[authService] 브라우저 열기');
        const result = await WebBrowser.openAuthSessionAsync(
          data.url,
          redirectUrl
        );

        console.log('[authService] 브라우저 결과:', result.type);

        if (result.type === 'success') {
          const { url } = result;
          console.log('[authService] Success URL:', url);

          const params = new URLSearchParams(url.split('#')[1] || url.split('?')[1]);
          const accessToken = params.get('access_token');
          const refreshToken = params.get('refresh_token');

          console.log('[authService] 토큰 파싱:', {
            hasAccessToken: !!accessToken,
            hasRefreshToken: !!refreshToken
          });

          if (accessToken && refreshToken) {
            const { data: session, error: sessionError } =
              await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken,
              });

            console.log('[authService] 세션 설정 완료:', !!session.user);

            if (sessionError) throw sessionError;
            return { data: session, error: null };
          }
        }

        throw new Error(`OAuth flow cancelled or failed: ${result.type}`);
      }
    } catch (error) {
      console.error(`[authService] ${provider} Sign In Error:`, error);
      return { data: null, error };
    }
  },

  /**
   * Google OAuth 로그인
   */
  async signInWithGoogle() {
    return this.signInWithOAuth('google');
  },

  /**
   * Kakao OAuth 로그인
   */
  async signInWithKakao() {
    return this.signInWithOAuth('kakao');
  },

  /**
   * 로그아웃
   */
  async signOut() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return { error: null };
    } catch (error) {
      console.error('Sign Out Error:', error);
      return { error };
    }
  },

  /**
   * 현재 세션 가져오기
   */
  async getSession() {
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      return { data: data.session, error: null };
    } catch (error) {
      console.error('Get Session Error:', error);
      return { data: null, error };
    }
  },

  /**
   * Auth 상태 변화 구독
   */
  onAuthStateChange(callback: (user: any) => void) {
    return supabase.auth.onAuthStateChange((_event, session) => {
      callback(session?.user ?? null);
    });
  },
};
