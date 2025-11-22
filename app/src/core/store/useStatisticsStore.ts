import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 시간대별 집중 시간 (0-23시)
interface HourlyFocus {
  hour: number; // 0-23
  duration: number; // seconds
}

// 일별 집중 기록
interface DailyFocus {
  date: string; // YYYY-MM-DD
  totalDuration: number; // seconds
  hourlyBreakdown: HourlyFocus[]; // 시간대별 상세 데이터
  sessionsCount: number; // 집중 세션 횟수
}

// 주별 집중 기록
interface WeeklyFocus {
  weekStart: string; // YYYY-MM-DD (월요일)
  dailyData: DailyFocus[]; // 7일간의 데이터
  totalDuration: number; // seconds
}

// 월별 집중 기록
interface MonthlyFocus {
  month: string; // YYYY-MM
  totalDuration: number; // seconds
  daysCount: number; // 집중한 일수
}

// 앱별 사용 통계
interface AppUsageStats {
  appName: string;
  packageName: string;
  limitExceededCount: number; // 기준 시간 초과 횟수
  totalNotifications: number; // 알림 받은 총 횟수
  dopamineBlockCount: number; // 도파민 차단 성공 횟수 (알림 보고 앱 안 열었을 때)
  timeLimit: number; // 설정한 제한 시간 (seconds)
  lastUsedAt?: Date;
}

// 집중 세션 히스토리
export interface FocusSessionHistory {
  id: string;
  startTime: Date;
  endTime: Date;
  duration: number; // seconds
  blockGroupId?: string;
  category?: string; // 카테고리 (예: '공부', '운동', '독서' 등)
  isCompleted: boolean; // 정상 종료 여부
}

// 카테고리별 통계
export interface CategoryStats {
  category: string;
  totalDuration: number; // seconds
  sessionsCount: number;
  lastUsedAt: Date;
}

interface StatisticsState {
  // 데이터
  dailyFocus: DailyFocus[];
  weeklyFocus: WeeklyFocus[];
  monthlyFocus: MonthlyFocus[];
  appUsageStats: AppUsageStats[];
  sessionHistory: FocusSessionHistory[];
  categoryStats: CategoryStats[];

  // 현재 실행 중인 세션
  currentSessionStart: Date | null;
  currentSessionCategory: string | null;

  // 일일 목표 시간 (seconds)
  dailyGoalSeconds: number;

  // 주간 목표 시간 (seconds)
  weeklyGoalSeconds: number;

  // 카테고리 목록
  categories: string[];

  // Actions - 집중 시간 기록
  startFocusSession: (category?: string) => void;
  endFocusSession: (duration: number, isCompleted: boolean) => void;
  recordFocusTime: (duration: number, timestamp: Date) => void;

  // Actions - 카테고리 관리
  addCategory: (category: string) => void;
  removeCategory: (category: string) => void;
  getCategoryStats: (category: string) => CategoryStats | null;

  // Actions - 앱 사용 통계
  recordAppUsage: (packageName: string, appName: string) => void;
  recordLimitExceeded: (packageName: string) => void;
  recordDopamineBlock: (packageName: string) => void;
  setAppTimeLimit: (packageName: string, appName: string, limitSeconds: number) => void;

  // Actions - 데이터 조회
  getTodayFocus: () => DailyFocus | null;
  getCurrentWeekFocus: () => WeeklyFocus | null;
  getCurrentMonthFocus: () => MonthlyFocus | null;
  getAppStats: (packageName: string) => AppUsageStats | null;

  // Actions - 데이터 관리
  loadStatistics: () => Promise<void>;
  saveStatistics: () => Promise<void>;
  clearAllStatistics: () => void;

  // Actions - 목표 설정
  setDailyGoal: (seconds: number) => void;
  getDailyGoalAchievement: () => number; // 목표 달성률 (0-100%)
  setWeeklyGoal: (seconds: number) => void;
  getWeeklyGoalAchievement: () => number; // 주간 목표 달성률 (0-100%)
}

// 날짜 유틸리티 함수
const getDateString = (date: Date): string => {
  return date.toISOString().split('T')[0]; // YYYY-MM-DD
};

const getMonthString = (date: Date): string => {
  return date.toISOString().substring(0, 7); // YYYY-MM
};

const getWeekStart = (date: Date): string => {
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1); // 월요일로 조정
  const monday = new Date(date.setDate(diff));
  return getDateString(monday);
};

