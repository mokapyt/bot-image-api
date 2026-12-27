export interface UserCardRenderParams {
  userName: string;
  groupName: string;
  badgeTitle: string;
  userCount: number;
  totalGroupCount: number;
  userRank: number;
  totalMembers: number;
  globalCount?: number;
  level?: number;
  currentXp?: number;
  stepXp?: number;
  primaryColor?: string;
  secondaryColor?: string;
  avatarBase64?: string | null;
  themeId?: string;
  username?: string;
  streakDays?: number;
  bestStreak?: number;
  dailyActivity?: number[];
}

export interface FontConfig {
  fontFiles?: string[];
  defaultFontFamily?: string;
}

export interface CardTheme {
  id: string;
  number: number;
  name: string;
  shortName: string;
  description: string;
  aspectRatio: '16:9' | '1:1';
  category?: 'classic' | 'enhanced';
  width: number;
  height: number;
  renderWidth: number;
  renderSvg: (params: UserCardRenderParams) => string;
}

export interface ThemeMetadata {
  id: string;
  number: number;
  name: string;
  shortName: string;
  description: string;
  aspectRatio: '16:9' | '1:1';
  category: 'classic' | 'enhanced';
}
