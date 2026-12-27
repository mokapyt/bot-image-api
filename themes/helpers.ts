import type { UserCardRenderParams } from './types.ts';

// عائلة الخطوط المعتمدة التي تجمع الخط العربي مع بديل الإيموجيات والرموز والزخارف العالمية
export const EMOJI_FONT_STACK =
  "Cairo, 'Noto Emoji', 'Noto Sans Math', 'Noto Sans Symbols 2', 'Noto Music', 'Noto Sans Javanese', 'Noto Serif Tibetan', 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif";

export function escapeXml(unsafe: string): string {
  return (unsafe || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function cleanText(text: string): string {
  if (!text) return '';
  return text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function truncateText(text: string, maxChars: number): string {
  const cleaned = cleanText(text);
  const chars = Array.from(cleaned);
  if (chars.length <= maxChars) return cleaned;
  return chars.slice(0, maxChars - 1).join('') + '…';
}

export function sanitizeHex(color: string | undefined, fallback: string): string {
  if (!color) return fallback;
  const trimmed = color.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return fallback;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = sanitizeHex(hex, '#ff6a00').slice(1);
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
  );
}

/**
 * مزج لونين بنسبة weight للون الثاني (0 = كله color1, 1 = كله color2)
 */
export function mixColors(color1: string, color2: string, weight: number): string {
  const c1 = hexToRgb(color1);
  const c2 = hexToRgb(color2);
  const w = Math.max(0, Math.min(1, weight));
  return rgbToHex(
    c1.r + (c2.r - c1.r) * w,
    c1.g + (c2.g - c1.g) * w,
    c1.b + (c2.b - c1.b) * w
  );
}

export function lightenColor(hex: string, amount: number): string {
  return mixColors(hex, '#ffffff', amount);
}

export function darkenColor(hex: string, amount: number): string {
  return mixColors(hex, '#000000', amount);
}

export function getLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function ensureReadableAccent(hex: string, onDark = true): string {
  const lum = getLuminance(hex);
  if (onDark && lum < 0.16) return lightenColor(hex, 0.45);
  if (!onDark && lum > 0.52) return darkenColor(hex, 0.42);
  return hex;
}

export const CARD_TITLE = 'My Card - بطاقتي';
export const WATERMARK_TEXT = 'Activity Tracker bot';

export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 10_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toLocaleString('en-US');
}

export interface ComputedCardMetrics {
  primaryColor: string;
  secondaryColor: string;
  userName: string;
  groupName: string;
  badgeTitle: string;
  usernameLabel: string;
  userCount: number;
  totalGroupCount: number;
  userRank: number;
  totalMembers: number;
  globalCount: number;
  level: number;
  currentXp: number;
  stepXp: number;
  pct: string;
  xpProgress: number;
  remXp: number;
  nextLevel: number;
  streakDays: number;
  bestStreak: number;
  dailyActivity: number[];
}

export function computeCardMetrics(params: UserCardRenderParams): ComputedCardMetrics {
  const primaryColor = sanitizeHex(params.primaryColor, '#38bdf8');
  const secondaryColor = sanitizeHex(params.secondaryColor, '#818cf8');
  const rawUser = params.userName || 'عضو';
  const rawGroup = params.groupName || 'مجموعة';
  const rawBadge = params.badgeTitle || 'عضو متفاعل';

  const userName = escapeXml(truncateText(rawUser, 26) || rawUser);
  const groupName = escapeXml(truncateText(rawGroup, 32) || rawGroup);
  const badgeTitle = escapeXml(truncateText(rawBadge, 28) || rawBadge);
  const cleanUsername = cleanText(params.username || '').replace(/^@+/, '');
  const usernameLabel = escapeXml(cleanUsername ? `@${cleanUsername}` : truncateText(rawGroup, 28));

  const userCount = Math.max(0, Number(params.userCount) || 0);
  const totalGroupCount = Math.max(1, Number(params.totalGroupCount) || 1);
  const userRank = Math.max(1, Number(params.userRank) || 1);
  const totalMembers = Math.max(1, Number(params.totalMembers) || 1);
  const globalCount = Math.max(userCount, Number(params.globalCount) || userCount);
  const stepXp = Math.max(1, Number(params.stepXp) || 75);
  const level = Math.max(1, Number(params.level) || 1);
  const currentXp = Math.max(0, Number(params.currentXp) || 0);

  const pct = Math.min(100, Math.max(0, (userCount / totalGroupCount) * 100)).toFixed(1);
  const xpProgress = Math.min(100, Math.max(0, Math.round((currentXp / stepXp) * 100)));
  const remXp = Math.max(0, stepXp - currentXp);
  const nextLevel = level + 1;

  const rawStreak = Number(params.streakDays);
  const streakDays = Number.isFinite(rawStreak) && rawStreak >= 0 ? Math.floor(rawStreak) : (userCount > 0 ? 1 : 0);
  const rawBest = Number(params.bestStreak);
  const bestStreak = Number.isFinite(rawBest) && rawBest >= streakDays ? Math.floor(rawBest) : streakDays;

  // تطبيع مصفوفة آخر 30 يوم من بيانات قاعدة البيانات الحقيقية
  let dailyActivity: number[] = [];
  if (Array.isArray(params.dailyActivity) && params.dailyActivity.length > 0) {
    const cleaned = params.dailyActivity.slice(-30).map((v) => Math.max(0, Number(v) || 0));
    while (cleaned.length < 30) {
      cleaned.unshift(0);
    }
    dailyActivity = cleaned;
  } else {
    dailyActivity = new Array(30).fill(0);
    if (userCount > 0) {
      dailyActivity[29] = userCount;
    }
  }

  return {
    primaryColor,
    secondaryColor,
    userName,
    groupName,
    badgeTitle,
    usernameLabel,
    userCount,
    totalGroupCount,
    userRank,
    totalMembers,
    globalCount,
    level,
    currentXp,
    stepXp,
    pct,
    xpProgress,
    remXp,
    nextLevel,
    streakDays,
    bestStreak,
    dailyActivity,
  };
}

export const SVG_ICONS = {
  lightning: (fill = '#fbbf24', size = 20) => `
    <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
      <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" fill="${fill}" stroke="${fill}" stroke-width="1.5" stroke-linejoin="round"/>
    </svg>`,
  chat: (fill = '#38bdf8', size = 22) => `
    <g transform="translate(${-size / 2}, ${-size / 2})">
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
        <path d="M21 11.5C21 16.1944 16.9706 20 12 20C10.5276 20 9.13682 19.6644 7.91572 19.0689L3 20.5L4.67595 16.8129C3.63004 15.3023 3 13.4831 3 11.5C3 6.80558 7.02944 3 12 3C16.9706 3 21 6.80558 21 11.5Z" fill="${fill}" fill-opacity="0.2" stroke="${fill}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="8" cy="11.5" r="1" fill="${fill}"/>
        <circle cx="12" cy="11.5" r="1" fill="${fill}"/>
        <circle cx="16" cy="11.5" r="1" fill="${fill}"/>
      </svg>
    </g>`,
  trophy: (fill = '#f59e0b', size = 22) => `
    <g transform="translate(${-size / 2}, ${-size / 2})">
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
        <path d="M6 9V4H18V9C18 12.3137 15.3137 15 12 15C8.68629 15 6 12.3137 6 9Z" fill="${fill}" fill-opacity="0.2" stroke="${fill}" stroke-width="2"/>
        <path d="M6 5H3C3 7.5 4.5 9 6 9.5M18 5H21C21 7.5 19.5 9 18 9.5M12 15V19M8 21H16" stroke="${fill}" stroke-width="2" stroke-linecap="round"/>
      </svg>
    </g>`,
  globe: (fill = '#38bdf8', size = 22) => `
    <g transform="translate(${-size / 2}, ${-size / 2})">
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="${fill}" stroke-width="2" fill="${fill}" fill-opacity="0.15"/>
        <path d="M3 12H21M12 3C14.5 6 15.5 9 15.5 12C15.5 15 14.5 18 12 21C9.5 18 8.5 15 8.5 12C8.5 9 9.5 6 12 3Z" stroke="${fill}" stroke-width="1.8"/>
      </svg>
    </g>`,
  star: (fill = '#f59e0b', size = 16) => `
    <g transform="translate(${-size / 2}, ${-size / 2})">
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}">
        <polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9"/>
      </svg>
    </g>`,
  sparkle: (fill = '#f59e0b', size = 16) => `
    <g transform="translate(${-size / 2}, ${-size / 2})">
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}">
        <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"/>
      </svg>
    </g>`,
  mask: (fill = '#ec4899', size = 16) => `
    <g transform="translate(${-size / 2}, ${-size / 2})">
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${fill}" stroke-width="2">
        <path d="M2 10C2 15 6 19 12 19C18 19 22 15 22 10C22 7 20 5 17 5C14 5 13 7 12 8C11 7 10 5 7 5C4 5 2 7 2 10Z" fill="${fill}" fill-opacity="0.2"/>
        <ellipse cx="7.5" cy="11.5" rx="2" ry="1.5" fill="${fill}"/>
        <ellipse cx="16.5" cy="11.5" rx="2" ry="1.5" fill="${fill}"/>
      </svg>
    </g>`,
  pin: (fill = '#94a3b8', size = 14) => `
    <g transform="translate(${-size / 2}, ${-size / 2})">
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}">
        <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9C9.5 7.62 10.62 6.5 12 6.5C13.38 6.5 14.5 7.62 14.5 9C14.5 10.38 13.38 11.5 12 11.5Z"/>
      </svg>
    </g>`,
  userSilhouette: (fill = '#e2e8f0', bg = '#1e293b', cx = 0, cy = 0, r = 40) => `
    <g>
      ${bg && bg !== 'none' ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${bg}" />` : ''}
      <circle cx="${cx}" cy="${cy - r * 0.22}" r="${r * 0.34}" fill="${fill}" />
      <path d="M ${cx - r * 0.68} ${cy + r * 0.72} Q ${cx - r * 0.56} ${cy + r * 0.14} ${cx} ${cy + r * 0.14} Q ${cx + r * 0.56} ${cy + r * 0.14} ${cx + r * 0.68} ${cy + r * 0.72} Z" fill="${fill}" />
    </g>`,
  flame: (fill = '#f59e0b', size = 22) => `
    <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
      <path d="M12 2.5C12.8 6 16.5 8 17.8 11.8C19 15.2 17.5 19.6 13.6 21C14.7 19.1 14.3 16.8 12.6 15.4C12.1 17.5 10.6 18.8 9.2 19.5C7.1 18.2 6 15.4 6.6 12.6C7.2 9.8 9.4 8.2 10.1 5.8C10.9 4.5 11.5 3.4 12 2.5Z" fill="${fill}" fill-opacity="0.28" stroke="${fill}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M12 13.2C13 14.8 13.5 16.5 12.5 18.5C11.4 18.1 10.6 16.8 10.8 15.4C10.9 14.6 11.4 13.9 12 13.2Z" fill="${fill}"/>
    </svg>`,
  trendingUp: (fill = '#38bdf8', size = 22) => `
    <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${fill}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
      <polyline points="16 7 22 7 22 13"/>
    </svg>`,
};

/**
 * أيقونات متجهة محاذاة من الزاوية العلوية اليسرى (0,0) للوحات والبطاقات المحسّنة
 */
export const SVG_ICONS_TL = {
  chat: (fill = '#38bdf8', size = 22) => `
    <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
      <path d="M21 11.5C21 16.1944 16.9706 20 12 20C10.5276 20 9.13682 19.6644 7.91572 19.0689L3 20.5L4.67595 16.8129C3.63004 15.3023 3 13.4831 3 11.5C3 6.80558 7.02944 3 12 3C16.9706 3 21 6.80558 21 11.5Z" fill="${fill}" fill-opacity="0.2" stroke="${fill}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="8" cy="11.5" r="1.1" fill="${fill}"/>
      <circle cx="12" cy="11.5" r="1.1" fill="${fill}"/>
      <circle cx="16" cy="11.5" r="1.1" fill="${fill}"/>
    </svg>`,
  globe: (fill = '#38bdf8', size = 22) => `
    <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="${fill}" stroke-width="2" fill="${fill}" fill-opacity="0.16"/>
      <path d="M3 12H21M12 3C14.5 6 15.5 9 15.5 12C15.5 15 14.5 18 12 21C9.5 18 8.5 15 8.5 12C8.5 9 9.5 6 12 3Z" stroke="${fill}" stroke-width="1.8"/>
    </svg>`,
  flame: SVG_ICONS.flame,
  trendingUp: SVG_ICONS.trendingUp,
};
