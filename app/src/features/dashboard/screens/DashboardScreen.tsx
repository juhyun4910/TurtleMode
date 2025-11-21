import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Play, Pause, Square, Timer, Target, BookOpen, Briefcase, Moon, ChevronRight } from 'lucide-react-native';
import { colors } from '../../../shared/theme/colors';
import { theme } from '../../../shared/theme';

type TimerStatus = 'idle' | 'running' | 'paused';

export const DashboardScreen = () => {
  const [timerStatus, setTimerStatus] = useState<TimerStatus>('idle');
  const [seconds, setSeconds] = useState(0);
  const [todayTotal, setTodayTotal] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (timerStatus === 'running') {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);

      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      pulseAnim.setValue(1);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timerStatus]);

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTimeKorean = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}시간 ${minutes}분`;
    }
    return `${minutes}분`;
  };

  const handleStart = () => setTimerStatus('running');
  const handlePause = () => setTimerStatus('paused');
  const handleResume = () => setTimerStatus('running');
  const handleStop = () => {
    setTodayTotal((prev) => prev + seconds);
    setSeconds(0);
    setTimerStatus('idle');
  };

  const currentTotalSeconds = todayTotal + (timerStatus !== 'idle' ? seconds : 0);

  const quickActions = [
    { Icon: BookOpen, title: '공부 모드', duration: '2시간', color: colors.primary[400] },
    { Icon: Briefcase, title: '업무 모드', duration: '1시간', color: colors.status.warning },
    { Icon: Moon, title: '휴식 모드', duration: '30분', color: colors.primary[600] },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>안녕하세요!</Text>
            <Text style={styles.headerTitle}>오늘도 집중해볼까요?</Text>
          </View>
        </View>

        <Animated.View style={[styles.mainCard, { transform: [{ scale: timerStatus === 'running' ? pulseAnim : 1 }] }]}>
          <LinearGradient
            colors={
              timerStatus === 'running'
                ? [colors.primary[400], colors.primary[500]]
                : timerStatus === 'paused'
                ? [colors.status.warning, '#E68A00']
                : [colors.background.secondary, colors.background.tertiary]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.mainCardGradient}
          >
            <View style={styles.mascotContainer}>
              <Image
                source={require('../../../../assets/images/mascot.png')}
                style={styles.mascot}
                resizeMode="contain"
              />
            </View>

            <View style={styles.timerDisplay}>
              {timerStatus !== 'idle' ? (
                <>
                  <Text style={[styles.timerLabel, styles.timerLabelActive]}>
                    {timerStatus === 'running' ? '집중 중' : '일시정지됨'}
                  </Text>
                  <Text style={[styles.timerValue, styles.timerValueActive]}>
                    {formatTime(seconds)}
                  </Text>
                </>
              ) : (
                <>
                  <Text style={styles.timerLabel}>준비되셨나요?</Text>
                  <Text style={styles.idleMessage}>버튼을 눌러 집중을 시작하세요</Text>
                </>
              )}
            </View>

            <View style={styles.buttonContainer}>
              {timerStatus === 'idle' && (
                <TouchableOpacity style={styles.startButton} onPress={handleStart} activeOpacity={0.9}>
                  <LinearGradient colors={[colors.primary[400], colors.primary[500]]} style={styles.startButtonGradient}>
                    <Play size={18} color={colors.text.inverse} fill={colors.text.inverse} />
                    <Text style={styles.startButtonText}>집중 시작</Text>
                  </LinearGradient>
                </TouchableOpacity>
              )}

              {timerStatus === 'running' && (
                <View style={styles.controlButtons}>
                  <TouchableOpacity style={styles.pauseButton} onPress={handlePause} activeOpacity={0.8}>
                    <Pause size={16} color={colors.text.inverse} />
                    <Text style={styles.controlButtonText}>일시정지</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.stopButton} onPress={handleStop} activeOpacity={0.8}>
                    <Square size={16} color={colors.text.inverse} fill={colors.text.inverse} />
                    <Text style={styles.controlButtonText}>중단</Text>
                  </TouchableOpacity>
                </View>
              )}

              {timerStatus === 'paused' && (
                <View style={styles.controlButtons}>
                  <TouchableOpacity style={styles.resumeButton} onPress={handleResume} activeOpacity={0.8}>
                    <Play size={16} color={colors.text.inverse} fill={colors.text.inverse} />
                    <Text style={styles.controlButtonText}>계속하기</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.stopButton} onPress={handleStop} activeOpacity={0.8}>
                    <Square size={16} color={colors.text.inverse} fill={colors.text.inverse} />
                    <Text style={styles.controlButtonText}>중단</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </LinearGradient>
        </Animated.View>

        <Text style={styles.sectionTitle}>오늘의 기록</Text>

        <View style={styles.statsGrid}>
          <View style={styles.statsCard}>
            <LinearGradient colors={[colors.primary[50], colors.primary[100]]} style={styles.statsCardGradient}>
              <View style={styles.statsIconContainer}>
                <Timer size={24} color={colors.primary[400]} />
              </View>
              <Text style={styles.statsLabel}>오늘 집중</Text>
              <Text style={styles.statsValue}>{formatTimeKorean(currentTotalSeconds)}</Text>
            </LinearGradient>
          </View>

          <View style={styles.statsCard}>
            <LinearGradient colors={['#FEF3C7', '#FDE68A']} style={styles.statsCardGradient}>
              <View style={styles.statsIconContainer}>
                <Target size={24} color="#F59E0B" />
              </View>
              <Text style={styles.statsLabel}>목표 달성</Text>
              <Text style={styles.statsValue}>{Math.min(Math.round((currentTotalSeconds / 7200) * 100), 100)}%</Text>
            </LinearGradient>
          </View>
        </View>

        <View style={styles.weeklyCard}>
          <View style={styles.weeklyHeader}>
            <Text style={styles.weeklyTitle}>이번 주 집중 시간</Text>
            <TouchableOpacity style={styles.weeklyMoreButton}>
              <Text style={styles.weeklyMore}>자세히 보기</Text>
              <ChevronRight size={16} color={colors.primary[400]} />
            </TouchableOpacity>
          </View>

          <View style={styles.weeklyChart}>
            {['월', '화', '수', '목', '금', '토', '일'].map((day, index) => {
              const height = [30, 50, 45, 70, 60, 20, currentTotalSeconds > 0 ? Math.min((currentTotalSeconds / 7200) * 100, 100) : 10][index];
              const isToday = index === 6;
              return (
                <View key={day} style={styles.chartBarContainer}>
                  <View style={styles.chartBarWrapper}>
                    <LinearGradient
                      colors={isToday ? [colors.primary[400], colors.primary[500]] : [colors.border.default, colors.border.default]}
                      style={[styles.chartBar, { height: `${height}%` }]}
                    />
                  </View>
                  <Text style={[styles.chartDay, isToday && styles.chartDayActive]}>{day}</Text>
                </View>
              );
            })}
          </View>

          <View style={styles.weeklyStats}>
            <View style={styles.weeklyStatItem}>
              <Text style={styles.weeklyStatValue}>{formatTimeKorean(currentTotalSeconds)}</Text>
              <Text style={styles.weeklyStatLabel}>이번 주 총 시간</Text>
            </View>
            <View style={styles.weeklyStatDivider} />
            <View style={styles.weeklyStatItem}>
              <Text style={styles.weeklyStatValue}>7일</Text>
              <Text style={styles.weeklyStatLabel}>연속 집중</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>빠른 시작</Text>
        <View style={styles.quickActions}>
          {quickActions.map((action, index) => (
            <TouchableOpacity key={index} style={styles.quickActionCard} activeOpacity={0.7}>
              <View style={[styles.quickActionIconContainer, { backgroundColor: action.color + '20' }]}>
                <action.Icon size={24} color={action.color} />
              </View>
              <Text style={styles.quickActionTitle}>{action.title}</Text>
              <Text style={styles.quickActionDuration}>{action.duration}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  content: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  greeting: {
    fontSize: theme.fontSize.md,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text.primary,
  },
  mainCard: {
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    marginBottom: theme.spacing.xl,
    shadowColor: colors.primary[400],
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  mainCardGradient: {
    padding: theme.spacing.lg,
    alignItems: 'center',
  },
  mascotContainer: {
    marginBottom: theme.spacing.md,
  },
  mascot: {
    width: 100,
    height: 100,
  },
  timerDisplay: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  timerLabel: {
    fontSize: theme.fontSize.md,
    color: colors.text.secondary,
    marginBottom: theme.spacing.xs,
  },
  timerLabelActive: {
    color: 'rgba(255,255,255,0.8)',
  },
  timerValue: {
    fontSize: 48,
    fontWeight: '700',
    color: colors.text.primary,
  },
  timerValueActive: {
    color: colors.text.inverse,
  },
  idleMessage: {
    fontSize: theme.fontSize.md,
    color: colors.text.tertiary,
    marginTop: theme.spacing.xs,
  },
  buttonContainer: {
    width: '100%',
  },
  startButton: {
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
  },
  startButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
  },
  startButtonText: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: colors.text.inverse,
    marginLeft: theme.spacing.sm,
  },
  controlButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  pauseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    marginRight: theme.spacing.sm,
  },
  resumeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    marginRight: theme.spacing.sm,
  },
  stopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    marginLeft: theme.spacing.sm,
  },
  controlButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.inverse,
    marginLeft: theme.spacing.xs,
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    marginBottom: theme.spacing.lg,
  },
  statsCard: {
    flex: 1,
    marginRight: theme.spacing.sm,
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
  },
  statsCardGradient: {
    padding: theme.spacing.md,
    alignItems: 'center',
  },
  statsIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  statsLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  statsValue: {
    fontSize: theme.fontSize.xl,
    fontWeight: '700',
    color: colors.text.primary,
  },
  weeklyCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  weeklyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  weeklyTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
  },
  weeklyMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  weeklyMore: {
    fontSize: theme.fontSize.sm,
    color: colors.primary[400],
  },
  weeklyChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 100,
    marginBottom: theme.spacing.lg,
  },
  chartBarContainer: {
    flex: 1,
    alignItems: 'center',
  },
  chartBarWrapper: {
    flex: 1,
    width: '60%',
    justifyContent: 'flex-end',
  },
  chartBar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 4,
  },
  chartDay: {
    fontSize: theme.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: theme.spacing.xs,
  },
  chartDayActive: {
    color: colors.primary[400],
    fontWeight: '600',
  },
  weeklyStats: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  weeklyStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  weeklyStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border.light,
  },
  weeklyStatValue: {
    fontSize: theme.fontSize.lg,
    fontWeight: '700',
    color: colors.primary[400],
  },
  weeklyStatLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: 4,
  },
  quickActions: {
    flexDirection: 'row',
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginRight: theme.spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  quickActionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  quickActionTitle: {
    fontSize: theme.fontSize.sm,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  quickActionDuration: {
    fontSize: theme.fontSize.xs,
    color: colors.text.tertiary,
  },
});
