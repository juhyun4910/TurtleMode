import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Animated,
  Modal,
  TextInput,
  AppState,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Play, Pause, Square, Timer, Target, BookOpen, Briefcase, Moon, ChevronRight } from 'lucide-react-native';
import { colors } from '../../../shared/theme/colors';
import { theme } from '../../../shared/theme';
import { useStatisticsStore } from '../../../core/store';

type TimerStatus = 'idle' | 'running' | 'paused';

export const DashboardScreen = ({ navigation }: any) => {
  const [timerStatus, setTimerStatus] = useState<TimerStatus>('idle');
  const [seconds, setSeconds] = useState(0);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [goalHours, setGoalHours] = useState('2');
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [pausedSeconds, setPausedSeconds] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // 통계 스토어 연동
  const {
    startFocusSession,
    endFocusSession,
    getTodayFocus,
    getCurrentWeekFocus,
    getDailyGoalAchievement,
    getWeeklyGoalAchievement,
    dailyGoalSeconds,
    weeklyGoalSeconds,
    setDailyGoal,
    loadStatistics,
    categories,
    addCategory,
    currentSessionCategory,
  } = useStatisticsStore();

  const todayFocus = getTodayFocus();
  const currentWeekFocus = getCurrentWeekFocus();
  const goalAchievement = getDailyGoalAchievement();
  const weeklyGoalAchievement = getWeeklyGoalAchievement();

  // 앱 시작 시 통계 데이터 로드
  useEffect(() => {
    loadStatistics();
  }, []);

  // 목표 시간 초기화
  useEffect(() => {
    setGoalHours(Math.floor(dailyGoalSeconds / 3600).toString());
  }, [dailyGoalSeconds]);

  const handleSaveGoal = () => {
    const hours = parseInt(goalHours) || 2;
    setDailyGoal(hours * 3600);
    setShowGoalModal(false);
  };

  // 타이머 효과 - 백그라운드에서도 정확하게 동작
  useEffect(() => {
    if (timerStatus === 'running') {
      // 타이머 업데이트
      intervalRef.current = setInterval(() => {
        if (sessionStartTime) {
          const elapsed = Math.floor((Date.now() - sessionStartTime) / 1000) + pausedSeconds;
          setSeconds(elapsed);
        }
      }, 100); // 100ms마다 업데이트하여 더 정확하게

      // 펄스 애니메이션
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
  }, [timerStatus, sessionStartTime, pausedSeconds]);

  // AppState 변경 감지 (백그라운드/포그라운드)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active' && timerStatus === 'running' && sessionStartTime) {
        // 앱이 다시 활성화되면 경과 시간 재계산
        const elapsed = Math.floor((Date.now() - sessionStartTime) / 1000) + pausedSeconds;
        setSeconds(elapsed);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [timerStatus, sessionStartTime, pausedSeconds]);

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

  const formatTimeKoreanCompact = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    return `${hours}시간${minutes}분`;
  };

  const handleStart = () => {
    setSessionStartTime(Date.now());
    setPausedSeconds(0);
    setSeconds(0);
    setTimerStatus('running');
    startFocusSession();
  };

  const handleCategoryStart = (category: string) => {
    setSessionStartTime(Date.now());
    setPausedSeconds(0);
    setSeconds(0);
    setTimerStatus('running');
    startFocusSession(category);
    setShowCategoryModal(false);
    setNewCategoryInput('');
  };

  const handleAddNewCategory = () => {
    const trimmedCategory = newCategoryInput.trim();
    if (trimmedCategory && !categories.includes(trimmedCategory)) {
      addCategory(trimmedCategory);
      handleCategoryStart(trimmedCategory);
    }
  };

  const handlePause = () => {
    if (sessionStartTime) {
      // 일시정지 시점까지의 경과 시간을 저장
      const elapsed = Math.floor((Date.now() - sessionStartTime) / 1000) + pausedSeconds;
      setPausedSeconds(elapsed);
      setSeconds(elapsed);
    }
    setTimerStatus('paused');
  };

  const handleResume = () => {
    // 재개 시 새로운 시작 시간 설정
    setSessionStartTime(Date.now());
    setTimerStatus('running');
  };

  const handleStop = () => {
    // 통계에 기록
    console.log('⏹️ [타이머] 정지 버튼 클릭:', {
      seconds: seconds,
      formatted: formatTime(seconds),
      timerStatus: timerStatus,
    });
    endFocusSession(seconds, true);
    setSeconds(0);
    setSessionStartTime(null);
    setPausedSeconds(0);
    setTimerStatus('idle');
  };

  // 오늘 총 집중 시간 (기존 기록 + 현재 세션)
  const currentTotalSeconds = (todayFocus?.totalDuration || 0) + (timerStatus !== 'idle' ? seconds : 0);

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
                  {currentSessionCategory && (
                    <View style={styles.categoryBadge}>
                      <Text style={styles.categoryBadgeText}>{currentSessionCategory}</Text>
                    </View>
                  )}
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
                <>
                  <TouchableOpacity style={styles.startButton} onPress={handleStart} activeOpacity={0.9}>
                    <LinearGradient colors={[colors.primary[400], colors.primary[500]]} style={styles.startButtonGradient}>
                      <Play size={18} color={colors.text.inverse} fill={colors.text.inverse} />
                      <Text style={styles.startButtonText}>집중 시작</Text>
                    </LinearGradient>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.categorySelectButton}
                    onPress={() => setShowCategoryModal(true)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.categorySelectText}>카테고리 선택하고 시작</Text>
                  </TouchableOpacity>
                </>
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
              <Text style={styles.statsGoalText}>타이머 기록</Text>
              <Text style={styles.statsHintText}> </Text>
            </LinearGradient>
          </View>

          <TouchableOpacity style={styles.statsCard} onPress={() => setShowGoalModal(true)} activeOpacity={0.7}>
            <LinearGradient colors={['#FEF3C7', '#FDE68A']} style={styles.statsCardGradient}>
              <View style={styles.statsIconContainer}>
                <Target size={24} color="#F59E0B" />
              </View>
              <Text style={styles.statsLabel}>목표 달성</Text>
              <Text style={styles.statsValue}>{goalAchievement}%</Text>
              <Text style={styles.statsGoalText}>{Math.floor(dailyGoalSeconds / 3600)}시간 목표</Text>
              <Text style={styles.statsHintText}>클릭 시 목표 시간 변경</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* 주간 목표 진행률 */}
        <View style={styles.weeklyGoalSection}>
          <View style={styles.weeklyGoalHeader}>
            <Text style={styles.weeklyGoalTitle}>주 {Math.floor(weeklyGoalSeconds / 3600)}시간 목표</Text>
            <TouchableOpacity
              style={styles.eventButtonCompact}
              onPress={() => setShowEventModal(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.eventButtonCompactText}>응모하기</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.progressBarContainer}>
            <View style={styles.progressBarBackground}>
              <LinearGradient
                colors={[colors.primary[400], colors.primary[500]]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.progressBarFill, { width: `${Math.min(weeklyGoalAchievement, 100)}%` }]}
              />
            </View>
          </View>
          <View style={styles.weeklyGoalStatsRow}>
            <Text style={styles.weeklyGoalPercentage}>{weeklyGoalAchievement}%</Text>
            <Text style={styles.weeklyGoalText}>
              {formatTimeKorean(currentWeekFocus?.totalDuration || 0)} / {Math.floor(weeklyGoalSeconds / 3600)}시간
            </Text>
          </View>
        </View>

        <View style={styles.weeklyCard}>
          <View style={styles.weeklyHeader}>
            <Text style={styles.weeklyTitle}>이번 주 집중 시간</Text>
            <TouchableOpacity
              style={styles.weeklyMoreButton}
              onPress={() => navigation.navigate('StatisticsDetail')}
            >
              <Text style={styles.weeklyMore}>자세히 보기</Text>
              <ChevronRight size={16} color={colors.primary[400]} />
            </TouchableOpacity>
          </View>

          <View style={styles.weeklyChart}>
            {(() => {
              const today = new Date();
              const currentDay = today.getDay();
              const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
              const weekDays = ['월', '화', '수', '목', '금', '토', '일'];
              const dailyData = currentWeekFocus?.dailyData || [];

              // 이번 주 7일의 실제 duration 값 계산
              const weekDurations = [];
              for (let i = 0; i < 7; i++) {
                const targetDate = new Date(today);
                targetDate.setDate(today.getDate() + mondayOffset + i);
                const targetDateStr = targetDate.toISOString().split('T')[0];
                const dayData = dailyData.find(d => d.date === targetDateStr);
                weekDurations.push(dayData?.totalDuration || 0);
              }

              const maxDuration = Math.max(...weekDurations, 1);

              return weekDays.map((day, index) => {
                const targetDate = new Date(today);
                targetDate.setDate(today.getDate() + mondayOffset + index);
                const targetDateStr = targetDate.toISOString().split('T')[0];

                const dayData = dailyData.find(d => d.date === targetDateStr);
                const dayDuration = dayData?.totalDuration || 0;

                // 실제 최대값 기준으로 높이 계산
                const height = Math.max((dayDuration / maxDuration) * 100, dayDuration > 0 ? 10 : 4);

                // 오늘인지 확인
                const isToday = targetDateStr === today.toISOString().split('T')[0];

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
              });
            })()}
          </View>

          <View style={styles.weeklyStats}>
            <View style={styles.weeklyStatItem}>
              <Text style={styles.weeklyStatValue}>
                {formatTimeKorean(currentWeekFocus?.totalDuration || 0)}
              </Text>
              <Text style={styles.weeklyStatLabel}>이번 주 총 시간</Text>
            </View>
            <View style={styles.weeklyStatDivider} />
            <View style={styles.weeklyStatItem}>
              <Text style={styles.weeklyStatValue}>
                {currentWeekFocus?.dailyData.filter(d => d.totalDuration > 0).length || 0}일
              </Text>
              <Text style={styles.weeklyStatLabel}>집중한 날</Text>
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

      {/* 목표 시간 설정 모달 */}
      <Modal
        visible={showGoalModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowGoalModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>일일 목표 시간 설정</Text>
            <Text style={styles.modalSubtitle}>하루 집중 목표 시간을 입력하세요</Text>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={goalHours}
                onChangeText={setGoalHours}
                keyboardType="number-pad"
                placeholder="2"
                maxLength={2}
              />
              <Text style={styles.inputUnit}>시간</Text>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancelButton]}
                onPress={() => setShowGoalModal(false)}
              >
                <Text style={styles.modalCancelText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalSaveButton]}
                onPress={handleSaveGoal}
              >
                <LinearGradient
                  colors={[colors.primary[400], colors.primary[500]]}
                  style={styles.modalSaveGradient}
                >
                  <Text style={styles.modalSaveText}>저장</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 이벤트 응모 모달 */}
      <Modal
        visible={showEventModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowEventModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowEventModal(false)}
        >
          <TouchableOpacity
            style={styles.modalContent}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            {weeklyGoalAchievement >= 100 ? (
              <>
                <Text style={styles.modalTitle}>🎉 이벤트 응모</Text>
                <Text style={styles.modalSubtitle}>
                  축하합니다! 주 40시간 목표를 달성하셨습니다.{'\n'}
                  이벤트에 응모하시겠습니까?
                </Text>

                <View style={styles.eventModalStats}>
                  <View style={styles.eventModalStatItem}>
                    <Text style={styles.eventModalStatLabel}>이번 주 집중 시간</Text>
                    <Text style={styles.eventModalStatValue}>
                      {formatTimeKorean(currentWeekFocus?.totalDuration || 0)}
                    </Text>
                  </View>
                  <View style={styles.eventModalStatItem}>
                    <Text style={styles.eventModalStatLabel}>목표 달성률</Text>
                    <Text style={[styles.eventModalStatValue, { color: colors.primary[400] }]}>
                      {weeklyGoalAchievement}%
                    </Text>
                  </View>
                </View>

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.modalCancelButton]}
                    onPress={() => setShowEventModal(false)}
                  >
                    <Text style={styles.modalCancelText}>닫기</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.modalSaveButton]}
                    onPress={() => {
                      // TODO: 이벤트 응모 로직 구현
                      setShowEventModal(false);
                    }}
                  >
                    <LinearGradient
                      colors={[colors.primary[400], colors.primary[500]]}
                      style={styles.modalSaveGradient}
                    >
                      <Text style={styles.modalSaveText}>응모하기</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.modalTitle}>주 40시간 목표 달성 필요</Text>
                <Text style={styles.modalSubtitle}>
                  이벤트 응모를 위해서는 주 40시간 목표를{'\n'}
                  달성해야 합니다.
                </Text>

                <View style={styles.eventModalStats}>
                  <View style={styles.eventModalStatItem}>
                    <Text style={styles.eventModalStatLabel}>현재 집중 시간</Text>
                    <Text style={styles.eventModalStatValue}>
                      {formatTimeKorean(currentWeekFocus?.totalDuration || 0)}
                    </Text>
                  </View>
                  <View style={styles.eventModalStatItem}>
                    <Text style={styles.eventModalStatLabel}>목표까지 남은 시간</Text>
                    <Text style={styles.eventModalStatValue}>
                      {formatTimeKoreanCompact(Math.max(0, weeklyGoalSeconds - (currentWeekFocus?.totalDuration || 0)))}
                    </Text>
                  </View>
                </View>

                <View style={styles.eventModalProgressContainer}>
                  <Text style={styles.eventModalProgressLabel}>목표 달성률</Text>
                  <View style={styles.eventModalProgressBar}>
                    <LinearGradient
                      colors={[colors.primary[400], colors.primary[500]]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={[styles.eventModalProgressFill, { width: `${weeklyGoalAchievement}%` }]}
                    />
                  </View>
                  <Text style={styles.eventModalProgressText}>{weeklyGoalAchievement}%</Text>
                </View>

                <TouchableOpacity
                  style={[styles.modalButton, styles.modalSaveButton]}
                  onPress={() => setShowEventModal(false)}
                >
                  <LinearGradient
                    colors={[colors.primary[400], colors.primary[500]]}
                    style={styles.modalSaveGradient}
                  >
                    <Text style={styles.modalSaveText}>확인</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </>
            )}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* 카테고리 선택 모달 */}
      <Modal
        visible={showCategoryModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowCategoryModal(false)}
        >
          <TouchableOpacity
            style={styles.categoryModalContent}
            activeOpacity={1}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={styles.modalTitle}>카테고리 선택</Text>
            <Text style={styles.modalSubtitle}>집중할 카테고리를 선택하거나 새로 입력하세요</Text>

            {/* 카테고리 직접 입력 */}
            <View style={styles.categoryInputContainer}>
              <TextInput
                style={styles.categoryInput}
                value={newCategoryInput}
                onChangeText={setNewCategoryInput}
                placeholder="새 카테고리 입력"
                placeholderTextColor={colors.text.tertiary}
                maxLength={20}
              />
              <TouchableOpacity
                style={styles.categoryAddButton}
                onPress={handleAddNewCategory}
                activeOpacity={0.8}
                disabled={!newCategoryInput.trim()}
              >
                <LinearGradient
                  colors={newCategoryInput.trim() ? [colors.primary[400], colors.primary[500]] : [colors.border.default, colors.border.default]}
                  style={styles.categoryAddButtonGradient}
                >
                  <Text style={styles.categoryAddButtonText}>시작</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* 기존 카테고리 목록 (최대 5개까지 보이고 스크롤) */}
            {categories.length > 0 && (
              <>
                <View style={styles.categoryDivider}>
                  <View style={styles.categoryDividerLine} />
                  <Text style={styles.categoryDividerText}>또는 선택</Text>
                  <View style={styles.categoryDividerLine} />
                </View>

                <ScrollView
                  style={styles.categoryScrollView}
                  showsVerticalScrollIndicator={true}
                >
                  {categories.map((category, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.categoryItem}
                      onPress={() => handleCategoryStart(category)}
                      activeOpacity={0.7}
                    >
                      <LinearGradient
                        colors={[colors.primary[50], colors.primary[100]]}
                        style={styles.categoryItemGradient}
                      >
                        <Text style={styles.categoryItemText}>{category}</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </>
            )}

            <TouchableOpacity
              style={styles.categoryCancelButton}
              onPress={() => {
                setShowCategoryModal(false);
                setNewCategoryInput('');
              }}
            >
              <Text style={styles.categoryCancelText}>취소</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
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
  categoryBadge: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.xl,
    marginBottom: theme.spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  categoryBadgeText: {
    fontSize: theme.fontSize.md,
    fontWeight: '700',
    color: colors.primary[500],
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
    gap: theme.spacing.sm,
  },
  statsCard: {
    flex: 1,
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
  statsGoalText: {
    fontSize: theme.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: 4,
  },
  statsHintText: {
    fontSize: theme.fontSize.xs,
    color: '#F59E0B',
    marginTop: 6,
    fontWeight: '500',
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
  // 모달 스타일
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    width: '85%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: theme.spacing.xs,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: theme.spacing.xl,
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.xl,
  },
  input: {
    fontSize: 48,
    fontWeight: '700',
    color: colors.primary[400],
    borderBottomWidth: 2,
    borderBottomColor: colors.primary[400],
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    minWidth: 100,
    textAlign: 'center',
  },
  inputUnit: {
    fontSize: theme.fontSize.xl,
    fontWeight: '600',
    color: colors.text.secondary,
    marginLeft: theme.spacing.sm,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  modalButton: {
    flex: 1,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
  },
  modalCancelButton: {
    backgroundColor: colors.background.secondary,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  modalCancelText: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
  },
  modalSaveButton: {
    overflow: 'hidden',
  },
  modalSaveGradient: {
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  modalSaveText: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.inverse,
  },
  // 주간 목표 진행률 스타일
  weeklyGoalSection: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  weeklyGoalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  weeklyGoalTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
    flex: 1,
  },
  weeklyGoalPercentage: {
    fontSize: theme.fontSize.lg,
    fontWeight: '700',
    color: colors.primary[400],
    marginRight: theme.spacing.sm,
  },
  eventButtonCompact: {
    backgroundColor: colors.primary[400],
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  eventButtonCompactText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '600',
    color: colors.text.inverse,
  },
  progressBarContainer: {
    marginBottom: theme.spacing.sm,
  },
  progressBarBackground: {
    height: 12,
    backgroundColor: colors.border.light,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  weeklyGoalStats: {
    alignItems: 'center',
  },
  weeklyGoalStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weeklyGoalText: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
  },
  eventButton: {
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    marginTop: theme.spacing.md,
    shadowColor: '#FFA500',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  eventButtonGradient: {
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: '700',
    color: colors.text.inverse,
  },
  // 이벤트 모달 스타일
  eventModalStats: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  eventModalStatItem: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    alignItems: 'center',
  },
  eventModalStatLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.text.secondary,
    marginBottom: theme.spacing.xs,
  },
  eventModalStatValue: {
    fontSize: theme.fontSize.lg,
    fontWeight: '700',
    color: colors.text.primary,
  },
  eventModalProgressContainer: {
    marginBottom: theme.spacing.xl,
  },
  eventModalProgressLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  eventModalProgressBar: {
    height: 12,
    backgroundColor: colors.border.light,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: theme.spacing.sm,
  },
  eventModalProgressFill: {
    height: '100%',
    borderRadius: 6,
  },
  eventModalProgressText: {
    fontSize: theme.fontSize.xl,
    fontWeight: '700',
    color: colors.primary[400],
    textAlign: 'center',
  },
  // 카테고리 선택 스타일
  categorySelectButton: {
    marginTop: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: colors.background.secondary,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.primary[400],
  },
  categorySelectText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '600',
    color: colors.primary[400],
  },
  categoryModalContent: {
    backgroundColor: colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    width: '85%',
    maxWidth: 400,
  },
  categoryScrollView: {
    maxHeight: 250, // 약 5개 항목 높이 (각 항목 약 50px)
    marginBottom: theme.spacing.md,
  },
  categoryInputContainer: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  categoryInput: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    fontSize: theme.fontSize.md,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  categoryAddButton: {
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    minWidth: 60,
  },
  categoryAddButtonGradient: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryAddButtonText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '600',
    color: colors.text.inverse,
  },
  categoryDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  categoryDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border.light,
  },
  categoryDividerText: {
    fontSize: theme.fontSize.sm,
    color: colors.text.tertiary,
    marginHorizontal: theme.spacing.md,
  },
  categoryList: {
    marginBottom: theme.spacing.lg,
  },
  categoryItem: {
    marginBottom: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
  },
  categoryItemGradient: {
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    alignItems: 'center',
  },
  categoryItemText: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.primary[600],
  },
  categoryCancelButton: {
    backgroundColor: colors.background.primary,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.border.default,
  },
  categoryCancelText: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
  },
});
