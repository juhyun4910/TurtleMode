import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Plus, MoreVertical, User, Lamp } from 'lucide-react-native';
import { colors } from '../../../shared/theme/colors';
import { theme } from '../../../shared/theme';

type Event = {
  id: string;
  category: string;
  categoryColor: string;
  startTime: string;
  endTime: string;
  duration: string;
  count: number;
};

export const DailyTimelineScreen = ({ navigation }: any) => {
  const [currentDate] = useState(new Date());
  const [events] = useState<Event[]>([
    {
      id: '1',
      category: '책',
      categoryColor: '#FB923C',
      startTime: 'AM 10:22',
      endTime: 'AM 10:22',
      duration: '3초',
      count: 3,
    },
  ]);

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
    const dayName = dayNames[date.getDay()];
    return `${year}년 ${month}월 ${day}일 (${dayName})`;
  };

  // 시간 그리드 (5-12시)
  const hours = Array.from({ length: 24 }, (_, i) => i + 5 > 23 ? i + 5 - 24 : i + 5);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>통계</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tab}>
          <Text style={styles.tabText}>기간</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, styles.tabActive]}>
          <Text style={[styles.tabText, styles.tabTextActive]}>일간</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tab}>
          <Text style={styles.tabText}>주간</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tab}>
          <Text style={styles.tabText}>월간</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tab}>
          <Text style={styles.tabText}>추이</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* 날짜 표시 */}
        <Text style={styles.dateText}>{formatDate(currentDate)}</Text>

        {/* 타이머 영역 */}
        <View style={styles.timerCard}>
          <View style={styles.timerIcon}>
            <User size={40} color={colors.primary[500]} strokeWidth={1.5} />
            <Lamp size={30} color={colors.primary[500]} strokeWidth={1.5} style={styles.lampIcon} />
            <View style={styles.desk} />
          </View>
          <Text style={styles.timerText}>0:00:03</Text>
        </View>

        {/* 시간 그리드 */}
        <View style={styles.timeGrid}>
          {hours.map((hour) => (
            <View key={hour} style={styles.timeGridCell}>
              <Text style={styles.timeGridLabel}>{hour}</Text>
            </View>
          ))}
        </View>

        {/* 타임라인 섹션 */}
        <View style={styles.timelineSection}>
          <Text style={styles.sectionTitle}>타임라인</Text>

          {/* 타임라인 추가 버튼 */}
          <TouchableOpacity style={styles.addEventButton}>
            <Text style={styles.addEventText}>AM 5:00 ~ AM 10:22 5시간 22분</Text>
            <Plus size={20} color={colors.text.tertiary} />
          </TouchableOpacity>

          {/* 이벤트 목록 */}
          {events.map((event) => (
            <View key={event.id} style={styles.eventCard}>
              <View style={styles.eventTime}>
                <Text style={styles.eventTimeText}>{event.startTime}</Text>
              </View>
              <View style={styles.eventContent}>
                <View style={styles.eventIndicator}>
                  <View style={[styles.eventDot, { backgroundColor: event.categoryColor }]} />
                  <View style={styles.eventLine} />
                </View>
                <View style={styles.eventDetails}>
                  <View style={styles.eventHeader}>
                    <Text style={styles.eventCategory}>{event.category}</Text>
                    <TouchableOpacity>
                      <MoreVertical size={18} color={colors.text.tertiary} />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.eventCount}>{event.count}초</Text>
                  <Text style={styles.eventDuration}>
                    {event.startTime} ~ {event.endTime}
                  </Text>
                </View>
              </View>
            </View>
          ))}

          {/* 다음 타임라인 추가 버튼 */}
          <TouchableOpacity style={styles.addEventButton}>
            <Text style={styles.addEventText}>AM 10:22 ~ AM 10:23 20초</Text>
            <Plus size={20} color={colors.text.tertiary} />
          </TouchableOpacity>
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
    margin: theme.spacing.lg,
    borderRadius: theme.borderRadius.full,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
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
    paddingHorizontal: theme.spacing.lg,
  },
  dateText: {
    fontSize: theme.fontSize.lg,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: theme.spacing.lg,
  },
  timerCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  timerIcon: {
    position: 'relative',
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
  },
  lampIcon: {
    position: 'absolute',
    top: -5,
    right: 15,
  },
  desk: {
    position: 'absolute',
    bottom: 0,
    width: 80,
    height: 30,
    borderWidth: 3,
    borderColor: colors.primary[500],
    borderTopWidth: 0,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
  timerText: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.primary[500],
  },
  timeGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    paddingBottom: theme.spacing.sm,
  },
  timeGridCell: {
    flex: 1,
    alignItems: 'center',
  },
  timeGridLabel: {
    fontSize: 10,
    color: colors.text.tertiary,
  },
  timelineSection: {
    marginBottom: theme.spacing.xxl,
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  addEventButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  addEventText: {
    fontSize: theme.fontSize.sm,
    color: colors.text.tertiary,
  },
  eventCard: {
    flexDirection: 'row',
    marginBottom: theme.spacing.sm,
  },
  eventTime: {
    width: 80,
    paddingTop: theme.spacing.xs,
  },
  eventTimeText: {
    fontSize: theme.fontSize.xs,
    color: colors.text.tertiary,
  },
  eventContent: {
    flex: 1,
    flexDirection: 'row',
  },
  eventIndicator: {
    width: 20,
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  eventDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginBottom: 4,
  },
  eventLine: {
    flex: 1,
    width: 2,
    backgroundColor: colors.border.light,
  },
  eventDetails: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  eventCategory: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
  },
  eventCount: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: 2,
  },
  eventDuration: {
    fontSize: theme.fontSize.xs,
    color: colors.text.tertiary,
  },
});
