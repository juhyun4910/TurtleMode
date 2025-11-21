import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User, Bell, Crown, HelpCircle, FileText, Lock, ChevronRight, LogOut } from 'lucide-react-native';
import { colors } from '../../../shared/theme/colors';
import { theme } from '../../../shared/theme';
import { useAuthStore } from '../../../core/store';

export const ProfileScreen = () => {
  const { user, logout } = useAuthStore();

  const menuItems = [
    { id: 'account', title: '계정 설정', Icon: User },
    { id: 'notification', title: '알림 설정', Icon: Bell },
    { id: 'premium', title: '프리미엄 구독', Icon: Crown },
    { id: 'help', title: '도움말', Icon: HelpCircle },
    { id: 'terms', title: '이용약관', Icon: FileText },
    { id: 'privacy', title: '개인정보처리방침', Icon: Lock },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>내 프로필</Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          {user?.photoURL ? (
            <Image source={{ uri: user.photoURL }} style={styles.avatarImage} />
          ) : (
            <User size={28} color={colors.primary[400]} />
          )}
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.userName}>{user?.displayName || '사용자'}</Text>
          <Text style={styles.userEmail}>{user?.email || '이메일 없음'}</Text>
        </View>
        <TouchableOpacity style={styles.editProfileButton}>
          <Text style={styles.editProfileText}>편집</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.menuContainer}>
        {menuItems.map((item) => (
          <TouchableOpacity key={item.id} style={styles.menuItem}>
            <View style={styles.menuIconContainer}>
              <item.Icon size={20} color={colors.text.secondary} />
            </View>
            <Text style={styles.menuTitle}>{item.title}</Text>
            <ChevronRight size={20} color={colors.text.tertiary} />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <LogOut size={18} color={colors.status.error} />
        <Text style={styles.logoutButtonText}>로그아웃</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    padding: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text.primary,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.lg,
    marginHorizontal: theme.spacing.lg,
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 60,
    height: 60,
  },
  profileInfo: {
    marginLeft: theme.spacing.md,
    flex: 1,
  },
  userName: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
  },
  userEmail: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
    marginTop: theme.spacing.xs,
  },
  editProfileButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: colors.primary[100],
    borderRadius: theme.borderRadius.md,
  },
  editProfileText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '500',
    color: colors.primary[400],
  },
  menuContainer: {
    marginTop: theme.spacing.lg,
    marginHorizontal: theme.spacing.lg,
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border.light,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  menuIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  menuTitle: {
    flex: 1,
    fontSize: theme.fontSize.md,
    color: colors.text.primary,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing.xl,
    marginHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.status.error,
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
  },
  logoutButtonText: {
    fontSize: theme.fontSize.md,
    color: colors.status.error,
    fontWeight: '500',
    marginLeft: theme.spacing.sm,
  },
});
