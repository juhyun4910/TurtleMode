import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  Animated,
  Image,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ShieldBan, Lock, Plus, X, Search, Check, Smartphone, ChevronRight, Trash2, Edit3 } from 'lucide-react-native';
import { colors } from '../../../shared/theme/colors';
import { theme } from '../../../shared/theme';
import { useBlockingStore } from '../../../core/store';
import { AppBlockerModule, type AppInfo } from '../../../modules/app-blocker';

// 샘플 앱 목록 (실제로는 네이티브 모듈에서 가져와야 함)
const SAMPLE_APPS = [
  { packageName: 'com.instagram.android', appName: 'Instagram', icon: '📷', color: '#E4405F' },
  { packageName: 'com.kakao.talk', appName: '카카오톡', icon: '💬', color: '#FEE500' },
  { packageName: 'com.nhn.android.nmap', appName: '네이버 지도', icon: '🗺️', color: '#03C75A' },
  { packageName: 'com.google.android.youtube', appName: 'YouTube', icon: '▶️', color: '#FF0000' },
  { packageName: 'com.twitter.android', appName: 'X (Twitter)', icon: '🐦', color: '#1DA1F2' },
  { packageName: 'com.facebook.katana', appName: 'Facebook', icon: '👤', color: '#1877F2' },
  { packageName: 'com.spotify.music', appName: 'Spotify', icon: '🎵', color: '#1DB954' },
  { packageName: 'com.netflix.mediaclient', appName: 'Netflix', icon: '🎬', color: '#E50914' },
  { packageName: 'com.tiktok', appName: 'TikTok', icon: '🎭', color: '#000000' },
  { packageName: 'com.musinsa', appName: '무신사', icon: '👕', color: '#000000' },
  { packageName: 'com.naver.mail', appName: '네이버 메일', icon: '✉️', color: '#03C75A' },
  { packageName: 'com.notion', appName: 'Notion', icon: '📝', color: '#000000' },
];

// 프리셋 그룹 아이콘
const GROUP_ICONS = ['🚫', '📵', '🔒', '⏰', '🎯', '📚', '💼', '🌙'];

