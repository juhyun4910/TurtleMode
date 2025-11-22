import { create } from 'zustand';
import { authService } from '../../services/auth.service';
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
        console.log('[AuthStore] User 설정:', mappedUser);
        set({ user: mappedUser, isOnboarded: true });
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
        console.log('[AuthStore] User 설정:', mappedUser);
        set({ user: mappedUser, isOnboarded: true });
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
        console.log('[AuthStore] 세션에서 User 복원:', mappedUser);
        // 이미 로그인한 사용자이므로 onboarded도 true
        set({ user: mappedUser, isOnboarded: true });
      }

      // Auth 상태 변화 구독
      authService.onAuthStateChange((supabaseUser) => {
        console.log('[AuthStore] Auth 상태 변화:', { hasUser: !!supabaseUser });
        const mappedUser = mapSupabaseUser(supabaseUser);
        if (mappedUser) {
          // 로그인 상태로 변경되었으므로 onboarded도 true
          set({ user: mappedUser, isOnboarded: true });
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
}));
