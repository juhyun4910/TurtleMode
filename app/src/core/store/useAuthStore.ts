import { create } from 'zustand';
import { authService } from '../../services/auth.service';
import { supabase } from '../../lib/supabase';
import type { User as SupabaseUser } from '@supabase/supabase-js';

interface User {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  isPremium: boolean;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isOnboarded: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setOnboarded: (onboarded: boolean) => void;
  signInWithGoogle: () => Promise<void>;
  signInWithKakao: () => Promise<void>;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

// Supabase User를 앱의 User 타입으로 변환
const mapSupabaseUser = (supabaseUser: SupabaseUser | null): User | null => {
  if (!supabaseUser) return null;

  return {
    uid: supabaseUser.id,
    email: supabaseUser.email || '',
    displayName: supabaseUser.user_metadata?.full_name ||
                 supabaseUser.user_metadata?.name ||
                 null,
    photoURL: supabaseUser.user_metadata?.avatar_url ||
              supabaseUser.user_metadata?.picture ||
              null,
    isPremium: false, // TODO: 프리미엄 상태는 DB에서 가져와야 함
  };
};

// DB에서 온보딩 완료 상태 가져오기 (RPC 함수 사용)
const getOnboardingStatus = async (userId: string): Promise<boolean> => {
  try {
    const { data, error } = await supabase
      .rpc('get_user_onboarding_status', { user_id: userId });

    if (error) {
      console.error('[AuthStore] 온보딩 상태 조회 실패:', error);
      return false;
    }

    return data ?? false;
  } catch (error) {
    console.error('[AuthStore] 온보딩 상태 조회 에러:', error);
    return false;
  }
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isOnboarded: false,

  setUser: (user) => set({ user }),
  setLoading: (isLoading) => set({ isLoading }),
  setOnboarded: (isOnboarded) => set({ isOnboarded }),

  signInWithGoogle: async () => {
    try {
      console.log('[AuthStore] Google 로그인 시작');
      set({ isLoading: true });
      const { data, error } = await authService.signInWithGoogle();

      console.log('[AuthStore] Google 로그인 응답:', { data: !!data, error: !!error });

      if (error) {
        console.error('[AuthStore] Google Sign In failed:', error);
        throw error;
      }

      if (data?.user) {
        const mappedUser = mapSupabaseUser(data.user);
        const isOnboarded = await getOnboardingStatus(data.user.id);
        console.log('[AuthStore] User 설정:', mappedUser, '온보딩 완료:', isOnboarded);
        set({ user: mappedUser, isOnboarded });
      } else {
        console.warn('[AuthStore] data.user가 없음:', data);
      }
    } catch (error) {
      console.error('[AuthStore] Sign in error:', error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  signInWithKakao: async () => {
    try {
      console.log('[AuthStore] Kakao 로그인 시작');
      set({ isLoading: true });
      const { data, error } = await authService.signInWithKakao();

      console.log('[AuthStore] Kakao 로그인 응답:', { data: !!data, error: !!error });

      if (error) {
        console.error('[AuthStore] Kakao Sign In failed:', error);
        throw error;
      }

      if (data?.user) {
        const mappedUser = mapSupabaseUser(data.user);
        const isOnboarded = await getOnboardingStatus(data.user.id);
        console.log('[AuthStore] User 설정:', mappedUser, '온보딩 완료:', isOnboarded);
        set({ user: mappedUser, isOnboarded });
      } else {
        console.warn('[AuthStore] data.user가 없음:', data);
      }
    } catch (error) {
      console.error('[AuthStore] Sign in error:', error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    try {
      await authService.signOut();
      set({ user: null, isOnboarded: false });
    } catch (error) {
      console.error('Logout error:', error);
    }
  },

  initialize: async () => {
    try {
      console.log('[AuthStore] Auth 초기화 시작');
      set({ isLoading: true });

      // 저장된 세션 복원
      const { data: session } = await authService.getSession();
      console.log('[AuthStore] 세션 복원:', { hasSession: !!session, hasUser: !!session?.user });

      if (session?.user) {
        const mappedUser = mapSupabaseUser(session.user);
        const isOnboarded = await getOnboardingStatus(session.user.id);
        console.log('[AuthStore] 세션에서 User 복원:', mappedUser, '온보딩 완료:', isOnboarded);
        set({ user: mappedUser, isOnboarded });
      }

      // Auth 상태 변화 구독
      authService.onAuthStateChange(async (supabaseUser) => {
        console.log('[AuthStore] Auth 상태 변화:', { hasUser: !!supabaseUser });
        const mappedUser = mapSupabaseUser(supabaseUser);
        if (mappedUser && supabaseUser) {
          const isOnboarded = await getOnboardingStatus(supabaseUser.id);
          console.log('[AuthStore] Auth 상태 변화 - 온보딩 완료:', isOnboarded);
          set({ user: mappedUser, isOnboarded });
        } else {
          // 로그아웃
          set({ user: null, isOnboarded: false });
        }
      });
    } catch (error) {
      console.error('[AuthStore] Initialize auth error:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  completeOnboarding: async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('No authenticated user');
      }

      console.log('[AuthStore] 온보딩 완료 처리 시작');

      // RPC 함수로 온보딩 완료 상태 저장
      const { error } = await supabase
        .rpc('complete_user_onboarding', { user_id: user.id });

      if (error) {
        console.error('[AuthStore] 온보딩 완료 처리 실패:', error);
        throw error;
      }

      console.log('[AuthStore] 온보딩 완료 처리 성공');
      set({ isOnboarded: true });
    } catch (error) {
      console.error('[AuthStore] Complete onboarding error:', error);
      throw error;
    }
  },
}));