export const BlockingScreen = () => {
  const { blockGroups, addBlockGroup, toggleBlockGroup, removeBlockGroup } = useBlockingStore();

  // 모달 상태
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [isAppSelectModalVisible, setIsAppSelectModalVisible] = useState(false);

  // 새 그룹 입력 상태
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDescription, setNewGroupDescription] = useState('');
  const [selectedApps, setSelectedApps] = useState<string[]>([]);
  const [selectedIcon, setSelectedIcon] = useState('🚫');

  // 편집 모드
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);

  // 실제 설치된 앱 목록
  const [installedApps, setInstalledApps] = useState<AppInfo[]>([]);
  const [isLoadingApps, setIsLoadingApps] = useState(false);

  // 설치된 앱 목록 로드
  useEffect(() => {
    loadInstalledApps();
  }, []);

  const loadInstalledApps = async () => {
    if (Platform.OS !== 'android') {
      setInstalledApps(SAMPLE_APPS.map(app => ({ ...app, icon: app.icon })));
      return;
    }

    try {
      setIsLoadingApps(true);
      const apps = await AppBlockerModule.getInstalledApps();
      setInstalledApps(apps);
    } catch (error) {
      console.error('Failed to load installed apps:', error);
      // 실패 시 샘플 앱 사용
      setInstalledApps(SAMPLE_APPS.map(app => ({ ...app, icon: app.icon })));
    } finally {
      setIsLoadingApps(false);
    }
  };

  // 앱 검색
  const [searchQuery, setSearchQuery] = useState('');

  const filteredApps = installedApps.filter((app) =>
    app.appName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddGroup = () => {
    if (newGroupName.trim() && selectedApps.length > 0) {
      if (editingGroupId) {
        // 수정 모드
        const { updateBlockGroup } = useBlockingStore.getState();
        updateBlockGroup(editingGroupId, {
          name: newGroupName,
          apps: selectedApps,
        });
        setEditingGroupId(null);
      } else {
        // 추가 모드
        addBlockGroup({
          id: Date.now().toString(),
          name: newGroupName,
          apps: selectedApps,
          isActive: false,
        });
      }
      // 초기화
      setNewGroupName('');
      setNewGroupDescription('');
      setSelectedApps([]);
      setSelectedIcon('🚫');
      setIsAddModalVisible(false);
    }
  };

  const handleEditGroup = (groupId: string) => {
    const group = blockGroups.find(g => g.id === groupId);
    if (group) {
      setEditingGroupId(groupId);
      setNewGroupName(group.name);
      setSelectedApps(group.apps);
      setIsAddModalVisible(true);
    }
  };

  const handleDeleteGroup = (groupId: string) => {
    removeBlockGroup(groupId);
  };

  const toggleAppSelection = (packageName: string) => {
    setSelectedApps((prev) =>
      prev.includes(packageName)
        ? prev.filter((p) => p !== packageName)
        : [...prev, packageName]
    );
  };

  const getAppInfo = (packageName: string) => {
    return installedApps.find((app) => app.packageName === packageName);
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIconContainer}>
        <LinearGradient
          colors={[colors.primary[100], colors.primary[50]]}
          style={styles.emptyIconGradient}
        >
          <ShieldBan size={48} color={colors.primary[400]} />
        </LinearGradient>
      </View>
      <Text style={styles.emptyTitle}>차단 그룹이 없어요</Text>
      <Text style={styles.emptySubtitle}>
        집중하고 싶을 때 방해되는 앱들을{'\n'}그룹으로 묶어 한 번에 차단해보세요
      </Text>
      <TouchableOpacity
        style={styles.emptyAddButton}
        onPress={() => setIsAddModalVisible(true)}
      >
        <Text style={styles.emptyAddButtonText}>첫 번째 그룹 만들기</Text>
      </TouchableOpacity>
    </View>
  );

  const renderGroupCard = ({ item, index }: { item: any; index: number }) => {
    const isActive = item.isActive;

    return (
      <Animated.View style={[styles.groupCard, isActive && styles.groupCardActive]}>
        <View style={styles.groupContent}>
          <View style={styles.groupMainContent}>
            <View style={[styles.groupIconContainer, isActive && styles.groupIconContainerActive]}>
              <ShieldBan size={24} color={isActive ? colors.primary[500] : colors.text.secondary} />
            </View>

            <View style={styles.groupInfo}>
              <View style={styles.groupHeader}>
                <Text style={styles.groupName}>{item.name}</Text>
                {isActive && (
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>차단 중</Text>
                  </View>
                )}
              </View>

              <View style={styles.appPreviewRow}>
                {item.apps.slice(0, 4).map((packageName: string, idx: number) => {
                  const appInfo = getAppInfo(packageName);
                  return (
                    <View
                      key={packageName}
                      style={[
                        styles.appPreviewIcon,
                        { marginLeft: idx > 0 ? -8 : 0, zIndex: 4 - idx },
                      ]}
                    >
                      {appInfo?.icon && appInfo.icon.startsWith('data:image') ? (
                        <Image
                          source={{ uri: appInfo.icon }}
                          style={styles.appPreviewIconImage}
                        />
                      ) : (
                        <Text style={styles.appPreviewIconText}>{appInfo?.icon || '📱'}</Text>
                      )}
                    </View>
                  );
                })}
                {item.apps.length > 4 && (
                  <View style={[styles.appPreviewIcon, styles.appPreviewMore, { marginLeft: -8 }]}>
                    <Text style={styles.appPreviewMoreText}>+{item.apps.length - 4}</Text>
                  </View>
                )}
                <Text style={styles.appCountText}>{item.apps.length}개 앱</Text>
              </View>
            </View>
          </View>

          {/* 수정/삭제 버튼 */}
          <View style={styles.groupActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleEditGroup(item.id)}
              activeOpacity={0.7}
            >
              <Edit3 size={18} color={colors.text.secondary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleDeleteGroup(item.id)}
              activeOpacity={0.7}
            >
              <Trash2 size={18} color={colors.status.error} />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.toggleButton, isActive && styles.toggleButtonActive]}
          onPress={() => toggleBlockGroup(item.id)}
          activeOpacity={0.8}
        >
          <Animated.View
            style={[styles.toggleCircle, isActive && styles.toggleCircleActive]}
          />
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>앱 차단</Text>
        <Text style={styles.headerSubtitle}>집중할 시간, 방해 앱을 차단하세요</Text>
      </View>

      {/* 활성화된 그룹 요약 */}
      {blockGroups.some(g => g.isActive) && (
        <View style={styles.activeGroupSummary}>
          <LinearGradient
            colors={[colors.primary[400], colors.primary[500]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.activeGroupGradient}
          >
            <View style={styles.activeGroupContent}>
              <Lock size={24} color={colors.text.inverse} />
              <View style={styles.activeGroupInfo}>
                <Text style={styles.activeGroupTitle}>차단 모드 활성화됨</Text>
                <Text style={styles.activeGroupCount}>
                  {blockGroups.filter(g => g.isActive).length}개 그룹 · {
                    blockGroups.filter(g => g.isActive).reduce((acc, g) => acc + g.apps.length, 0)
                  }개 앱 차단 중
                </Text>
              </View>
            </View>
          </LinearGradient>
        </View>
      )}

      {/* 그룹 리스트 */}
      <FlatList
        data={blockGroups}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={[
          styles.listContent,
          blockGroups.length === 0 && styles.listContentEmpty,
        ]}
        renderItem={renderGroupCard}
        showsVerticalScrollIndicator={false}
      />

      {/* FAB 버튼 */}
      {blockGroups.length > 0 && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setIsAddModalVisible(true)}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={[colors.primary[400], colors.primary[500]]}
            style={styles.fabGradient}
          >
            <Plus size={28} color={colors.text.inverse} />
          </LinearGradient>
        </TouchableOpacity>
      )}

      {/* 그룹 추가 모달 */}
      <Modal
        visible={isAddModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsAddModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            {/* 모달 핸들 */}
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingGroupId ? '그룹 수정' : '새 차단 그룹'}</Text>
              <TouchableOpacity
                style={styles.closeButtonContainer}
                onPress={() => {
                  setIsAddModalVisible(false);
                  setEditingGroupId(null);
                  setNewGroupName('');
                  setSelectedApps([]);
                }}
              >
                <X size={18} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalScrollView}
              contentContainerStyle={styles.modalScrollContent}
              showsVerticalScrollIndicator={false}
            >

            {/* 아이콘 선택 */}
            <View style={styles.iconSelectSection}>
              <Text style={styles.sectionLabel}>아이콘</Text>
              <View style={styles.iconGrid}>
                {GROUP_ICONS.map((icon) => (
                  <TouchableOpacity
                    key={icon}
                    style={[
                      styles.iconOption,
                      selectedIcon === icon && styles.iconOptionSelected,
                    ]}
                    onPress={() => setSelectedIcon(icon)}
                  >
                    <Text style={styles.iconOptionText}>{icon}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* 그룹 이름 */}
            <View style={styles.inputSection}>
              <Text style={styles.sectionLabel}>그룹 이름</Text>
              <TextInput
                style={styles.input}
                placeholder="예: SNS 차단, 게임 차단"
                placeholderTextColor={colors.text.tertiary}
                value={newGroupName}
                onChangeText={setNewGroupName}
              />
            </View>

            {/* 그룹 설명 */}
            <View style={styles.inputSection}>
              <Text style={styles.sectionLabel}>설명 (선택)</Text>
              <TextInput
                style={[styles.input, styles.inputMultiline]}
                placeholder="이 그룹에 대한 설명을 입력하세요"
                placeholderTextColor={colors.text.tertiary}
                value={newGroupDescription}
                onChangeText={setNewGroupDescription}
                multiline
                numberOfLines={2}
              />
            </View>

            {/* 앱 선택 */}
            <TouchableOpacity
              style={styles.selectAppsButton}
              onPress={() => setIsAppSelectModalVisible(true)}
              activeOpacity={0.7}
            >
              <View style={styles.selectAppsLeft}>
                <View style={styles.selectAppsIconContainer}>
                  <Smartphone size={20} color={colors.primary[400]} />
                </View>
                <View>
                  <Text style={styles.selectAppsButtonText}>차단할 앱 선택</Text>
                  <Text style={styles.selectAppsCount}>
                    {selectedApps.length > 0
                      ? `${selectedApps.length}개 앱 선택됨`
                      : '앱을 선택해주세요'}
                  </Text>
                </View>
              </View>
              <ChevronRight size={20} color={colors.text.tertiary} />
            </TouchableOpacity>

            {/* 선택된 앱 미리보기 */}
            {selectedApps.length > 0 && (
              <View style={styles.selectedAppsPreview}>
                {selectedApps.slice(0, 8).map((packageName) => {
                  const appInfo = getAppInfo(packageName);
                  return (
                    <TouchableOpacity
                      key={packageName}
                      style={styles.selectedAppChip}
                      onPress={() => toggleAppSelection(packageName)}
                    >
                      {appInfo?.icon && appInfo.icon.startsWith('data:image') ? (
                        <Image
                          source={{ uri: appInfo.icon }}
                          style={styles.selectedAppIconImage}
                        />
                      ) : (
                        <Text style={styles.selectedAppIcon}>{appInfo?.icon || '📱'}</Text>
                      )}
                      <Text style={styles.selectedAppName} numberOfLines={1}>
                        {appInfo?.appName}
                      </Text>
                      <Text style={styles.selectedAppRemove}>×</Text>
                    </TouchableOpacity>
                  );
                })}
                {selectedApps.length > 8 && (
                  <View style={styles.selectedAppChip}>
                    <Text style={styles.selectedAppName}>+{selectedApps.length - 8}개</Text>
                  </View>
                )}
              </View>
            )}

            {/* 생성 버튼 */}
            <TouchableOpacity
              style={[
                styles.createButton,
                (!newGroupName.trim() || selectedApps.length === 0) && styles.createButtonDisabled,
              ]}
              onPress={handleAddGroup}
              disabled={!newGroupName.trim() || selectedApps.length === 0}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={
                  newGroupName.trim() && selectedApps.length > 0
                    ? [colors.primary[400], colors.primary[500]]
                    : [colors.border.default, colors.border.default]
                }
                style={styles.createButtonGradient}
              >
                <Text style={styles.createButtonText}>{editingGroupId ? '수정 완료' : '그룹 만들기'}</Text>
              </LinearGradient>
            </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* 앱 선택 모달 */}
      <Modal
        visible={isAppSelectModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsAppSelectModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.appSelectModal}>
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>앱 선택</Text>
              <TouchableOpacity
                style={styles.closeButtonContainer}
                onPress={() => setIsAppSelectModalVisible(false)}
              >
                <X size={18} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>

            {/* 검색바 */}
            <View style={styles.searchContainer}>
              <Search size={18} color={colors.text.tertiary} />
              <TextInput
                style={styles.searchInput}
                placeholder="앱 이름으로 검색"
                placeholderTextColor={colors.text.tertiary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <X size={16} color={colors.text.tertiary} />
                </TouchableOpacity>
              )}
            </View>

            {/* 선택된 앱 수 */}
            <View style={styles.selectionInfo}>
              <Text style={styles.selectionInfoText}>
                {selectedApps.length}개 선택됨
              </Text>
              {selectedApps.length > 0 && (
                <TouchableOpacity onPress={() => setSelectedApps([])}>
                  <Text style={styles.clearAllText}>전체 해제</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* 앱 리스트 */}
            <FlatList
              data={filteredApps}
              keyExtractor={(item) => item.packageName}
              style={styles.appList}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const isSelected = selectedApps.includes(item.packageName);
                return (
                  <TouchableOpacity
                    style={[styles.appItem, isSelected && styles.appItemSelected]}
                    onPress={() => toggleAppSelection(item.packageName)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.appItemIconContainer}>
                      {item.icon && item.icon.startsWith('data:image') ? (
                        <Image
                          source={{ uri: item.icon }}
                          style={styles.appItemIconImage}
                        />
                      ) : (
                        <Text style={styles.appItemIconText}>{item.icon || '📱'}</Text>
                      )}
                    </View>
                    <View style={styles.appItemInfo}>
                      <Text style={styles.appItemName}>{item.appName}</Text>
                    </View>
                    <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                      {isSelected && <Check size={14} color={colors.text.inverse} />}
                    </View>
                  </TouchableOpacity>
                );
              }}
            />

            {/* 완료 버튼 */}
            <TouchableOpacity
              style={styles.doneButton}
              onPress={() => setIsAppSelectModalVisible(false)}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={[colors.primary[400], colors.primary[500]]}
                style={styles.doneButtonGradient}
              >
                <Text style={styles.doneButtonText}>
                  {selectedApps.length > 0
                    ? `${selectedApps.length}개 앱 선택 완료`
                    : '앱을 선택해주세요'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  activeGroupSummary: {
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
  },
  activeGroupGradient: {
    padding: theme.spacing.md,
  },
  activeGroupContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeGroupIcon: {
    fontSize: 24,
    marginRight: theme.spacing.md,
  },
  activeGroupInfo: {
    flex: 1,
  },
  activeGroupTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.inverse,
  },
  activeGroupCount: {
    fontSize: theme.fontSize.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  listContent: {
    padding: theme.spacing.lg,
    paddingTop: 0,
  },
  listContentEmpty: {
    flex: 1,
  },

  // Empty State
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
  emptyIcon: {
    fontSize: 48,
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
    backgroundColor: colors.primary[400],
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.full,
  },
  emptyAddButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.inverse,
  },

  // Group Card
  groupCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  groupCardActive: {
    borderColor: colors.primary[300],
    backgroundColor: colors.primary[50],
  },
  groupContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  groupMainContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  groupIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  groupIconContainerActive: {
    backgroundColor: colors.primary[100],
  },
  groupIcon: {
    fontSize: 24,
  },
  groupInfo: {
    flex: 1,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  groupName: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
  },
  activeBadge: {
    backgroundColor: colors.primary[400],
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.full,
    marginLeft: theme.spacing.sm,
  },
  activeBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.text.inverse,
  },
  appPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appPreviewIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: colors.background.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.background.secondary,
  },
  appPreviewIconImage: {
    width: 28,
    height: 28,
    borderRadius: 8,
  },
  appPreviewIconText: {
    fontSize: 14,
  },
  appPreviewMore: {
    backgroundColor: colors.border.default,
  },
  appPreviewMoreText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  appCountText: {
    fontSize: theme.fontSize.sm,
    color: colors.text.tertiary,
    marginLeft: theme.spacing.sm,
  },

  // Toggle
  toggleButton: {
    width: 52,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.border.default,
    justifyContent: 'center',
    padding: 2,
  },
  toggleButtonActive: {
    backgroundColor: colors.primary[400],
  },
  toggleCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.background.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleCircleActive: {
    alignSelf: 'flex-end',
  },

  // FAB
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
  fabIcon: {
    fontSize: 32,
    color: colors.text.inverse,
    fontWeight: '300',
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: theme.spacing.sm,
    maxHeight: '90%',
    flex: 1,
  },
  modalScrollView: {
    flex: 1,
  },
  modalScrollContent: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: colors.border.default,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: theme.spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  modalTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: '700',
    color: colors.text.primary,
  },
  closeButtonContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    fontSize: 16,
    color: colors.text.secondary,
  },

  // Icon Select
  iconSelectSection: {
    marginBottom: theme.spacing.lg,
  },
  sectionLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: '600',
    color: colors.text.secondary,
    marginBottom: theme.spacing.sm,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  iconOption: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  iconOptionSelected: {
    backgroundColor: colors.primary[100],
    borderWidth: 2,
    borderColor: colors.primary[400],
  },
  iconOptionText: {
    fontSize: 20,
  },

  // Input
  inputSection: {
    marginBottom: theme.spacing.md,
  },
  input: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  inputMultiline: {
    minHeight: 70,
    textAlignVertical: 'top',
  },

  // Select Apps Button
  selectAppsButton: {
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  selectAppsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectAppsIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  selectAppsIcon: {
    fontSize: 20,
  },
  selectAppsButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: '500',
    color: colors.text.primary,
  },
  selectAppsCount: {
    fontSize: theme.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  selectAppsArrow: {
    fontSize: 24,
    color: colors.text.tertiary,
  },

  // Selected Apps Preview
  selectedAppsPreview: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: theme.spacing.md,
  },
  selectedAppChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary[50],
    borderRadius: theme.borderRadius.full,
    paddingLeft: 8,
    paddingRight: 10,
    paddingVertical: 6,
    marginRight: theme.spacing.xs,
    marginBottom: theme.spacing.xs,
    borderWidth: 1,
    borderColor: colors.primary[200],
  },
  selectedAppIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  selectedAppIconImage: {
    width: 20,
    height: 20,
    marginRight: 4,
    borderRadius: 4,
  },
  selectedAppName: {
    fontSize: theme.fontSize.sm,
    color: colors.primary[600],
    maxWidth: 70,
    fontWeight: '500',
  },
  selectedAppRemove: {
    fontSize: 16,
    color: colors.primary[400],
    marginLeft: 4,
  },

  // Create Button
  createButton: {
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    marginTop: theme.spacing.sm,
  },
  createButtonDisabled: {},
  createButtonGradient: {
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  createButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.inverse,
  },

  // App Select Modal
  appSelectModal: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
    height: '90%',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: theme.spacing.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: colors.text.primary,
  },
  searchClear: {
    fontSize: 16,
    color: colors.text.tertiary,
    padding: 4,
  },
  selectionInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    paddingHorizontal: 4,
  },
  selectionInfoText: {
    fontSize: theme.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  clearAllText: {
    fontSize: theme.fontSize.sm,
    color: colors.primary[400],
    fontWeight: '500',
  },
  appList: {
    flex: 1,
  },
  appItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
    marginBottom: 4,
  },
  appItemSelected: {
    backgroundColor: colors.primary[50],
  },
  appItemIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
  },
  appItemIconImage: {
    width: 48,
    height: 48,
    borderRadius: 12,
  },
  appItemIconText: {
    fontSize: 24,
  },
  appItemInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  appItemName: {
    fontSize: theme.fontSize.md,
    fontWeight: '500',
    color: colors.text.primary,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border.default,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: colors.primary[400],
    borderColor: colors.primary[400],
  },
  checkmark: {
    color: colors.text.inverse,
    fontSize: 12,
    fontWeight: '700',
  },
  doneButton: {
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    marginTop: theme.spacing.md,
  },
  doneButtonGradient: {
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  doneButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: colors.text.inverse,
  },
});
