import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  Clock,
  TrendingUp,
  Calendar,
  Award,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react-native';
import { colors } from '../../../shared/theme/colors';
import { theme } from '../../../shared/theme';
import { useStatisticsStore } from '../../../core/store';

type TabType = 'period' | 'daily' | 'weekly' | 'monthly' | 'trend';

const { width } = Dimensions.get('window');

export const StatisticsDetailScreen = ({ navigation }: any) => {
  const [activeTab, setActiveTab] = useState<TabType>('daily');
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const {
    getTodayFocus,
    getCurrentWeekFocus,
    getCurrentMonthFocus,
    appUsageStats,
    sessionHistory,
    dailyFocus,
    categoryStats,
    categories,
  } = useStatisticsStore();

  const todayFocus = getTodayFocus();
  const weekFocus = getCurrentWeekFocus();
  const monthFocus = getCurrentMonthFocus();

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}시간 ${minutes}분`;
    }
    return `${minutes}분`;
  };

  const formatTimeShort = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    if (hours > 0) {
      return `${hours}h`;
    }
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m`;
  };

  // 기간별 뷰
  const renderPeriodView = () => {
    return (
      <View style={styles.tabContent}>
        {/* 일별 시작/종료 시간 차트 */}
        <View style={styles.periodSection}>
          <Text style={styles.sectionTitle}>일별 시작/종료</Text>
          <View style={styles.periodPlaceholder}>
            <Text style={styles.periodPlaceholderSubtext}>
              집중 기록이 쌓이면 일별 시작/종료 패턴을 분석합니다
            </Text>
          </View>
        </View>

        {/* 시간대별 평균 집중 시간 */}
        <View style={styles.periodSection}>
          <Text style={styles.sectionTitle}>시간대별 평균 집중 시간</Text>
          <View style={styles.periodPlaceholder}>
            <Text style={styles.periodPlaceholderSubtext}>
              집중 기록이 쌓이면 시간대별 패턴을 분석합니다
            </Text>
          </View>
        </View>

        {/* 요일별 평균 집중 시간 */}
        <View style={styles.periodSection}>
          <Text style={styles.sectionTitle}>요일별 평균 집중 시간</Text>
          <View style={styles.weekdayBars}>
            {(() => {
              const today = new Date();
              const currentDay = today.getDay();
              const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
              const weekDays = ['월', '화', '수', '목', '금', '토', '일'];
              const dailyData = weekFocus?.dailyData || [];

              return weekDays.map((day, index) => {
                const targetDate = new Date(today);
                targetDate.setDate(today.getDate() + mondayOffset + index);
                const targetDateStr = targetDate.toISOString().split('T')[0];

                const dayData = dailyData.find(d => d.date === targetDateStr);
                const duration = dayData?.totalDuration || 0;
                const maxDuration = Math.max(...dailyData.map(d => d?.totalDuration || 0), 1);
                const heightPercent = (duration / maxDuration) * 100;

                return (
                  <View key={day} style={styles.weekdayBarContainer}>
                    <View style={styles.weekdayBarWrapper}>
                      <View
                        style={[
                          styles.weekdayBar,
                          { height: `${Math.max(heightPercent, 4)}%` }
                        ]}
                      />
                    </View>
                    <Text style={styles.weekdayLabel}>{day}</Text>
                  </View>
                );
              });
            })()}
          </View>
        </View>

        {/* 요일별 시작/종료 시간 */}
        <View style={styles.periodSection}>
          <Text style={styles.sectionTitle}>요일별 시작/종료 시간</Text>
          <View style={styles.periodPlaceholder}>
            <Text style={styles.periodPlaceholderText}>규칙성 분석 데이터</Text>
          </View>
        </View>
      </View>
    );
  };

  // 일별 시간대별 데이터
  const renderDailyView = () => {
    // 오늘 날짜를 로컬 시간대 기준으로 계산
    const today = new Date();
    const todayYear = today.getFullYear();
    const todayMonth = today.getMonth();
    const todayDate = today.getDate();
    const todayStr = `${todayYear}-${String(todayMonth + 1).padStart(2, '0')}-${String(todayDate).padStart(2, '0')}`;

    // 선택된 날짜의 데이터 가져오기
    const selYear = selectedDate.getFullYear();
    const selMonth = selectedDate.getMonth();
    const selDay = selectedDate.getDate();
    const selectedDateStr = `${selYear}-${String(selMonth + 1).padStart(2, '0')}-${String(selDay).padStart(2, '0')}`;

    const selectedDayData = dailyFocus.find(d => d.date === selectedDateStr);
    const hourlyData = selectedDayData?.hourlyBreakdown || [];

    // 24시간 데이터 준비 (0-23시)
    const hours24 = Array.from({ length: 24 }, (_, i) => {
      const hourData = hourlyData.find((h) => h.hour === i);
      return {
        hour: i,
        duration: hourData?.duration || 0,
      };
    });

    return (
      <View style={styles.tabContent}>
        {/* 달력 월 선택기 */}
        <View style={styles.dailyCalendarHeader}>
          <TouchableOpacity
            style={styles.monthNavButton}
            onPress={() => {
              const prevMonth = new Date(selectedMonth);
              prevMonth.setMonth(prevMonth.getMonth() - 1);
              setSelectedMonth(prevMonth);
            }}
          >
            <Text style={styles.monthNavText}>◀</Text>
          </TouchableOpacity>
          <Text style={styles.dailyMonthSelector}>{selectedMonth.getMonth() + 1}월</Text>
          <TouchableOpacity
            style={styles.monthNavButton}
            onPress={() => {
              const nextMonth = new Date(selectedMonth);
              nextMonth.setMonth(nextMonth.getMonth() + 1);
              setSelectedMonth(nextMonth);
            }}
          >
            <Text style={styles.monthNavText}>▶</Text>
          </TouchableOpacity>
        </View>

        {/* 달력 */}
        <View style={styles.dailyCalendar}>
          <View style={styles.dailyWeekDays}>
            {['월', '화', '수', '목', '금', '토', '일'].map(day => (
              <Text key={day} style={styles.dailyWeekDay}>{day}</Text>
            ))}
          </View>

          {/* 날짜 그리드 */}
          <View style={styles.dailyCalendarGrid}>
            {(() => {
              const year = selectedMonth.getFullYear();
              const month = selectedMonth.getMonth();
              const firstDay = new Date(year, month, 1);
              const lastDay = new Date(year, month + 1, 0);
              const startDayOfWeek = firstDay.getDay();
              const daysInMonth = lastDay.getDate();

              const startOffset = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;

              const calendarDays = [];
              for (let i = 0; i < startOffset; i++) {
                calendarDays.push(null);
              }
              for (let day = 1; day <= daysInMonth; day++) {
                calendarDays.push(day);
              }

              return calendarDays.map((day, index) => {
                if (day === null) {
                  return <View key={`empty-${index}`} style={styles.calendarDayCell} />;
                }

                const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const isToday = dateStr === todayStr;
                const isSelected = dateStr === selectedDateStr;

                const dayTotalDuration = sessionHistory
                  .filter(session => {
                    const sessionDate = new Date(session.startTime);
                    const sessionDateStr = `${sessionDate.getFullYear()}-${String(sessionDate.getMonth() + 1).padStart(2, '0')}-${String(sessionDate.getDate()).padStart(2, '0')}`;
                    return sessionDateStr === dateStr && session.isCompleted;
                  })
                  .reduce((sum, session) => sum + session.duration, 0);

                const hasData = dayTotalDuration > 0;

                return (
                  <TouchableOpacity
                    key={`day-${day}`}
                    style={[
                      styles.calendarDayCell,
                      isToday && styles.calendarDayCellToday,
                      isSelected && styles.calendarDayCellSelected
                    ]}
                    onPress={() => setSelectedDate(new Date(year, month, day))}
                  >
                    <Text style={[
                      styles.calendarDayNumber,
                      isToday && styles.calendarDayNumberToday,
                      isSelected && styles.calendarDayNumberSelected
                    ]}>{day}</Text>
                    {hasData && (
                      <View style={styles.calendarDayIndicator} />
                    )}
                  </TouchableOpacity>
                );
              });
            })()}
          </View>
        </View>

        {/* 선택된 날짜 제목 */}
        <View style={styles.dailyDateSection}>
          <Text style={styles.dailyDateTitle}>
            {selectedDate.getFullYear()}년 {selectedDate.getMonth() + 1}월 {selectedDate.getDate()}일 ({['일', '월', '화', '수', '목', '금', '토'][selectedDate.getDay()]})
          </Text>
          <Text style={styles.dailyDateStats}>
            총 {formatTime(selectedDayData?.totalDuration || 0)} • {selectedDayData?.sessionsCount || 0}회 집중
          </Text>
        </View>

        {/* 타임라인 - 시간대별 집중 시간 시각화 */}
        <View style={styles.dailyTimelineSection}>
          <Text style={styles.dailyTimelineTitle}>시간대별 집중 시간</Text>
          <View style={styles.dailyTimelineGrid}>
            <View style={styles.dailyTimelineHours}>
              {[0, 3, 6, 9, 12, 15, 18, 21].map((i) => (
                <View key={i} style={styles.dailyTimelineHourMark}>
                  <Text style={styles.dailyTimelineHourText}>{i}시</Text>
                </View>
              ))}
            </View>
            <View style={styles.dailyTimelineBar}>
              {hours24.map((item, index) => {
                const widthPercent = (1 / 24) * 100;
                const hasData = item.duration > 0;
                return (
                  <View
                    key={index}
                    style={[
                      styles.dailyTimelineSegment,
                      {
                        width: `${widthPercent}%`,
                        backgroundColor: hasData ? colors.primary[400] : colors.border.light,
                        opacity: hasData ? 1 : 0.3,
                      }
                    ]}
                  />
                );
              })}
            </View>
          </View>
        </View>

        {/* 타임라인 라인 차트 */}
        <View style={styles.dailyTimelineList}>
          <Text style={styles.sectionTitle}>타임라인</Text>
          {(() => {
            const selectedSessions = sessionHistory.filter((session) => {
              const sessionDate = new Date(session.startTime);
              const sessionDateStr = `${sessionDate.getFullYear()}-${String(sessionDate.getMonth() + 1).padStart(2, '0')}-${String(sessionDate.getDate()).padStart(2, '0')}`;
              return sessionDateStr === selectedDateStr && session.isCompleted;
            }).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

            if (selectedSessions.length > 0) {
              // 시간대별 집중 시간 계산 (1시간 단위)
              const hourlyFocusMinutes: { [hour: number]: number } = {};

              // 0-23시 초기화
              for (let h = 0; h < 24; h++) {
                hourlyFocusMinutes[h] = 0;
              }

              // 각 세션을 시간대별로 분배
              selectedSessions.forEach(session => {
                const startTime = new Date(session.startTime);
                const endTime = new Date(session.endTime);
                const startHour = startTime.getHours();
                const startMinute = startTime.getMinutes();
                const endHour = endTime.getHours();
                const endMinute = endTime.getMinutes();

                // 세션이 여러 시간대에 걸쳐있을 수 있음
                if (startHour === endHour) {
                  // 같은 시간대 내
                  hourlyFocusMinutes[startHour] += endMinute - startMinute;
                } else {
                  // 첫 시간대
                  hourlyFocusMinutes[startHour] += 60 - startMinute;

                  // 중간 시간대들 (완전한 1시간)
                  for (let h = startHour + 1; h < endHour; h++) {
                    hourlyFocusMinutes[h] += 60;
                  }

                  // 마지막 시간대
                  hourlyFocusMinutes[endHour] += endMinute;
                }
              });

              // 최대값 찾기 (차트 스케일링용)
              const maxMinutes = Math.max(...Object.values(hourlyFocusMinutes), 1);

              return (
                <View style={styles.dailyTimelineGraphContainer}>
                  <View style={styles.timelineBarChart}>
                    {/* 차트 영역 */}
                    <View style={styles.timelineBarChartArea}>
                      {/* 배경 세로 그리드 라인 */}
                      {[0, 6, 12, 18, 24].map((hour) => (
                        <View
                          key={`grid-${hour}`}
                          style={[
                            styles.timelineVerticalGridLine,
                            { left: `${(hour / 24) * 100}%` }
                          ]}
                        />
                      ))}

                      {/* 시간대별 집중 시간을 수평 바로 표시 */}
                      {Object.entries(hourlyFocusMinutes).map(([hour, minutes]) => {
                        if (minutes === 0) return null;

                        const hourNum = parseInt(hour);
                        const leftPercent = (hourNum / 24) * 100;
                        const widthPercent = (1 / 24) * 100; // 1시간 폭

                        // 바의 높이는 해당 시간대의 집중 시간에 비례
                        const barHeightPercent = (minutes / maxMinutes) * 100;

                        return (
                          <View
                            key={`hour-${hour}`}
                            style={[
                              styles.timelineHourBar,
                              {
                                left: `${leftPercent}%`,
                                width: `${widthPercent}%`,
                                height: `${barHeightPercent}%`,
                              }
                            ]}
                          >
                            <LinearGradient
                              colors={[colors.primary[400], colors.primary[500]]}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 0, y: 1 }}
                              style={styles.timelineHourBarGradient}
                            />
                          </View>
                        );
                      })}
                    </View>

                    {/* X축 시간 레이블 (아래쪽) */}
                    <View style={styles.timelineXAxisLabels}>
                      {[0, 6, 12, 18, 24].map((hour) => (
                        <Text key={hour} style={styles.timelineXLabel}>{hour}시</Text>
                      ))}
                    </View>
                  </View>
                </View>
              );
            } else {
              return (
                <View style={styles.emptyState}>
                  <Text style={styles.emptySubtext}>이 날은 집중 기록이 없습니다</Text>
                </View>
              );
            }
          })()}
        </View>
      </View>
    );
  };

  // 주별 데이터 - 세로 막대 그래프
  const renderWeeklyView = () => {
    const dailyData = weekFocus?.dailyData || [];

    // 이번 주 7일 데이터의 최대값 계산 (실제 날짜 매칭 기준)
    const today = new Date();
    const currentDay = today.getDay();
    const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;

    const weekDurations = [];
    for (let i = 0; i < 7; i++) {
      const targetDate = new Date(today);
      targetDate.setDate(today.getDate() + mondayOffset + i);
      const targetDateStr = targetDate.toISOString().split('T')[0];
      const dayData = dailyData.find(d => d.date === targetDateStr);
      weekDurations.push(dayData?.totalDuration || 0);
    }

    const maxDuration = Math.max(...weekDurations, 1);

    return (
      <View style={styles.tabContent}>
        <View style={styles.summaryCard}>
          <LinearGradient
            colors={[colors.primary[50], colors.primary[100]]}
            style={styles.summaryGradient}
          >
            <View style={styles.summaryHeader}>
              <TrendingUp size={24} color={colors.primary[400]} />
              <Text style={styles.summaryTitle}>이번 주 총 집중 시간</Text>
            </View>
            <Text style={styles.summaryValue}>
              {formatTime(weekFocus?.totalDuration || 0)}
            </Text>
            <Text style={styles.summarySubtitle}>
              {dailyData.filter((d) => d.totalDuration > 0).length}일 집중
            </Text>
          </LinearGradient>
        </View>

        <Text style={[styles.sectionTitle, styles.weeklyChartTitle]}>주간 상세 기록</Text>

        {/* 세로 막대 그래프 */}
        <View style={styles.weeklyVerticalChart}>
          {(() => {
            // 이번 주의 월요일부터 일요일까지 날짜 계산
            const today = new Date();
            const currentDay = today.getDay(); // 0(일) ~ 6(토)
            const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay; // 월요일까지의 오프셋

            const weekDays = ['월', '화', '수', '목', '금', '토', '일'];

            return weekDays.map((day, index) => {
              const targetDate = new Date(today);
              targetDate.setDate(today.getDate() + mondayOffset + index);
              const targetDateStr = targetDate.toISOString().split('T')[0];

              // dailyData에서 해당 날짜 찾기
              const dayData = dailyData.find(d => d.date === targetDateStr);
              const duration = dayData?.totalDuration || 0;
              const heightPercent = (duration / maxDuration) * 100;

              return (
                <View key={day} style={styles.weeklyVerticalBarContainer}>
                  <Text style={styles.weeklyVerticalTime}>
                    {duration > 0 ? formatTimeShort(duration) : ''}
                  </Text>
                  <View style={styles.weeklyVerticalBarWrapper}>
                    <LinearGradient
                      colors={duration > 0 ? [colors.primary[400], colors.primary[500]] : [colors.border.light, colors.border.light]}
                      style={[styles.weeklyVerticalBar, { height: `${Math.max(heightPercent, 4)}%` }]}
                    />
                  </View>
                  <Text style={styles.weeklyVerticalDay}>{day}</Text>
                </View>
              );
            });
          })()}
        </View>

        {/* 일별 상세 정보 */}
        <View style={styles.weeklyDetailList}>
          {(() => {
            const today = new Date();
            const currentDay = today.getDay();
            const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
            const weekDays = ['월', '화', '수', '목', '금', '토', '일'];

            return weekDays.map((day, index) => {
              const targetDate = new Date(today);
              targetDate.setDate(today.getDate() + mondayOffset + index);
              const targetDateStr = targetDate.toISOString().split('T')[0];

              const dayData = dailyData.find(d => d.date === targetDateStr);
              const duration = dayData?.totalDuration || 0;
              const sessions = dayData?.sessionsCount || 0;

              if (duration === 0) return null;

              return (
                <View key={day} style={styles.weeklyDayCard}>
                  <View style={styles.weeklyDayHeader}>
                    <Text style={styles.weeklyDayName}>{day}요일</Text>
                    <Text style={styles.weeklyDayDate}>
                      {targetDate.getDate()}일
                    </Text>
                  </View>
                  <View style={styles.weeklyDayStats}>
                    <Text style={styles.weeklyDayDuration}>{formatTime(duration)}</Text>
                    <Text style={styles.weeklyDaySessions}>{sessions}회</Text>
                  </View>
                </View>
              );
            });
          })()}
        </View>
      </View>
    );
  };

  // 월별 데이터
  const renderMonthlyView = () => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth(); // 0-11

    // 12개월 데이터 준비 (간단한 구조)
    const monthsData = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      duration: i === currentMonth ? (monthFocus?.totalDuration || 0) : 0,
    }));

    return (
      <View style={styles.tabContent}>
        {/* 연도 선택기 (현재는 표시만) */}
        <View style={styles.monthlyYearSelector}>
          <Text style={styles.monthlyYearText}>{currentYear}년</Text>
        </View>

        {/* 월별 그리드 */}
        <View style={styles.monthlyGrid}>
          {monthsData.map((item) => {
            const isCurrentMonth = item.month === currentMonth + 1;
            return (
              <View
                key={item.month}
                style={[
                  styles.monthlyGridItem,
                  isCurrentMonth && styles.monthlyGridItemActive
                ]}
              >
                <Text style={styles.monthlyGridMonth}>{item.month}월</Text>
                <Text style={styles.monthlyGridTime}>
                  {item.duration > 0 ? formatTime(item.duration) : ''}
                </Text>
              </View>
            );
          })}
        </View>

        {/* 현재 월 상세 정보 */}
        <View style={styles.monthlyDetailSection}>
          <Text style={styles.monthlyDetailTitle}>
            {currentYear}년 {currentMonth + 1}월
          </Text>

          <View style={styles.monthlyDetailStats}>
            <View style={styles.monthlyDetailStatItem}>
              <Text style={styles.monthlyDetailStatLabel}>총 시간</Text>
              <Text style={styles.monthlyDetailStatValue}>
                {formatTime(monthFocus?.totalDuration || 0)}
              </Text>
            </View>
            <View style={styles.monthlyDetailStatItem}>
              <Text style={styles.monthlyDetailStatLabel}>하루 평균</Text>
              <Text style={styles.monthlyDetailStatValue}>
                {formatTime(Math.floor((monthFocus?.totalDuration || 0) / (monthFocus?.daysCount || 1)))}
              </Text>
            </View>
          </View>
        </View>

        {/* {currentMonth + 1}일까지의 비교 */}
        <View style={styles.monthlyComparisonSection}>
          <Text style={styles.sectionTitle}>{new Date().getDate()}일까지의 비교</Text>
          <View style={styles.monthlyComparisonPlaceholder}>
            <Text style={styles.periodPlaceholderText}>월별 진행도 비교</Text>
          </View>
        </View>
      </View>
    );
  };

  // 추이 뷰 (카테고리별 분석)
  const renderTrendView = () => {
    // 카테고리별 통계가 있는지 확인
    const hasData = categoryStats && categoryStats.length > 0;

    if (!hasData) {
      return (
        <View style={styles.tabContent}>
          <Text style={styles.sectionTitle}>카테고리별 추이</Text>
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>추이 분석</Text>
            <Text style={styles.emptySubtext}>
              카테고리를 설정하고 집중하면 활동별 추이를 확인할 수 있습니다
            </Text>
          </View>
        </View>
      );
    }

    // 총 집중 시간 계산
    const totalDuration = categoryStats.reduce((sum, stat) => sum + stat.totalDuration, 0);
    const maxDuration = Math.max(...categoryStats.map(stat => stat.totalDuration), 1);

    // 카테고리 통계를 총 시간 기준 내림차순 정렬
    const sortedStats = [...categoryStats].sort((a, b) => b.totalDuration - a.totalDuration);

    return (
      <View style={styles.tabContent}>
        <Text style={styles.sectionTitle}>카테고리별 집중 시간</Text>

        {/* 총 집중 시간 */}
        <View style={styles.categoryTotalCard}>
          <Text style={styles.categoryTotalLabel}>전체 집중 시간</Text>
          <Text style={styles.categoryTotalValue}>{formatTime(totalDuration)}</Text>
          <Text style={styles.categoryTotalSessions}>
            총 {categoryStats.reduce((sum, stat) => sum + stat.sessionsCount, 0)}회 세션
          </Text>
        </View>

        {/* 카테고리별 통계 */}
        <View style={styles.categoryList}>
          {sortedStats.map((stat, index) => {
            const percentage = totalDuration > 0 ? (stat.totalDuration / totalDuration) * 100 : 0;
            const barWidth = (stat.totalDuration / maxDuration) * 100;

            return (
              <View key={stat.category} style={styles.categoryStatItem}>
                <View style={styles.categoryStatHeader}>
                  <View style={styles.categoryStatInfo}>
                    <Text style={styles.categoryStatName}>{stat.category}</Text>
                    <Text style={styles.categoryStatSessions}>{stat.sessionsCount}회 세션</Text>
                  </View>
                  <View style={styles.categoryStatValues}>
                    <Text style={styles.categoryStatDuration}>{formatTime(stat.totalDuration)}</Text>
                    <Text style={styles.categoryStatPercentage}>{percentage.toFixed(1)}%</Text>
                  </View>
                </View>

                {/* 진행 바 */}
                <View style={styles.categoryStatBarContainer}>
                  <LinearGradient
                    colors={[colors.primary[400], colors.primary[500]]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.categoryStatBar, { width: `${barWidth}%` }]}
                  />
                </View>
              </View>
            );
          })}
        </View>

        {/* 카테고리별 평균 세션 시간 */}
        <Text style={[styles.sectionTitle, { marginTop: theme.spacing.xl }]}>
          카테고리별 평균 세션 시간
        </Text>
        <View style={styles.categoryAverageList}>
          {sortedStats.map((stat) => {
            const avgDuration = stat.sessionsCount > 0 ? stat.totalDuration / stat.sessionsCount : 0;
            const maxAvg = Math.max(...sortedStats.map(s => s.totalDuration / s.sessionsCount), 1);
            const barWidth = (avgDuration / maxAvg) * 100;

            return (
              <View key={`avg-${stat.category}`} style={styles.categoryAvgItem}>
                <View style={styles.categoryAvgHeader}>
                  <Text style={styles.categoryAvgName}>{stat.category}</Text>
                  <Text style={styles.categoryAvgValue}>{formatTime(avgDuration)}</Text>
                </View>
                <View style={styles.categoryAvgBarContainer}>
                  <LinearGradient
                    colors={[colors.primary[300], colors.primary[400]]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.categoryAvgBar, { width: `${barWidth}%` }]}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>통계 상세</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'period' && styles.tabActive]}
          onPress={() => setActiveTab('period')}
        >
          <Text style={[styles.tabText, activeTab === 'period' && styles.tabTextActive]}>
            기간
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'daily' && styles.tabActive]}
          onPress={() => setActiveTab('daily')}
        >
          <Text style={[styles.tabText, activeTab === 'daily' && styles.tabTextActive]}>
            일간
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'weekly' && styles.tabActive]}
          onPress={() => setActiveTab('weekly')}
        >
          <Text style={[styles.tabText, activeTab === 'weekly' && styles.tabTextActive]}>
            주간
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'monthly' && styles.tabActive]}
          onPress={() => setActiveTab('monthly')}
        >
          <Text style={[styles.tabText, activeTab === 'monthly' && styles.tabTextActive]}>
            월간
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'trend' && styles.tabActive]}
          onPress={() => setActiveTab('trend')}
        >
          <Text style={[styles.tabText, activeTab === 'trend' && styles.tabTextActive]}>
            추이
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {activeTab === 'period' && renderPeriodView()}
        {activeTab === 'daily' && renderDailyView()}
        {activeTab === 'weekly' && renderWeeklyView()}
        {activeTab === 'monthly' && renderMonthlyView()}
        {activeTab === 'trend' && renderTrendView()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  backButton: {
    padding: theme.spacing.xs,
  },
  headerTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: '700',
    color: colors.text.primary,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    marginHorizontal: theme.spacing.lg,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderRadius: theme.borderRadius.full,
  },
  tabActive: {
    backgroundColor: colors.primary[500],
  },
  tabText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '500',
    color: colors.text.tertiary,
  },
  tabTextActive: {
    color: colors.text.inverse,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  tabContent: {
    padding: theme.spacing.lg,
    paddingBottom: 100, // 바텀 탭 네비게이터를 위한 여유 공간
  },
  summaryCard: {
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    marginBottom: theme.spacing.xl,
  },
  summaryGradient: {
    padding: theme.spacing.lg,
    alignItems: 'center',
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  summaryTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginLeft: theme.spacing.sm,
  },
  summaryValue: {
    fontSize: 40,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  summarySubtitle: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: theme.spacing.md,
    marginTop: theme.spacing.md,
  },
  hourlyChart: {
    marginBottom: theme.spacing.lg,
  },
  hourlyBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingVertical: theme.spacing.md,
  },
  hourlyBarContainer: {
    alignItems: 'center',
    marginRight: theme.spacing.md,
    width: 40,
  },
  hourlyDuration: {
    fontSize: theme.fontSize.xs,
    color: colors.primary[400],
    fontWeight: '600',
    marginBottom: 4,
    height: 16,
  },
  hourlyBarWrapper: {
    width: '100%',
    height: 120,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  hourlyBar: {
    width: '80%',
    borderRadius: 4,
    minHeight: 4,
  },
  hourlyLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: theme.spacing.xs,
  },
  weeklyDayCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  weeklyDayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  weeklyDayName: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
  },
  weeklyDayDate: {
    fontSize: theme.fontSize.sm,
    color: colors.text.tertiary,
  },
  weeklyDayStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  weeklyDayDuration: {
    fontSize: theme.fontSize.lg,
    fontWeight: '700',
    color: colors.primary[400],
  },
  weeklyDaySessions: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
  },
  weeklyDayBar: {
    height: 6,
    backgroundColor: colors.border.light,
    borderRadius: 3,
    overflow: 'hidden',
  },
  weeklyDayBarFill: {
    height: '100%',
    backgroundColor: colors.primary[400],
    borderRadius: 3,
  },
  statsGrid: {
    flexDirection: 'row',
    marginBottom: theme.spacing.lg,
  },
  statsGridItem: {
    flex: 1,
    marginRight: theme.spacing.sm,
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
  },
  statsGridGradient: {
    padding: theme.spacing.lg,
    alignItems: 'center',
  },
  statsGridValue: {
    fontSize: theme.fontSize.xxxl,
    fontWeight: '700',
    color: colors.text.primary,
    marginTop: theme.spacing.sm,
  },
  statsGridLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
    marginTop: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xxl,
  },
  emptyText: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: colors.text.secondary,
    marginTop: theme.spacing.md,
  },
  emptySubtext: {
    fontSize: theme.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: theme.spacing.xs,
    textAlign: 'center',
  },
  appStatCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  appStatHeader: {
    marginBottom: theme.spacing.md,
  },
  appStatName: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
  },
  appStatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  appStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  appStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.border.light,
  },
  appStatLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: 4,
    marginBottom: 2,
  },
  appStatValue: {
    fontSize: theme.fontSize.xl,
    fontWeight: '700',
    color: colors.text.primary,
  },
  appStatFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  appStatLimit: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
  },
  appStatNotifications: {
    fontSize: theme.fontSize.sm,
    color: colors.text.tertiary,
  },
  // 타임라인 스타일
  timelineContainer: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  timelineChart: {
    marginBottom: theme.spacing.lg,
  },
  timelineAxis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xs,
  },
  timelineHourLabel: {
    fontSize: 10,
    color: colors.text.tertiary,
    flex: 1,
    textAlign: 'center',
  },
  timelineBars: {
    height: 40,
    justifyContent: 'center',
  },
  timelineBarRow: {
    height: 30,
    marginVertical: 5,
  },
  timelineBar: {
    height: '100%',
    borderRadius: 4,
    paddingHorizontal: theme.spacing.sm,
    justifyContent: 'center',
    width: '60%',
    marginLeft: '20%',
  },
  timelineBarText: {
    color: colors.text.inverse,
    fontSize: theme.fontSize.xs,
    fontWeight: '600',
  },
  regularitySection: {
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  regularitySectionTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  regularityChart: {
    position: 'relative',
    paddingVertical: theme.spacing.lg,
  },
  regularityTimeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  regularityTimeLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.text.tertiary,
  },
  regularityTime: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
  },
  regularityDivider: {
    height: 1,
    backgroundColor: colors.border.light,
    marginVertical: theme.spacing.sm,
  },
  regularityAxis: {
    position: 'relative',
    height: 40,
    marginTop: theme.spacing.md,
  },
  regularityLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    height: 2,
    backgroundColor: colors.border.default,
  },
  regularityDot: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary[500],
    top: '50%',
    marginTop: -6,
    borderWidth: 2,
    borderColor: colors.background.primary,
  },
  // 면적 차트 스타일
  areaChartContainer: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  areaChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 120,
  },
  areaBarContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  areaBarWrapper: {
    width: '80%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  areaBar: {
    width: '100%',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    minHeight: 4,
  },
  areaChartLabel: {
    fontSize: 10,
    color: colors.text.tertiary,
    marginTop: theme.spacing.xs,
  },
  // 주간 막대 차트
  weeklyBarsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 120,
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  weeklyBarContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  weeklyBarWrapper: {
    width: '70%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  weeklyBar: {
    width: '100%',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    minHeight: 4,
  },
  weeklyBarLabel: {
    fontSize: 9,
    color: colors.text.tertiary,
    marginTop: theme.spacing.xs,
  },
  // 카테고리 필터
  categoryFilters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  categoryFilter: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  categoryFilterActive: {
    backgroundColor: colors.primary[500],
    borderColor: colors.primary[500],
  },
  categoryFilterText: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
  },
  categoryFilterTextActive: {
    fontSize: theme.fontSize.sm,
    color: colors.text.inverse,
    fontWeight: '600',
  },
  // 카테고리 범례
  categoryLegend: {
    marginTop: theme.spacing.md,
  },
  categoryLegendRow: {
    flexDirection: 'row',
    marginBottom: theme.spacing.sm,
  },
  categoryLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: theme.spacing.lg,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: theme.spacing.xs,
  },
  categoryName: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
  },
  // 기간 탭 스타일
  periodSection: {
    marginBottom: theme.spacing.lg,
  },
  periodTimeChart: {
    height: 80,
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  periodPlaceholder: {
    padding: theme.spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    minHeight: 60,
  },
  periodPlaceholderText: {
    fontSize: theme.fontSize.md,
    color: colors.text.primary,
    marginBottom: 4,
  },
  periodPlaceholderSubtext: {
    fontSize: theme.fontSize.sm,
    color: colors.text.tertiary,
  },
  periodDropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
  },
  periodDropdownText: {
    fontSize: theme.fontSize.md,
    color: colors.text.primary,
  },
  periodDropdownIcon: {
    fontSize: theme.fontSize.sm,
    color: colors.text.tertiary,
  },
  weekdayBars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 100,
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
  },
  weekdayBarContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  weekdayBarWrapper: {
    width: '70%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  weekdayBar: {
    width: '100%',
    backgroundColor: colors.primary[400],
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    minHeight: 4,
  },
  weekdayLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: theme.spacing.xs,
  },
  // 일간 탭 스타일
  dailyCalendarHeader: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    gap: theme.spacing.lg,
  },
  monthNavButton: {
    padding: theme.spacing.sm,
  },
  monthNavText: {
    fontSize: theme.fontSize.lg,
    color: colors.text.tertiary,
  },
  dailyMonthSelector: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
  },
  dailyCalendar: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  dailyWeekDays: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: theme.spacing.sm,
  },
  dailyWeekDay: {
    fontSize: theme.fontSize.sm,
    color: colors.text.tertiary,
    width: 40,
    textAlign: 'center',
  },
  dailyCalendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDayCell: {
    width: '14.28%', // 7일 = 100% / 7
    aspectRatio: 1.1,
    padding: 4,
    alignItems: 'center',
  },
  calendarDayCellToday: {
    backgroundColor: colors.primary[50],
    borderRadius: theme.borderRadius.md,
  },
  calendarDayNumber: {
    fontSize: theme.fontSize.xs,
    color: colors.text.secondary,
    marginBottom: 2,
  },
  calendarDayNumberToday: {
    color: colors.primary[600],
    fontWeight: '700',
  },
  calendarDayCellSelected: {
    backgroundColor: colors.primary[100],
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: colors.primary[400],
  },
  calendarDayNumberSelected: {
    color: colors.primary[600],
    fontWeight: '700',
  },
  calendarDayIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary[400],
    marginTop: 2,
  },
  calendarDayBars: {
    flexDirection: 'row',
    gap: 1,
    height: 20,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  calendarTimeSlotBar: {
    width: 3,
    borderRadius: 1,
  },
  dailyCalendarSummary: {
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    marginTop: theme.spacing.sm,
  },
  dailyCalendarDates: {
    paddingTop: theme.spacing.sm,
  },
  dailyCalendarNote: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  dailyDateSection: {
    marginBottom: theme.spacing.md,
  },
  dailyDateTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  dailyDateStats: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
  },
  dailyTimelineSection: {
    marginBottom: theme.spacing.lg,
  },
  dailyTimelineTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  dailyTimelineGrid: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
  },
  dailyTimelineHours: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs,
    paddingHorizontal: 2,
  },
  dailyTimelineHourMark: {
    alignItems: 'center',
  },
  dailyTimelineHourText: {
    fontSize: 10,
    color: colors.text.tertiary,
    fontWeight: '500',
  },
  dailyTimelineBar: {
    flexDirection: 'row',
    height: 30,
    borderRadius: 4,
    overflow: 'hidden',
  },
  dailyTimelineSegment: {
    height: '100%',
  },
  dailyTimelineList: {
    marginTop: theme.spacing.md,
  },
  dailyTimelineItems: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
  },
  dailyTimelineItem: {
    fontSize: theme.fontSize.md,
    color: colors.text.primary,
  },
  // 월간 탭 스타일
  monthlyYearSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.lg,
  },
  monthlyYearText: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
  },
  monthlyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  monthlyGridItem: {
    width: '23%',
    aspectRatio: 1.2,
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthlyGridItemActive: {
    backgroundColor: colors.primary[100],
    borderWidth: 2,
    borderColor: colors.primary[400],
  },
  monthlyGridMonth: {
    fontSize: theme.fontSize.sm,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  monthlyGridTime: {
    fontSize: theme.fontSize.xs,
    color: colors.text.tertiary,
  },
  monthlyDetailSection: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  monthlyDetailTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  monthlyDetailStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  monthlyDetailStatItem: {
    alignItems: 'center',
  },
  monthlyDetailStatLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.text.tertiary,
    marginBottom: 4,
  },
  monthlyDetailStatValue: {
    fontSize: theme.fontSize.xl,
    fontWeight: '700',
    color: colors.primary[400],
  },
  monthlyComparisonSection: {
    marginTop: theme.spacing.md,
  },
  monthlyComparisonPlaceholder: {
    padding: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    minHeight: 100,
  },
  // 주간 세로 막대 그래프
  weeklyVerticalChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 150,
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  weeklyVerticalBarContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  weeklyVerticalBarWrapper: {
    width: '70%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  weeklyVerticalBar: {
    width: '100%',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    minHeight: 4,
  },
  weeklyVerticalTime: {
    fontSize: theme.fontSize.xs,
    color: colors.primary[400],
    fontWeight: '600',
    marginBottom: 4,
    height: 16,
  },
  weeklyVerticalDay: {
    fontSize: theme.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: theme.spacing.xs,
  },
  weeklyDetailList: {
    gap: theme.spacing.sm,
  },
  weeklyChartTitle: {
    marginTop: theme.spacing.lg,
  },
  // 일간 타임라인 그래프 스타일
  dailyTimelineGraphContainer: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
  },
  timelineXAxisLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
    paddingHorizontal: 4,
  },
  timelineXLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.text.tertiary,
    fontWeight: '500',
  },
  timelineLineChart: {
    height: 100,
    position: 'relative',
    backgroundColor: colors.background.primary,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
    justifyContent: 'space-between',
  },
  timelineHorizontalGridLine: {
    height: 1,
    backgroundColor: colors.border.light,
    opacity: 0.3,
    width: '100%',
  },
  timelineLineSegment: {
    position: 'absolute',
    height: 4,
    backgroundColor: colors.primary[400],
    borderRadius: 2,
  },
  timelinePoint: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary[600],
    marginLeft: -5,
    marginTop: -3,
    borderWidth: 2,
    borderColor: colors.background.secondary,
  },
  // 캔들스틱 차트 스타일
  timelineCandlestickChart: {
    width: '100%',
  },
  timelineCandleContainer: {
    height: 150,
    position: 'relative',
    backgroundColor: colors.background.primary,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
  },
  timelineVerticalGridLine: {
    position: 'absolute',
    width: 1,
    height: '100%',
    backgroundColor: colors.border.light,
    opacity: 0.3,
  },
  timelineCandleBar: {
    position: 'absolute',
    height: '80%',
    top: '10%',
  },
  timelineCandleGradient: {
    width: '100%',
    height: '100%',
    borderRadius: theme.borderRadius.sm,
  },
  // 연결된 라인 차트 스타일
  timelineConnectedLineChart: {
    width: '100%',
  },
  timelineLineChartArea: {
    height: 120,
    position: 'relative',
    backgroundColor: colors.background.primary,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  timelineConnectedSegment: {
    position: 'absolute',
    height: 6,
    top: '50%',
    marginTop: -3,
  },
  timelineConnectedSegmentGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 3,
  },
  timelineLinePoint: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary[600],
    top: '50%',
    marginTop: -6,
    marginLeft: -6,
    borderWidth: 2.5,
    borderColor: colors.background.primary,
    shadowColor: colors.primary[400],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  // 바 차트 스타일 (타임라인 수평 바)
  timelineBarChart: {
    width: '100%',
  },
  timelineBarChartArea: {
    height: 180,
    position: 'relative',
    backgroundColor: colors.background.primary,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    justifyContent: 'flex-end',
  },
  timelineBarWrapper: {
    position: 'absolute',
    width: '100%',
    height: 40,
  },
  timelineSessionBar: {
    position: 'absolute',
    height: 36,
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
    shadowColor: colors.primary[400],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  timelineSessionBarGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.sm,
  },
  timelineSessionBarTimeText: {
    fontSize: theme.fontSize.xs,
    fontWeight: '600',
    color: colors.text.inverse,
    textAlign: 'center',
  },
  timelineSessionBarDuration: {
    position: 'absolute',
    fontSize: theme.fontSize.xs,
    fontWeight: '600',
    color: colors.primary[600],
    top: 10,
  },
  // 시간대별 바 차트
  timelineHourBar: {
    position: 'absolute',
    bottom: 0,
    borderTopLeftRadius: theme.borderRadius.sm,
    borderTopRightRadius: theme.borderRadius.sm,
    overflow: 'hidden',
    alignItems: 'center',
    paddingTop: 4,
  },
  timelineHourBarGradient: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    bottom: 0,
  },
  timelineHourBarLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.text.inverse,
    position: 'absolute',
    top: 4,
    textAlign: 'center',
  },
  timelineGraphWrapper: {
    flexDirection: 'row',
    height: 200,
    marginBottom: theme.spacing.lg,
  },
  timelineYAxis: {
    width: 30,
    justifyContent: 'space-between',
    paddingRight: theme.spacing.xs,
  },
  timelineYLabel: {
    fontSize: theme.fontSize.xs,
    color: colors.text.tertiary,
    textAlign: 'right',
  },
  timelineGraph: {
    flex: 1,
    position: 'relative',
    justifyContent: 'space-between',
  },
  timelineGridLine: {
    height: 1,
    backgroundColor: colors.border.light,
    width: '100%',
  },
  timelineSessionBarInner: {
    flex: 1,
    backgroundColor: colors.primary[400],
    borderRadius: 4,
  },
  // 세션 상세 목록 스타일
  sessionDetailList: {
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    paddingTop: theme.spacing.md,
  },
  sessionDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  sessionDetailDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary[400],
    marginRight: theme.spacing.sm,
  },
  sessionDetailText: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
  },
  // 세션 타임라인 스타일 (기존)
  sessionTimelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  sessionTimelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary[400],
    marginRight: theme.spacing.md,
    marginTop: 6,
  },
  sessionTimelineContent: {
    flex: 1,
  },
  sessionTimelineTime: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  sessionTimelineDuration: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
  },
  // 카테고리 통계 스타일
  categoryTotalCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  categoryTotalLabel: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: theme.spacing.xs,
  },
  categoryTotalValue: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.primary[400],
    marginBottom: theme.spacing.xs,
  },
  categoryTotalSessions: {
    fontSize: theme.fontSize.sm,
    color: colors.text.tertiary,
  },
  categoryList: {
    marginBottom: theme.spacing.lg,
  },
  categoryStatItem: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  categoryStatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  categoryStatInfo: {
    flex: 1,
  },
  categoryStatName: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 4,
  },
  categoryStatSessions: {
    fontSize: theme.fontSize.xs,
    color: colors.text.tertiary,
  },
  categoryStatValues: {
    alignItems: 'flex-end',
  },
  categoryStatDuration: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.primary[400],
    marginBottom: 4,
  },
  categoryStatPercentage: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
  },
  categoryStatBarContainer: {
    height: 8,
    backgroundColor: colors.border.light,
    borderRadius: 4,
    overflow: 'hidden',
  },
  categoryStatBar: {
    height: '100%',
    borderRadius: 4,
  },
  categoryAverageList: {
    marginBottom: theme.spacing.lg,
  },
  categoryAvgItem: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  categoryAvgHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  categoryAvgName: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
  },
  categoryAvgValue: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.primary[400],
  },
  categoryAvgBarContainer: {
    height: 6,
    backgroundColor: colors.border.light,
    borderRadius: 3,
    overflow: 'hidden',
  },
  categoryAvgBar: {
    height: '100%',
    borderRadius: 3,
  },
});
