import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Bell, BellOff, Plus, Settings, Clock } from 'lucide-react-native';
import { colors } from '../../../shared/theme/colors';
import { theme } from '../../../shared/theme';

interface NotificationApp {
  id: string;
  appName: string;
  packageName: string;
  thresholdMinutes: number;
}

export const NotificationScreen = () => {
  const [notificationApps, setNotificationApps] = React.useState<NotificationApp[]>([]);

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIconContainer}>
        <LinearGradient
          colors={[colors.primary[100], colors.primary[50]]}
          style={styles.emptyIconGradient}
        >
          <BellOff size={48} color={colors.primary[400]} />
        </LinearGradient>
      </View>
      <Text style={styles.emptyTitle}>알림 설정된 앱이 없어요</Text>
      <Text style={styles.emptySubtitle}>
        특정 앱의 사용 시간이 기준을 넘으면{'\n'}알림을 받을 수 있어요
      </Text>
      <TouchableOpacity style={styles.emptyAddButton}>
        <Plus size={18} color={colors.text.inverse} />
        <Text style={styles.emptyAddButtonText}>알림 추가하기</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>사용 알림</Text>
          <Text style={styles.headerSubtitle}>앱 사용 시간 초과 시 알림</Text>
        </View>
      </View>

      <FlatList
        data={notificationApps}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={[
          styles.listContent,
          notificationApps.length === 0 && styles.listContentEmpty,
        ]}
        renderItem={({ item }) => (
          <View style={styles.appCard}>
            <View style={styles.appIconContainer}>
              <Bell size={20} color={colors.primary[400]} />
            </View>
            <View style={styles.appInfo}>
              <Text style={styles.appName}>{item.appName}</Text>
              <View style={styles.thresholdRow}>
                <Clock size={14} color={colors.primary[400]} />
                <Text style={styles.threshold}>
                  {item.thresholdMinutes}분 이상 사용 시 알림
                </Text>
              </View>
            </View>
            <TouchableOpacity style={styles.editButton}>
              <Settings size={18} color={colors.text.secondary} />
            </TouchableOpacity>
          </View>
        )}
      />

      {notificationApps.length > 0 && (
        <TouchableOpacity style={styles.fab} activeOpacity={0.9}>
          <LinearGradient
            colors={[colors.primary[400], colors.primary[500]]}
            style={styles.fabGradient}
          >
            <Plus size={24} color={colors.text.inverse} />
          </LinearGradient>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: theme.fontSize.md,
    color: colors.text.secondary,
  },
  listContent: {
    padding: theme.spacing.lg,
    paddingTop: 0,
  },
  listContentEmpty: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
  },
  emptyIconContainer: {
    marginBottom: theme.spacing.lg,
  },
  emptyIconGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  emptySubtitle: {
    fontSize: theme.fontSize.md,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: theme.spacing.xl,
  },
  emptyAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary[400],
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.full,
  },
  emptyAddButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.inverse,
    marginLeft: theme.spacing.sm,
  },
  appCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  appIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  appInfo: {
    flex: 1,
  },
  appName: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
  },
  thresholdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  threshold: {
    fontSize: theme.fontSize.sm,
    color: colors.primary[400],
    marginLeft: 4,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: theme.spacing.xl,
    right: theme.spacing.lg,
    borderRadius: 28,
    shadowColor: colors.primary[400],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