export const useStatisticsStore = create<StatisticsState>((set, get) => ({
  // 초기 상태
  dailyFocus: [],
  weeklyFocus: [],
  monthlyFocus: [],
  appUsageStats: [],
  sessionHistory: [],
  categoryStats: [],
  currentSessionStart: null,
  currentSessionCategory: null,
  dailyGoalSeconds: 7200, // 기본 목표: 2시간 (7200초)
  weeklyGoalSeconds: 144000, // 기본 목표: 40시간 (144000초)
  categories: ['공부', '운동', '독서', '업무'], // 기본 카테고리

  // 집중 세션 시작
  startFocusSession: (category?: string) => {
    set({
      currentSessionStart: new Date(),
      currentSessionCategory: category || null
    });
  },

  // 집중 세션 종료
  endFocusSession: (duration: number, isCompleted: boolean) => {
    const state = get();
    if (!state.currentSessionStart) return;

    const session: FocusSessionHistory = {
      id: Date.now().toString(),
      startTime: state.currentSessionStart,
      endTime: new Date(),
      duration,
      category: state.currentSessionCategory || undefined,
      isCompleted,
    };

    console.log('📊 [통계] 집중 세션 종료:', {
      duration: `${Math.floor(duration / 60)}분 ${duration % 60}초`,
      durationSeconds: duration,
      category: state.currentSessionCategory || '없음',
      isCompleted,
      startTime: state.currentSessionStart.toLocaleString('ko-KR'),
      endTime: new Date().toLocaleString('ko-KR'),
      sessionId: Date.now().toString(),
    });

    // 카테고리별 통계 업데이트
    if (state.currentSessionCategory && isCompleted) {
      let categoryStats = [...state.categoryStats];
      const catIndex = categoryStats.findIndex(s => s.category === state.currentSessionCategory);

      if (catIndex === -1) {
        categoryStats.push({
          category: state.currentSessionCategory,
          totalDuration: duration,
          sessionsCount: 1,
          lastUsedAt: new Date(),
        });
      } else {
        categoryStats[catIndex] = {
          ...categoryStats[catIndex],
          totalDuration: categoryStats[catIndex].totalDuration + duration,
          sessionsCount: categoryStats[catIndex].sessionsCount + 1,
          lastUsedAt: new Date(),
        };
      }

      set({ categoryStats });
    }

    set({
      sessionHistory: [...state.sessionHistory, session],
      currentSessionStart: null,
      currentSessionCategory: null,
    });

    // 집중 시간 기록
    get().recordFocusTime(duration, new Date());
    get().saveStatistics();
  },

  // 집중 시간 기록
  recordFocusTime: (duration: number, timestamp: Date) => {
    const state = get();
    const dateStr = getDateString(timestamp);
    const monthStr = getMonthString(timestamp);
    const weekStart = getWeekStart(new Date(timestamp));
    const hour = timestamp.getHours();

    // 일별 기록 업데이트
    let dailyFocus = [...state.dailyFocus];
    let todayIndex = dailyFocus.findIndex((d) => d.date === dateStr);

    if (todayIndex === -1) {
      // 새로운 날짜 생성
      dailyFocus.push({
        date: dateStr,
        totalDuration: duration,
        hourlyBreakdown: [{ hour, duration }],
        sessionsCount: 1,
      });
    } else {
      // 기존 날짜 업데이트
      const today = dailyFocus[todayIndex];
      today.totalDuration += duration;
      today.sessionsCount += 1;

      // 시간대별 업데이트
      const hourIndex = today.hourlyBreakdown.findIndex((h) => h.hour === hour);
      if (hourIndex === -1) {
        today.hourlyBreakdown.push({ hour, duration });
      } else {
        today.hourlyBreakdown[hourIndex].duration += duration;
      }

      dailyFocus[todayIndex] = today;
    }

    // 주별 기록 업데이트
    let weeklyFocus = [...state.weeklyFocus];
    let weekIndex = weeklyFocus.findIndex((w) => w.weekStart === weekStart);

    if (weekIndex === -1) {
      weeklyFocus.push({
        weekStart,
        dailyData: dailyFocus.filter((d) => {
          const dDate = new Date(d.date);
          const wStart = new Date(weekStart);
          const wEnd = new Date(wStart);
          wEnd.setDate(wEnd.getDate() + 7);
          return dDate >= wStart && dDate < wEnd;
        }),
        totalDuration: duration,
      });
    } else {
      weeklyFocus[weekIndex].totalDuration += duration;
      weeklyFocus[weekIndex].dailyData = dailyFocus.filter((d) => {
        const dDate = new Date(d.date);
        const wStart = new Date(weekStart);
        const wEnd = new Date(wStart);
        wEnd.setDate(wEnd.getDate() + 7);
        return dDate >= wStart && dDate < wEnd;
      });
    }

    // 월별 기록 업데이트
    let monthlyFocus = [...state.monthlyFocus];
    let monthIndex = monthlyFocus.findIndex((m) => m.month === monthStr);

    const daysInMonth = dailyFocus.filter((d) => d.date.startsWith(monthStr)).length;

    if (monthIndex === -1) {
      monthlyFocus.push({
        month: monthStr,
        totalDuration: duration,
        daysCount: daysInMonth,
      });
    } else {
      monthlyFocus[monthIndex].totalDuration += duration;
      monthlyFocus[monthIndex].daysCount = daysInMonth;
    }

    set({ dailyFocus, weeklyFocus, monthlyFocus });
  },

  // 앱 사용 기록
  recordAppUsage: (packageName: string, appName: string) => {
    const state = get();
    let appStats = [...state.appUsageStats];
    const appIndex = appStats.findIndex((a) => a.packageName === packageName);

    if (appIndex === -1) {
      appStats.push({
        appName,
        packageName,
        limitExceededCount: 0,
        totalNotifications: 1,
        dopamineBlockCount: 0,
        timeLimit: 3600, // 기본 1시간
        lastUsedAt: new Date(),
      });
    } else {
      appStats[appIndex].totalNotifications += 1;
      appStats[appIndex].lastUsedAt = new Date();
    }

    set({ appUsageStats: appStats });
    get().saveStatistics();
  },

  // 제한 시간 초과 기록
  recordLimitExceeded: (packageName: string) => {
    const state = get();
    let appStats = [...state.appUsageStats];
    const appIndex = appStats.findIndex((a) => a.packageName === packageName);

    if (appIndex !== -1) {
      appStats[appIndex].limitExceededCount += 1;
      set({ appUsageStats: appStats });
      get().saveStatistics();
    }
  },

  // 도파민 차단 성공 기록
  recordDopamineBlock: (packageName: string) => {
    const state = get();
    let appStats = [...state.appUsageStats];
    const appIndex = appStats.findIndex((a) => a.packageName === packageName);

    if (appIndex !== -1) {
      appStats[appIndex].dopamineBlockCount += 1;
      set({ appUsageStats: appStats });
      get().saveStatistics();
    }
  },

  // 앱 제한 시간 설정
  setAppTimeLimit: (packageName: string, appName: string, limitSeconds: number) => {
    const state = get();
    let appStats = [...state.appUsageStats];
    const appIndex = appStats.findIndex((a) => a.packageName === packageName);

    if (appIndex === -1) {
      appStats.push({
        appName,
        packageName,
        limitExceededCount: 0,
        totalNotifications: 0,
        dopamineBlockCount: 0,
        timeLimit: limitSeconds,
      });
    } else {
      appStats[appIndex].timeLimit = limitSeconds;
    }

    set({ appUsageStats: appStats });
    get().saveStatistics();
  },

  // 오늘 집중 시간 조회
  getTodayFocus: () => {
    const state = get();
    const today = getDateString(new Date());
    return state.dailyFocus.find((d) => d.date === today) || null;
  },

  // 이번 주 집중 시간 조회
  getCurrentWeekFocus: () => {
    const state = get();
    const weekStart = getWeekStart(new Date());
    return state.weeklyFocus.find((w) => w.weekStart === weekStart) || null;
  },

  // 이번 달 집중 시간 조회
  getCurrentMonthFocus: () => {
    const state = get();
    const month = getMonthString(new Date());
    return state.monthlyFocus.find((m) => m.month === month) || null;
  },

  // 앱 통계 조회
  getAppStats: (packageName: string) => {
    const state = get();
    return state.appUsageStats.find((a) => a.packageName === packageName) || null;
  },

  // 통계 데이터 로드
  loadStatistics: async () => {
    try {
      const data = await AsyncStorage.getItem('statistics_data');
      if (data) {
        const parsed = JSON.parse(data);
        set({
          dailyFocus: parsed.dailyFocus || [],
          weeklyFocus: parsed.weeklyFocus || [],
          monthlyFocus: parsed.monthlyFocus || [],
          appUsageStats: parsed.appUsageStats || [],
          sessionHistory: parsed.sessionHistory || [],
          categoryStats: parsed.categoryStats || [],
          categories: parsed.categories || ['공부', '운동', '독서', '업무'],
          dailyGoalSeconds: parsed.dailyGoalSeconds || 7200, // 기본 2시간
          weeklyGoalSeconds: parsed.weeklyGoalSeconds || 144000, // 기본 40시간
        });
        console.log('📂 [통계] 데이터 로드 완료:', {
          일별기록: parsed.dailyFocus?.length || 0,
          주별기록: parsed.weeklyFocus?.length || 0,
          월별기록: parsed.monthlyFocus?.length || 0,
          총세션수: parsed.sessionHistory?.length || 0,
          카테고리수: parsed.categoryStats?.length || 0,
          목표시간: `${Math.floor((parsed.dailyGoalSeconds || 7200) / 3600)}시간`,
        });
      } else {
        console.log('📂 [통계] 저장된 데이터 없음 (첫 실행)');
      }
    } catch (error) {
      console.error('❌ [통계] 로드 실패:', error);
    }
  },

  // 통계 데이터 저장
  saveStatistics: async () => {
    try {
      const state = get();
      const data = {
        dailyFocus: state.dailyFocus,
        weeklyFocus: state.weeklyFocus,
        monthlyFocus: state.monthlyFocus,
        appUsageStats: state.appUsageStats,
        sessionHistory: state.sessionHistory,
        categoryStats: state.categoryStats,
        categories: state.categories,
        dailyGoalSeconds: state.dailyGoalSeconds,
        weeklyGoalSeconds: state.weeklyGoalSeconds,
      };
      await AsyncStorage.setItem('statistics_data', JSON.stringify(data));

      console.log('💾 [통계] 데이터 저장 완료:', {
        일별기록: state.dailyFocus.length,
        주별기록: state.weeklyFocus.length,
        월별기록: state.monthlyFocus.length,
        총세션수: state.sessionHistory.length,
        카테고리수: state.categoryStats.length,
        목표시간: `${Math.floor(state.dailyGoalSeconds / 3600)}시간`,
      });
    } catch (error) {
      console.error('❌ [통계] 저장 실패:', error);
    }
  },

  // 모든 통계 초기화
  clearAllStatistics: () => {
    set({
      dailyFocus: [],
      weeklyFocus: [],
      monthlyFocus: [],
      appUsageStats: [],
      sessionHistory: [],
      currentSessionStart: null,
    });
    AsyncStorage.removeItem('statistics_data');
  },

  // 일일 목표 시간 설정
  setDailyGoal: (seconds: number) => {
    set({ dailyGoalSeconds: seconds });
    get().saveStatistics();
  },

  // 목표 달성률 조회 (0-100%)
  getDailyGoalAchievement: () => {
    const state = get();
    const todayFocus = state.getTodayFocus();

    if (!todayFocus || state.dailyGoalSeconds === 0) {
      return 0;
    }

    const achievement = (todayFocus.totalDuration / state.dailyGoalSeconds) * 100;
    return Math.min(Math.round(achievement), 100); // 최대 100%
  },

  // 주간 목표 시간 설정
  setWeeklyGoal: (seconds: number) => {
    set({ weeklyGoalSeconds: seconds });
    get().saveStatistics();
  },

  // 주간 목표 달성률 조회 (0-100%)
  getWeeklyGoalAchievement: () => {
    const state = get();
    const weekFocus = state.getCurrentWeekFocus();

    if (!weekFocus || state.weeklyGoalSeconds === 0) {
      return 0;
    }

    const achievement = (weekFocus.totalDuration / state.weeklyGoalSeconds) * 100;
    return Math.min(Math.round(achievement), 100); // 최대 100%
  },

  // 카테고리 추가
  addCategory: (category: string) => {
    const state = get();
    if (!state.categories.includes(category)) {
      set({ categories: [...state.categories, category] });
      get().saveStatistics();
    }
  },

  // 카테고리 삭제
  removeCategory: (category: string) => {
    const state = get();
    set({ categories: state.categories.filter(c => c !== category) });
    get().saveStatistics();
  },

  // 카테고리별 통계 조회
  getCategoryStats: (category: string) => {
    const state = get();
    return state.categoryStats.find(s => s.category === category) || null;
  },
}));
