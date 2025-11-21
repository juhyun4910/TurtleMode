import { create } from 'zustand';

interface BlockGroup {
  id: string;
  name: string;
  apps: string[];
  isActive: boolean;
  startTime?: Date;
  endTime?: Date;
}

interface FocusSession {
  id: string;
  startTime: Date;
  endTime?: Date;
  duration: number;
  focusTarget?: string;
  blockGroupId: string;
}

interface BlockingState {
  blockGroups: BlockGroup[];
  currentSession: FocusSession | null;
  installedApps: Array<{ packageName: string; appName: string; icon?: string }>;

  setBlockGroups: (groups: BlockGroup[]) => void;
  addBlockGroup: (group: BlockGroup) => void;
  updateBlockGroup: (id: string, updates: Partial<BlockGroup>) => void;
  removeBlockGroup: (id: string) => void;
  toggleBlockGroup: (id: string) => void;

  setCurrentSession: (session: FocusSession | null) => void;
  setInstalledApps: (apps: Array<{ packageName: string; appName: string; icon?: string }>) => void;
}

export const useBlockingStore = create<BlockingState>((set) => ({
  blockGroups: [],
  currentSession: null,
  installedApps: [],

  setBlockGroups: (blockGroups) => set({ blockGroups }),

  addBlockGroup: (group) =>
    set((state) => ({ blockGroups: [...state.blockGroups, group] })),

  updateBlockGroup: (id, updates) =>
    set((state) => ({
      blockGroups: state.blockGroups.map((g) =>
        g.id === id ? { ...g, ...updates } : g
      ),
    })),

  removeBlockGroup: (id) =>
    set((state) => ({
      blockGroups: state.blockGroups.filter((g) => g.id !== id),
    })),

  toggleBlockGroup: (id) =>
    set((state) => ({
      blockGroups: state.blockGroups.map((g) =>
        g.id === id ? { ...g, isActive: !g.isActive } : g
      ),
    })),

  setCurrentSession: (currentSession) => set({ currentSession }),
  setInstalledApps: (installedApps) => set({ installedApps }),
}));
