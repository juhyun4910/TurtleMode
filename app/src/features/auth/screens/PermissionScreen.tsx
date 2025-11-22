import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Unlock, BarChart3, Bell, Lightbulb } from 'lucide-react-native';
import { colors } from '../../../shared/theme/colors';
import { theme } from '../../../shared/theme';
import { AppBlockerModule } from '../../../modules/app-blocker';
import { useAuthStore } from '../../../core/store/useAuthStore';

interface PermissionScreenProps {
  onComplete: () => void;
}

const permissions = [
  {
    id: 'overlay',
    Icon: Unlock,
    title: '다른 앱 위에 표시',
    description: '공부중에 다른 앱 사용을 금지',
    required: true,
  },
  {
    id: 'usage',
    Icon: BarChart3,
    title: '사용 정보 접근',
    description: '공부중에 다른 앱 사용을 금지',
    required: true,
  },
  {
    id: 'notification',
    Icon: Bell,
    title: '알림',
    description: '공부 시간 표시 및 중요한 이벤트를 놓치지 않게 함',
    required: false,
  },
];

export const PermissionScreen = ({ onComplete }: PermissionScreenProps) => {
  const [grantedPermissions, setGrantedPermissions] = React.useState<string[]>([]);
  const [isCompleting, setIsCompleting] = React.useState(false);
  const completeOnboarding = useAuthStore((state) => state.completeOnboarding);

  // 권한 상태 확인
  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    if (Platform.OS !== 'android') return;

    const granted: string[] = [];

    const hasOverlay = await AppBlockerModule.hasOverlayPermission();
    if (hasOverlay) granted.push('overlay');

    const hasUsage = await AppBlockerModule.hasUsageStatsPermission();
    if (hasUsage) granted.push('usage');

    const hasNotif = await AppBlockerModule.hasNotificationPermission();
    if (hasNotif) granted.push('notification');

    setGrantedPermissions(granted);
  };

  const handlePermission = async (permissionId: string) => {
    if (Platform.OS !== 'android') return;

    try {
      if (permissionId === 'overlay') {
        await AppBlockerModule.requestOverlayPermission();
        // 권한 설정 화면에서 돌아온 후 재확인
        setTimeout(checkPermissions, 1000);
      } else if (permissionId === 'usage') {
        await AppBlockerModule.requestUsageStatsPermission();
        setTimeout(checkPermissions, 1000);
      }
    } catch (error) {
      console.error('Permission request failed:', error);
    }
  };

  const handleComplete = async () => {
    try {
      setIsCompleting(true);
      console.log('[PermissionScreen] 온보딩 완료 처리 시작');
      await completeOnboarding();
      console.log('[PermissionScreen] 온보딩 완료 처리 성공');
      onComplete();
    } catch (error) {
      console.error('[PermissionScreen] 온보딩 완료 처리 실패:', error);
      Alert.alert(
        '오류',
        '온보딩 완료 처리 중 오류가 발생했습니다. 다시 시도해주세요.',
        [{ text: '확인' }]
      );
    } finally {
      setIsCompleting(false);
    }
  };

  const allRequiredGranted = permissions
    .filter((p) => p.required)
    .every((p) => grantedPermissions.includes(p.id));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>권한을 허용해주세요</Text>
        <Text style={styles.subtitle}>
          TurtleMode이 정상적으로 작동하려면{'\n'}아래 권한이 필요해요
        </Text>

        <View style={styles.permissionList}>
          {permissions.map((permission) => {
            const isGranted = grantedPermissions.includes(permission.id);
            const IconComponent = permission.Icon;
            return (
              <View key={permission.id} style={styles.permissionItem}>
                <View style={styles.permissionIcon}>
                  <IconComponent size={22} color={colors.primary[400]} />
                </View>
                <View style={styles.permissionInfo}>
                  <View style={styles.titleRow}>
                    <Text style={styles.permissionTitle}>{permission.title}</Text>
                    {permission.required && (
                      <Text style={styles.requiredBadge}>필수</Text>
                    )}
                  </View>
                  <Text style={styles.permissionDescription}>
                    {permission.description}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[
                    styles.permissionButton,
                    isGranted && styles.permissionButtonGranted,
                  ]}
                  onPress={() => handlePermission(permission.id)}
                  disabled={isGranted}
                >
                  <Text
                    style={[
                      styles.permissionButtonText,
                      isGranted && styles.permissionButtonTextGranted,
                    ]}
                  >
                    {isGranted ? '완료' : '허용'}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>

        {Platform.OS === 'android' && (
          <View style={styles.infoBox}>
            <Lightbulb size={18} color={colors.primary[400]} />
            <Text style={styles.infoText}>
              접근성 권한은 앱 차단에만 사용되며,{'\n'}
              개인정보는 수집하지 않습니다.
            </Text>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.continueButton,
            !allRequiredGranted && styles.continueButtonDisabled,
          ]}
          onPress={handleComplete}
          disabled={!allRequiredGranted || isCompleting}
        >
          <Text style={styles.continueButtonText}>
            {isCompleting ? '처리 중...' : '계속하기'}
          </Text>
        </TouchableOpacity>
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
    padding: theme.spacing.lg,
  },
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.fontSize.md,
    color: colors.text.secondary,
    lineHeight: 24,
    marginBottom: theme.spacing.xl,
  },
  permissionList: {
    marginBottom: theme.spacing.md,
  },
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  permissionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  permissionInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  permissionTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.primary,
  },
  requiredBadge: {
    fontSize: theme.fontSize.xs,
    color: colors.primary[400],
    backgroundColor: colors.primary[100],
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: theme.spacing.sm,
  },
  permissionDescription: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  permissionButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    backgroundColor: colors.primary[400],
  },
  permissionButtonGranted: {
    backgroundColor: colors.background.tertiary,
  },
  permissionButtonText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '500',
    color: colors.text.inverse,
  },
  permissionButtonTextGranted: {
    color: colors.status.success,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.primary[50],
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginTop: theme.spacing.lg,
  },
  infoText: {
    flex: 1,
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: 20,
    marginLeft: theme.spacing.sm,
  },
  footer: {
    padding: theme.spacing.lg,
  },
  continueButton: {
    backgroundColor: colors.primary[400],
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
  },
  continueButtonDisabled: {
    backgroundColor: colors.border.default,
  },
  continueButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.inverse,
  },
});
