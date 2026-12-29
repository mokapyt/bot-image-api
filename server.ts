import express from 'express';
import path from 'path';
import fs from 'fs';
import { Resvg } from '@resvg/resvg-js';
import {
  renderThemeCardPng,
  renderThemesCatalogPng,
  getThemesMetadata,
  type UserCardRenderParams,
} from './themes/index.ts';
import { renderRadarSvg, type RadarRenderParams } from './themes/radar_card.ts';
import {
  renderTrophyCabinetPng,
  renderSingleTrophyPng,
  TROPHY_DEFINITIONS,
  type TrophyCabinetEntry,
} from './themes/trophies.ts';

// ==============================================================================
// ==================== إعدادات الخط العربي والطباعة (Cairo Font) ====================
// ==============================================================================
const fontDir = path.join(process.cwd(), 'fonts');
const fontPath = path.join(fontDir, 'Cairo.ttf');
const hasCairoFont = fs.existsSync(fontPath);

// قراءة جميع خطوط المجلد تلقائياً (Cairo وأي خطوط إيموجي مثل NotoEmoji أو أي خط يضاف)
function getLoadedFontFiles(): string[] {
  if (!fs.existsSync(fontDir)) return [];
  return fs.readdirSync(fontDir)
    .filter(f => f.toLowerCase().endsWith('.ttf') || f.toLowerCase().endsWith('.otf'))
    .map(f => path.join(fontDir, f));
}

// عائلة الخطوط المعتمدة التي تجمع الخط العربي مع بديل الإيموجيات والرموز والزخارف العالمية
const EMOJI_FONT_STACK = "Cairo, 'Noto Emoji', 'Noto Sans Math', 'Noto Sans Symbols 2', 'Noto Music', 'Noto Sans Javanese', 'Noto Serif Tibetan', 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif";

function escapeXml(unsafe: string): string {
  return (unsafe || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * تنظيف النصوص من محارف التحكم غير المرئية مع الاحتفاظ الكامل بالإيموجيات والنصوص العربية
 */
function cleanText(text: string): string {
  if (!text) return '';
  return text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// ==============================================================================
// ==================== واجهات البيانات (Interfaces) ============================
// ==============================================================================
export type { UserCardRenderParams };

export interface PodiumRenderParams {
  groupName: string;
  topUsers: Array<{ user_name: string; message_count: number; avatarBase64?: string | null; color?: string }>;
  primaryColor?: string;
  secondaryColor?: string;
  groupAvatarBase64?: string | null;
  top1AvatarBase64?: string | null;
  top2AvatarBase64?: string | null;
  top3AvatarBase64?: string | null;
}

// ==============================================================================
// ==================== مولدات الأيقونات المتجهية (SVG Icons) ====================
// ==============================================================================
const SVG_ICONS = {
  lightning: (fill = '#fbbf24', size = 20) => `
    <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
      <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" fill="${fill}" stroke="${fill}" stroke-width="1.5" stroke-linejoin="round"/>
    </svg>`,
  crown: (fill = '#fbbf24', size = 24) => `
    <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
      <path d="M5 16L3 5L8.5 10L12 4L15.5 10L21 5L19 16H5Z" fill="${fill}" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="12" cy="4" r="1.5" fill="#ffffff"/>
      <circle cx="3" cy="5" r="1.5" fill="#ffffff"/>
      <circle cx="21" cy="5" r="1.5" fill="#ffffff"/>
      <rect x="5" y="16" width="14" height="2.5" rx="1" fill="#f59e0b"/>
    </svg>`,
  goldMedal: (radius = 28) => `
    <g>
      <circle cx="0" cy="0" r="${radius}" fill="#451a03" stroke="#f59e0b" stroke-width="2"/>
      <circle cx="0" cy="0" r="${radius - 4}" fill="url(#goldPillarGrad)"/>
      <path d="M-6 -10 L0 -16 L6 -10 L0 -4 Z" fill="#ffffff" opacity="0.8"/>
      <text x="0" y="8" text-anchor="middle" fill="#451a03" font-family="Cairo" font-weight="900" font-size="${Math.round(radius * 0.9)}">1</text>
    </g>`,
  silverMedal: (radius = 24) => `
    <g>
      <circle cx="0" cy="0" r="${radius}" fill="#1e293b" stroke="#94a3b8" stroke-width="2"/>
      <circle cx="0" cy="0" r="${radius - 4}" fill="url(#silverPillarGrad)"/>
      <text x="0" y="7" text-anchor="middle" fill="#0f172a" font-family="Cairo" font-weight="900" font-size="${Math.round(radius * 0.9)}">2</text>
    </g>`,
  bronzeMedal: (radius = 22) => `
    <g>
      <circle cx="0" cy="0" r="${radius}" fill="#431407" stroke="#ea580c" stroke-width="2"/>
      <circle cx="0" cy="0" r="${radius - 4}" fill="url(#bronzePillarGrad)"/>
      <text x="0" y="6" text-anchor="middle" fill="#ffffff" font-family="Cairo" font-weight="900" font-size="${Math.round(radius * 0.9)}">3</text>
    </g>`,
  chat: (fill = '#38bdf8', size = 22) => `
    <g transform="translate(${-size/2}, ${-size/2})">
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
        <path d="M21 11.5C21 16.1944 16.9706 20 12 20C10.5276 20 9.13682 19.6644 7.91572 19.0689L3 20.5L4.67595 16.8129C3.63004 15.3023 3 13.4831 3 11.5C3 6.80558 7.02944 3 12 3C16.9706 3 21 6.80558 21 11.5Z" fill="${fill}" fill-opacity="0.2" stroke="${fill}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="8" cy="11.5" r="1" fill="${fill}"/>
        <circle cx="12" cy="11.5" r="1" fill="${fill}"/>
        <circle cx="16" cy="11.5" r="1" fill="${fill}"/>
      </svg>
    </g>`,
  trophy: (fill = '#f59e0b', size = 22) => `
    <g transform="translate(${-size/2}, ${-size/2})">
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
        <path d="M6 9V4H18V9C18 12.3137 15.3137 15 12 15C8.68629 15 6 12.3137 6 9Z" fill="${fill}" fill-opacity="0.2" stroke="${fill}" stroke-width="2"/>
        <path d="M6 5H3C3 7.5 4.5 9 6 9.5M18 5H21C21 7.5 19.5 9 18 9.5M12 15V19M8 21H16" stroke="${fill}" stroke-width="2" stroke-linecap="round"/>
      </svg>
    </g>`,
  globe: (fill = '#38bdf8', size = 22) => `
    <g transform="translate(${-size/2}, ${-size/2})">
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="${fill}" stroke-width="2" fill="${fill}" fill-opacity="0.15"/>
        <path d="M3 12H21M12 3C14.5 6 15.5 9 15.5 12C15.5 15 14.5 18 12 21C9.5 18 8.5 15 8.5 12C8.5 9 9.5 6 12 3Z" stroke="${fill}" stroke-width="1.8"/>
      </svg>
    </g>`,
  star: (fill = '#f59e0b', size = 16) => `
    <g transform="translate(${-size/2}, ${-size/2})">
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}">
        <polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9"/>
      </svg>
    </g>`,
  mask: (fill = '#ec4899', size = 16) => `
    <g transform="translate(${-size/2}, ${-size/2})">
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${fill}" stroke-width="2">
        <path d="M2 10C2 15 6 19 12 19C18 19 22 15 22 10C22 7 20 5 17 5C14 5 13 7 12 8C11 7 10 5 7 5C4 5 2 7 2 10Z" fill="${fill}" fill-opacity="0.2"/>
        <ellipse cx="7.5" cy="11.5" rx="2" ry="1.5" fill="${fill}"/>
        <ellipse cx="16.5" cy="11.5" rx="2" ry="1.5" fill="${fill}"/>
      </svg>
    </g>`,
  pin: (fill = '#94a3b8', size = 14) => `
    <g transform="translate(${-size/2}, ${-size/2})">
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}">
        <path d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2ZM12 11.5C10.62 11.5 9.5 10.38 9.5 9C9.5 7.62 10.62 6.5 12 6.5C13.38 6.5 14.5 7.62 14.5 9C14.5 10.38 13.38 11.5 12 11.5Z"/>
      </svg>
    </g>`
};

// ==============================================================================
// ==================== رسم بطاقة المستخدم عبر نظام الثيمات (themes/) ===========
// ==============================================================================
export function renderUserCardPng(params: UserCardRenderParams): Buffer {
  const loadedFonts = getLoadedFontFiles();
  return renderThemeCardPng(params, {
    fontFiles: loadedFonts.length > 0 ? loadedFonts : undefined,
    defaultFontFamily: hasCairoFont ? 'Cairo' : undefined,
  });
}

export function renderRadarCardPng(params: RadarRenderParams): Buffer {
  const svg = renderRadarSvg(params);
  const loadedFonts = getLoadedFontFiles();
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 2560 },
    font: {
      fontFiles: loadedFonts.length > 0 ? loadedFonts : undefined,
      defaultFontFamily: hasCairoFont ? 'Cairo' : undefined,
      loadSystemFonts: true,
    },
  });
  return resvg.render().asPng();
}

// ==============================================================================
// ==================== رسم لوحة الشرف ومنصة التتويج الأوليمبية (/top) ===========
// ==============================================================================
export function renderPodiumCardPng(params: PodiumRenderParams): Buffer {
  const primaryColor = params.primaryColor || '#fbbf24';
  const secondaryColor = params.secondaryColor || '#f97316';
  const rawGroup = params.groupName || 'مجموعة الأبطال';
  const groupName = escapeXml(cleanText(rawGroup) || rawGroup);
  // ضبط حجم خط اسم المجموعة تلقائياً لضمان عدم حدوث أي تداخل أو قص
  const groupFontSize = groupName.length > 28 ? 30 : (groupName.length > 18 ? 34 : 40);
  const topUsers = params.topUsers || [];

  const top1 = topUsers[0] || { user_name: 'المركز الأول', message_count: 0 };
  const top2 = topUsers[1] || { user_name: 'المركز الثاني', message_count: 0 };
  const top3 = topUsers[2] || { user_name: 'المركز الثالث', message_count: 0 };
  
  // Ranks 4 to 8
  const user4 = topUsers[3] || { user_name: 'المستخدم الرابع', message_count: 0 };
  const user5 = topUsers[4] || { user_name: 'المستخدم الخامس', message_count: 0 };
  const user6 = topUsers[5] || { user_name: 'المستخدم السادس', message_count: 0 };
  const user7 = topUsers[6] || { user_name: 'المستخدم السابع', message_count: 0 };
  const user8 = topUsers[7] || { user_name: 'المستخدم الثامن', message_count: 0 };

  const getDisplayName = (u?: { user_name?: string }): string => {
    const raw = (u && u.user_name) ? String(u.user_name).trim() : '';
    const cleaned = cleanText(raw);
    if (cleaned) {
      return escapeXml(cleaned);
    }
    return raw ? escapeXml(raw) : 'عضو';
  };

  const name1 = getDisplayName(top1);
  const name2 = getDisplayName(top2);
  const name3 = getDisplayName(top3);
  const name4 = getDisplayName(user4);
  const name5 = getDisplayName(user5);
  const name6 = getDisplayName(user6);
  const name7 = getDisplayName(user7);
  const name8 = getDisplayName(user8);

  const count1 = Number(top1.message_count || 0).toLocaleString();
  const count2 = Number(top2.message_count || 0).toLocaleString();
  const count3 = Number(top3.message_count || 0).toLocaleString();
  const count4 = Number(user4.message_count || 0).toLocaleString();
  const count5 = Number(user5.message_count || 0).toLocaleString();
  const count6 = Number(user6.message_count || 0).toLocaleString();
  const count7 = Number(user7.message_count || 0).toLocaleString();
  const count8 = Number(user8.message_count || 0).toLocaleString();

  const top1Avatar = params.top1AvatarBase64 || top1.avatarBase64 || null;
  const top2Avatar = params.top2AvatarBase64 || top2.avatarBase64 || null;
  const top3Avatar = params.top3AvatarBase64 || top3.avatarBase64 || null;
  const avatar4 = user4.avatarBase64 || null;
  const avatar5 = user5.avatarBase64 || null;
  const avatar6 = user6.avatarBase64 || null;
  const avatar7 = user7.avatarBase64 || null;
  const avatar8 = user8.avatarBase64 || null;

  const getInitial = (name: string): string => {
    const raw = String(name || '').trim();
    const clean = cleanText(raw).trim();
    if (!clean) return '★';
    try {
      const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter
        ? new Intl.Segmenter('ar', { granularity: 'grapheme' })
        : null;
      if (segmenter) {
        const first = [...segmenter.segment(clean)][0]?.segment;
        if (first) return escapeXml(first);
      }
    } catch {
      // Fallback
    }
    return escapeXml(clean.charAt(0).toUpperCase());
  };

  // Distinct vibrant accent colors for ranks 4-8 (custom or standard palette)
  const color4 = user4.color || '#38bdf8'; // Sky blue
  const color5 = user5.color || '#a855f7'; // Purple
  const color6 = user6.color || '#ec4899'; // Pink
  const color7 = user7.color || '#10b981'; // Emerald
  const color8 = user8.color || '#f97316'; // Orange

  const avatarTag1 = top1Avatar ? `
    <image href="${top1Avatar}" x="778" y="283" width="244" height="244" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatar1)"/>
  ` : `
    <circle cx="900" cy="405" r="122" fill="#292C32" />
    <text x="900" y="415" text-anchor="middle" fill="#FFD76A" font-family="${EMOJI_FONT_STACK}" font-size="70" font-weight="900">${getInitial(top1.user_name)}</text>
  `;

  const avatarTag2 = top2Avatar ? `
    <image href="${top2Avatar}" x="408" y="373" width="184" height="184" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatar2)"/>
  ` : `
    <circle cx="500" cy="465" r="92" fill="#292C32" />
    <text x="500" y="475" text-anchor="middle" fill="#D4D8DF" font-family="${EMOJI_FONT_STACK}" font-size="52" font-weight="900">${getInitial(top2.user_name)}</text>
  `;

  const avatarTag3 = top3Avatar ? `
    <image href="${top3Avatar}" x="1208" y="373" width="184" height="184" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatar3)"/>
  ` : `
    <circle cx="1300" cy="465" r="92" fill="#292C32" />
    <text x="1300" y="475" text-anchor="middle" fill="#C88A55" font-family="${EMOJI_FONT_STACK}" font-size="52" font-weight="900">${getInitial(top3.user_name)}</text>
  `;

  const avatarTag4 = avatar4 ? `
    <image href="${avatar4}" x="1573" y="938" width="114" height="114" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatar4)"/>
  ` : `
    <circle cx="1630" cy="995" r="57" fill="#17191E" />
    <text x="1630" y="1005" text-anchor="middle" fill="${color4}" font-family="${EMOJI_FONT_STACK}" font-size="34" font-weight="900">${getInitial(user4.user_name)}</text>
  `;

  const avatarTag5 = avatar5 ? `
    <image href="${avatar5}" x="1208" y="938" width="114" height="114" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatar5)"/>
  ` : `
    <circle cx="1265" cy="995" r="57" fill="#17191E" />
    <text x="1265" y="1005" text-anchor="middle" fill="${color5}" font-family="${EMOJI_FONT_STACK}" font-size="34" font-weight="900">${getInitial(user5.user_name)}</text>
  `;

  const avatarTag6 = avatar6 ? `
    <image href="${avatar6}" x="843" y="938" width="114" height="114" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatar6)"/>
  ` : `
    <circle cx="900" cy="995" r="57" fill="#17191E" />
    <text x="900" y="1005" text-anchor="middle" fill="${color6}" font-family="${EMOJI_FONT_STACK}" font-size="34" font-weight="900">${getInitial(user6.user_name)}</text>
  `;

  const avatarTag7 = avatar7 ? `
    <image href="${avatar7}" x="478" y="938" width="114" height="114" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatar7)"/>
  ` : `
    <circle cx="535" cy="995" r="57" fill="#17191E" />
    <text x="535" y="1005" text-anchor="middle" fill="${color7}" font-family="${EMOJI_FONT_STACK}" font-size="34" font-weight="900">${getInitial(user7.user_name)}</text>
  `;

  const avatarTag8 = avatar8 ? `
    <image href="${avatar8}" x="113" y="938" width="114" height="114" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatar8)"/>
  ` : `
    <circle cx="170" cy="995" r="57" fill="#17191E" />
    <text x="170" y="1005" text-anchor="middle" fill="${color8}" font-family="${EMOJI_FONT_STACK}" font-size="34" font-weight="900">${getInitial(user8.user_name)}</text>
  `;

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg"
     width="1800"
     height="1350"
     viewBox="0 0 1800 1350">

  <defs>

    <!-- ================= BACKGROUND ================= -->

    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#07080B"/>
      <stop offset="42%" stop-color="#15171C"/>
      <stop offset="72%" stop-color="#101217"/>
      <stop offset="100%" stop-color="#07080B"/>
    </linearGradient>

    <radialGradient id="redGlow">
      <stop offset="0%" stop-color="#D92D3F" stop-opacity=".28"/>
      <stop offset="45%" stop-color="#8B1727" stop-opacity=".10"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="goldGlow">
      <stop offset="0%" stop-color="#FFD76A" stop-opacity=".20"/>
      <stop offset="50%" stop-color="#D99A19" stop-opacity=".06"/>
      <stop offset="100%" stop-color="#FFD76A" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="blueGlow">
      <stop offset="0%" stop-color="#4D7CFF" stop-opacity=".09"/>
      <stop offset="100%" stop-color="#4D7CFF" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="centerLight">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity=".12"/>
      <stop offset="50%" stop-color="#FFFFFF" stop-opacity=".025"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>

    <!-- ================= MEDALS ================= -->

    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFF3B0"/>
      <stop offset="30%" stop-color="#FFD75A"/>
      <stop offset="70%" stop-color="#D99A19"/>
      <stop offset="100%" stop-color="#FFF0A0"/>
    </linearGradient>

    <linearGradient id="silver" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="40%" stop-color="#DDE1E8"/>
      <stop offset="75%" stop-color="#8F969F"/>
      <stop offset="100%" stop-color="#F5F7FA"/>
    </linearGradient>

    <linearGradient id="bronze" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFD0A0"/>
      <stop offset="40%" stop-color="#C88745"/>
      <stop offset="75%" stop-color="#7E4926"/>
      <stop offset="100%" stop-color="#E0A56C"/>
    </linearGradient>

    <!-- ================= CARDS ================= -->

    <linearGradient id="card" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#23262C"/>
      <stop offset="100%" stop-color="#111318"/>
    </linearGradient>

    <linearGradient id="topCard" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#292C32"/>
      <stop offset="100%" stop-color="#121419"/>
    </linearGradient>

    <!-- ================= USER COLORS ================= -->

    <linearGradient id="user4Card" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${color4}" stop-opacity=".18"/>
      <stop offset="55%" stop-color="#17191E"/>
      <stop offset="100%" stop-color="#101216"/>
    </linearGradient>

    <linearGradient id="user5Card" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${color5}" stop-opacity=".18"/>
      <stop offset="55%" stop-color="#17191E"/>
      <stop offset="100%" stop-color="#101216"/>
    </linearGradient>

    <linearGradient id="user6Card" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${color6}" stop-opacity=".18"/>
      <stop offset="55%" stop-color="#17191E"/>
      <stop offset="100%" stop-color="#101216"/>
    </linearGradient>

    <linearGradient id="user7Card" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${color7}" stop-opacity=".18"/>
      <stop offset="55%" stop-color="#17191E"/>
      <stop offset="100%" stop-color="#101216"/>
    </linearGradient>

    <linearGradient id="user8Card" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${color8}" stop-opacity=".18"/>
      <stop offset="55%" stop-color="#17191E"/>
      <stop offset="100%" stop-color="#101216"/>
    </linearGradient>

    <!-- ================= EFFECTS ================= -->

    <filter id="blur45">
      <feGaussianBlur stdDeviation="45"/>
    </filter>

    <filter id="blur20">
      <feGaussianBlur stdDeviation="20"/>
    </filter>

    <filter id="shadow">
      <feDropShadow dx="0" dy="18" stdDeviation="20"
                    flood-color="#000000" flood-opacity=".58"/>
    </filter>

    <filter id="smallShadow">
      <feDropShadow dx="0" dy="8" stdDeviation="10"
                    flood-color="#000000" flood-opacity=".48"/>
    </filter>

    <filter id="goldShadow">
      <feDropShadow dx="0" dy="8" stdDeviation="16"
                    flood-color="#E5AE35" flood-opacity=".27"/>
    </filter>

    <!-- ================= AVATARS ================= -->

    <clipPath id="avatar1">
      <circle cx="900" cy="405" r="122"/>
    </clipPath>

    <clipPath id="avatar2">
      <circle cx="500" cy="465" r="92"/>
    </clipPath>

    <clipPath id="avatar3">
      <circle cx="1300" cy="465" r="92"/>
    </clipPath>

    <clipPath id="avatar4">
      <circle cx="1630" cy="995" r="57"/>
    </clipPath>

    <clipPath id="avatar5">
      <circle cx="1265" cy="995" r="57"/>
    </clipPath>

    <clipPath id="avatar6">
      <circle cx="900" cy="995" r="57"/>
    </clipPath>

    <clipPath id="avatar7">
      <circle cx="535" cy="995" r="57"/>
    </clipPath>

    <clipPath id="avatar8">
      <circle cx="170" cy="995" r="57"/>
    </clipPath>

  </defs>


  <!-- ========================================================= -->
  <!-- BACKGROUND -->
  <!-- ========================================================= -->

  <rect width="1800" height="1350" fill="url(#bg)"/>

  <ellipse cx="900" cy="470"
           rx="760" ry="520"
           fill="url(#redGlow)"/>

  <ellipse cx="900" cy="390"
           rx="440" ry="330"
           fill="url(#goldGlow)"/>

  <ellipse cx="900" cy="450"
           rx="680" ry="500"
           fill="url(#centerLight)"/>

  <ellipse cx="130" cy="620"
           rx="330" ry="450"
           fill="url(#blueGlow)"/>

  <ellipse cx="1670" cy="620"
           rx="330" ry="450"
           fill="url(#redGlow)"/>


  <!-- Elegant background geometry -->

  <g fill="none"
     stroke="#FFFFFF"
     stroke-width="2"
     opacity=".045">

    <circle cx="900" cy="445" r="300"/>
    <circle cx="900" cy="445" r="395"/>
    <circle cx="900" cy="445" r="500"/>
    <circle cx="900" cy="445" r="620"/>

    <path d="M-150 340 L680 0"/>
    <path d="M80 650 L1250 -20"/>
    <path d="M520 900 L1800 180"/>
    <path d="M980 1350 L1800 650"/>
  </g>


  <!-- ONLY 02 and 03 remain as background numbers -->

  <text x="90" y="455"
        font-family="Cairo, sans-serif"
        font-size="350"
        font-weight="900"
        fill="#FFFFFF"
        opacity=".018">
    02
  </text>

  <text x="1370" y="455"
        font-family="Cairo, sans-serif"
        font-size="350"
        font-weight="900"
        fill="#FFFFFF"
        opacity=".018">
    03
  </text>


  <!-- Particles -->

  <g fill="#FFFFFF">
    <circle cx="220" cy="245" r="2" opacity=".28"/>
    <circle cx="280" cy="390" r="3" opacity=".16"/>
    <circle cx="355" cy="270" r="2" opacity=".24"/>
    <circle cx="440" cy="210" r="2" opacity=".18"/>

    <circle cx="1370" cy="220" r="2" opacity=".22"/>
    <circle cx="1470" cy="300" r="3" opacity=".18"/>
    <circle cx="1570" cy="410" r="2" opacity=".28"/>
    <circle cx="1640" cy="270" r="2" opacity=".16"/>
  </g>

  <g fill="#FFD76A">
    <circle cx="620" cy="255" r="2.5" opacity=".45"/>
    <circle cx="1180" cy="245" r="2.5" opacity=".35"/>
    <circle cx="710" cy="320" r="2" opacity=".4"/>
    <circle cx="1080" cy="315" r="2" opacity=".35"/>
  </g>


  <!-- ========================================================= -->
  <!-- HEADER: لوحة الشرف (اليمين) + اسم المجموعة (اليسار) -->
  <!-- ========================================================= -->

  <!-- اليمين: عنوان لوحة الشرف -->
  <g id="headerTitle">
    <text x="1720" y="80"
          text-anchor="end"
          fill="#FFFFFF"
          font-family="${EMOJI_FONT_STACK}"
          font-size="44"
          font-weight="900">
      لوحة الشرف
    </text>
    <line x1="1480" y1="98"
          x2="1720" y2="98"
          stroke="#FFFFFF"
          stroke-opacity=".15"
          stroke-width="2"/>
  </g>

  <!-- اليسار: اسم المجموعة -->
  <g id="headerGroup">
    <text x="80" y="80"
          text-anchor="start"
          fill="#FFFFFF"
          font-family="${EMOJI_FONT_STACK}"
          font-size="${groupFontSize}"
          font-weight="850">
      ${groupName}
    </text>
    <line x1="80" y1="98"
          x2="320" y2="98"
          stroke="#FFFFFF"
          stroke-opacity=".15"
          stroke-width="2"/>
  </g>


  <!-- Crown -->

  <g transform="translate(900 143) scale(.48)"
     filter="url(#goldShadow)">

    <path d="M-95 20
             L-120 -65
             L-55 -25
             L0 -100
             L55 -25
             L120 -65
             L95 20 Z"
          fill="url(#gold)"
          stroke="#FFF2AA"
          stroke-width="5"/>

    <rect x="-100" y="20"
          width="200"
          height="32"
          rx="12"
          fill="url(#gold)"/>

    <circle cx="-120" cy="-65" r="12" fill="#FFE88A"/>
    <circle cx="0" cy="-100" r="14" fill="#FFE88A"/>
    <circle cx="120" cy="-65" r="12" fill="#FFE88A"/>
  </g>

  <text x="900" y="205"
        text-anchor="middle"
        fill="#AEB4BE"
        font-family="Cairo, sans-serif"
        font-size="23">
    أبطال التفاعل الشهري
  </text>


  <!-- ========================================================= -->
  <!-- TOP 3 AVATARS -->
  <!-- ========================================================= -->

  <!-- #2 -->

  <circle cx="500" cy="465"
          r="105"
          fill="#090A0D"
          stroke="url(#silver)"
          stroke-width="5"
          filter="url(#smallShadow)"/>

  ${avatarTag2}

  <circle cx="500" cy="465"
          r="92"
          fill="none"
          stroke="#D4D8DF"
          stroke-width="3"/>


  <!-- #3 -->

  <circle cx="1300" cy="465"
          r="105"
          fill="#090A0D"
          stroke="url(#bronze)"
          stroke-width="5"
          filter="url(#smallShadow)"/>

  ${avatarTag3}

  <circle cx="1300" cy="465"
          r="92"
          fill="none"
          stroke="#C88A55"
          stroke-width="3"/>


  <!-- #1 -->

  <circle cx="900" cy="405"
          r="137"
          fill="#090A0D"
          stroke="url(#gold)"
          stroke-width="8"
          filter="url(#goldShadow)"/>

  ${avatarTag1}

  <circle cx="900" cy="405"
          r="122"
          fill="none"
          stroke="#FFE38A"
          stroke-width="4"/>


  <!-- ========================================================= -->
  <!-- TOP 3 NAME PANELS -->
  <!-- ========================================================= -->

  <!-- #2 -->

  <rect x="330" y="565"
        width="340" height="78"
        rx="21"
        fill="url(#topCard)"
        stroke="#FFFFFF"
        stroke-opacity=".08"
        stroke-width="2"
        filter="url(#smallShadow)"/>

  <text x="500" y="598"
        text-anchor="middle"
        direction="rtl"
        fill="#FFFFFF"
        font-family="${EMOJI_FONT_STACK}"
        font-size="27"
        font-weight="700">
    ${name2}
  </text>

  <text x="500" y="627"
        text-anchor="middle"
        fill="#AEB4BE"
        font-family="Cairo, sans-serif"
        font-size="19">
    ${count2} رسالة
  </text>


  <!-- #3 -->

  <rect x="1130" y="565"
        width="340" height="78"
        rx="21"
        fill="url(#topCard)"
        stroke="#FFFFFF"
        stroke-opacity=".08"
        stroke-width="2"
        filter="url(#smallShadow)"/>

  <text x="1300" y="598"
        text-anchor="middle"
        direction="rtl"
        fill="#FFFFFF"
        font-family="${EMOJI_FONT_STACK}"
        font-size="27"
        font-weight="700">
    ${name3}
  </text>

  <text x="1300" y="627"
        text-anchor="middle"
        fill="#AEB4BE"
        font-family="Cairo, sans-serif"
        font-size="19">
    ${count3} رسالة
  </text>


  <!-- #1 -->

  <rect x="675" y="535"
        width="450" height="96"
        rx="25"
        fill="url(#topCard)"
        stroke="#FFD76A"
        stroke-opacity=".23"
        stroke-width="2"
        filter="url(#shadow)"/>

  <text x="900" y="573"
        text-anchor="middle"
        direction="rtl"
        fill="#FFFFFF"
        font-family="${EMOJI_FONT_STACK}"
        font-size="31"
        font-weight="800">
    ${name1}
  </text>

  <text x="900" y="606"
        text-anchor="middle"
        fill="#FFD76A"
        font-family="Cairo, sans-serif"
        font-size="21"
        font-weight="600">
    ${count1} رسالة
  </text>


  <!-- ========================================================= -->
  <!-- PODIUM / RANK BARS -->
  <!-- ========================================================= -->

  <!-- #2 BAR -->
  <rect x="245" y="690"
        width="435"
        height="110"
        rx="25"
        fill="url(#card)"
        stroke="#FFFFFF"
        stroke-opacity=".09"
        stroke-width="2"
        filter="url(#smallShadow)"/>

  <text x="295" y="765"
        fill="url(#silver)"
        font-family="Cairo, sans-serif"
        font-size="68"
        font-weight="900">
    2
  </text>

  <text x="635" y="735"
        text-anchor="end"
        fill="#FFFFFF"
        font-family="Cairo, sans-serif"
        font-size="24"
        font-weight="750">
    المركز الثاني
  </text>

  <text x="635" y="767"
        text-anchor="end"
        fill="#858B95"
        font-family="Cairo, sans-serif"
        font-size="16">
    الوصيف
  </text>


  <!-- #1 BAR -->
  <rect x="682" y="665"
        width="436"
        height="135"
        rx="28"
        fill="#1B1C20"
        stroke="#FFD76A"
        stroke-opacity=".30"
        stroke-width="2"
        filter="url(#shadow)"/>

  <text x="725" y="757"
        fill="#FFD76A"
        font-family="Cairo, sans-serif"
        font-size="76"
        font-weight="900">
    1
  </text>

  <text x="1075" y="716"
        text-anchor="end"
        fill="#FFFFFF"
        font-family="Cairo, sans-serif"
        font-size="27"
        font-weight="800">
    البطل الأول
  </text>

  <text x="1075" y="750"
        text-anchor="end"
        fill="#A58A4A"
        font-family="Cairo, sans-serif"
        font-size="16">
    بطل التفاعل
  </text>


  <!-- #3 BAR -->
  <rect x="1120" y="690"
        width="435"
        height="110"
        rx="25"
        fill="url(#card)"
        stroke="#FFFFFF"
        stroke-opacity=".09"
        stroke-width="2"
        filter="url(#smallShadow)"/>

  <text x="1170" y="765"
        fill="url(#bronze)"
        font-family="Cairo, sans-serif"
        font-size="68"
        font-weight="900">
    3
  </text>

  <text x="1510" y="735"
        text-anchor="end"
        fill="#FFFFFF"
        font-family="Cairo, sans-serif"
        font-size="24"
        font-weight="750">
    المركز الثالث
  </text>

  <text x="1510" y="767"
        text-anchor="end"
        fill="#858B95"
        font-family="Cairo, sans-serif"
        font-size="16">
    المركز البرونزي
  </text>


  <!-- ========================================================= -->
  <!-- LOWER SECTION -->
  <!-- ========================================================= -->

  <text x="900" y="860"
        text-anchor="middle"
        fill="#D8DCE3"
        font-family="Cairo, sans-serif"
        font-size="26"
        font-weight="700">
    بقية أبطال التفاعل
  </text>

  <line x1="690" y1="882"
        x2="1110" y2="882"
        stroke="#FFFFFF"
        stroke-opacity=".08"
        stroke-width="2"/>


  <!-- ========================================================= -->
  <!-- #8 -->
  <!-- ========================================================= -->

  <rect x="30" y="920"
        width="330" height="235"
        rx="26"
        fill="url(#user8Card)"
        stroke="${color8}"
        stroke-opacity=".22"
        stroke-width="2"
        filter="url(#smallShadow)"/>

  <text x="58" y="1055"
        fill="${color8}"
        font-family="Cairo, sans-serif"
        font-size="72"
        font-weight="900">
    8
  </text>

  <circle cx="170" cy="995"
          r="65"
          fill="#08090C"
          stroke="${color8}"
          stroke-opacity=".42"
          stroke-width="3"/>

  ${avatarTag8}

  <text x="195" y="1090"
        text-anchor="middle"
        direction="rtl"
        fill="#FFFFFF"
        font-family="${EMOJI_FONT_STACK}"
        font-size="23"
        font-weight="700">
    ${name8}
  </text>

  <text x="195" y="1122"
        text-anchor="middle"
        fill="${color8}"
        font-family="Cairo, sans-serif"
        font-size="18"
        font-weight="600">
    ${count8} رسالة
  </text>


  <!-- ========================================================= -->
  <!-- #7 -->
  <!-- ========================================================= -->

  <rect x="380" y="920"
        width="330" height="235"
        rx="26"
        fill="url(#user7Card)"
        stroke="${color7}"
        stroke-opacity=".22"
        stroke-width="2"
        filter="url(#smallShadow)"/>

  <text x="408" y="1055"
        fill="${color7}"
        font-family="Cairo, sans-serif"
        font-size="72"
        font-weight="900">
    7
  </text>

  <circle cx="535" cy="995"
          r="65"
          fill="#08090C"
          stroke="${color7}"
          stroke-opacity=".42"
          stroke-width="3"/>

  ${avatarTag7}

  <text x="560" y="1090"
        text-anchor="middle"
        direction="rtl"
        fill="#FFFFFF"
        font-family="${EMOJI_FONT_STACK}"
        font-size="23"
        font-weight="700">
    ${name7}
  </text>

  <text x="560" y="1122"
        text-anchor="middle"
        fill="${color7}"
        font-family="Cairo, sans-serif"
        font-size="18"
        font-weight="600">
    ${count7} رسالة
  </text>


  <!-- ========================================================= -->
  <!-- #6 -->
  <!-- ========================================================= -->

  <rect x="730" y="920"
        width="330" height="235"
        rx="26"
        fill="url(#user6Card)"
        stroke="${color6}"
        stroke-opacity=".22"
        stroke-width="2"
        filter="url(#smallShadow)"/>

  <text x="758" y="1055"
        fill="${color6}"
        font-family="Cairo, sans-serif"
        font-size="72"
        font-weight="900">
    6
  </text>

  <circle cx="900" cy="995"
          r="65"
          fill="#08090C"
          stroke="${color6}"
          stroke-opacity=".42"
          stroke-width="3"/>

  ${avatarTag6}

  <text x="925" y="1090"
        text-anchor="middle"
        direction="rtl"
        fill="#FFFFFF"
        font-family="${EMOJI_FONT_STACK}"
        font-size="23"
        font-weight="700">
    ${name6}
  </text>

  <text x="925" y="1122"
        text-anchor="middle"
        fill="${color6}"
        font-family="Cairo, sans-serif"
        font-size="18"
        font-weight="600">
    ${count6} رسالة
  </text>


  <!-- ========================================================= -->
  <!-- #5 -->
  <!-- ========================================================= -->

  <rect x="1080" y="920"
        width="330" height="235"
        rx="26"
        fill="url(#user5Card)"
        stroke="${color5}"
        stroke-opacity=".22"
        stroke-width="2"
        filter="url(#smallShadow)"/>

  <text x="1108" y="1055"
        fill="${color5}"
        font-family="Cairo, sans-serif"
        font-size="72"
        font-weight="900">
    5
  </text>

  <circle cx="1265" cy="995"
          r="65"
          fill="#08090C"
          stroke="${color5}"
          stroke-opacity=".42"
          stroke-width="3"/>

  ${avatarTag5}

  <text x="1290" y="1090"
        text-anchor="middle"
        direction="rtl"
        fill="#FFFFFF"
        font-family="${EMOJI_FONT_STACK}"
        font-size="23"
        font-weight="700">
    ${name5}
  </text>

  <text x="1290" y="1122"
        text-anchor="middle"
        fill="${color5}"
        font-family="Cairo, sans-serif"
        font-size="18"
        font-weight="600">
    ${count5} رسالة
  </text>


  <!-- ========================================================= -->
  <!-- #4 -->
  <!-- ========================================================= -->

  <rect x="1430" y="920"
        width="330" height="235"
        rx="26"
        fill="url(#user4Card)"
        stroke="${color4}"
        stroke-opacity=".22"
        stroke-width="2"
        filter="url(#smallShadow)"/>

  <text x="1458" y="1055"
        fill="${color4}"
        font-family="Cairo, sans-serif"
        font-size="72"
        font-weight="900">
    4
  </text>

  <circle cx="1630" cy="995"
          r="65"
          fill="#08090C"
          stroke="${color4}"
          stroke-opacity=".42"
          stroke-width="3"/>

  ${avatarTag4}

  <text x="1655" y="1090"
        text-anchor="middle"
        direction="rtl"
        fill="#FFFFFF"
        font-family="${EMOJI_FONT_STACK}"
        font-size="23"
        font-weight="700">
    ${name4}
  </text>

  <text x="1655" y="1122"
        text-anchor="middle"
        fill="${color4}"
        font-family="Cairo, sans-serif"
        font-size="18"
        font-weight="600">
    ${count4} رسالة
  </text>


  <!-- ========================================================= -->
  <!-- FOOTER -->
  <!-- ========================================================= -->

  <line x1="650" y1="1200"
        x2="1150" y2="1200"
        stroke="#FFFFFF"
        stroke-opacity=".06"
        stroke-width="2"/>

  <text x="900" y="1250"
        text-anchor="middle"
        fill="#FFFFFF"
        fill-opacity=".45"
        font-family="Cairo, sans-serif"
        font-size="24"
        font-weight="700"
        letter-spacing="2">
    Activity Tracker Bot
  </text>

</svg>
  `;

  const loadedFonts = getLoadedFontFiles();
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 3600 }, // Full 3600x2700 Crisp 2x Ultra-HD Output
    font: {
      fontFiles: loadedFonts.length > 0 ? loadedFonts : undefined,
      defaultFontFamily: hasCairoFont ? 'Cairo' : undefined,
      loadSystemFonts: true
    }
  });

  return resvg.render().asPng();
}

// ==============================================================================
// ==================== خادم الويب وخدمة الـ Microservice (Express Server) ========
// ==============================================================================
const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

function registerRoutes() {

  // تمكين CORS لطلبات البوت الخارجية
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // دعم حمولات JSON وصور base64 حتى 20 ميجابايت
  app.use(express.json({ limit: '20mb' }));

  // فحص سلامة السيرفر (Health Check)
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'Telegram Bot Render Microservice',
      timestamp: new Date().toISOString()
    });
  });

  // مسار قائمة الثيمات المتاحة ديناميكياً من مجلد themes/
  app.get('/api/themes', (req, res) => {
    res.json({
      status: 'ok',
      themes: getThemesMetadata(),
    });
  });

  const catalogRenderCache = new Map<string, Buffer>();
  const setBoundedCatalogCache = (key: string, buf: Buffer) => {
    if (catalogRenderCache.size >= 12) {
      const oldestKey = catalogRenderCache.keys().next().value;
      if (oldestKey) catalogRenderCache.delete(oldestKey);
    }
    catalogRenderCache.set(key, buf);
  };

  // مسار توليد صورة كتالوج الثيمات (مصغرات جميع الثيمات جنباً إلى جنب مع أرقامها وأسمائها)
  app.post('/api/render/themes-catalog', async (req, res) => {
    try {
      const body = req.body || {};
      const isCacheableShared =
        !body.avatarBase64 &&
        !body.activeThemeId &&
        (!Array.isArray(body.dailyActivity) || body.dailyActivity.length === 0);
      const cacheKey = isCacheableShared
        ? `post:${body.category || 'all'}:${body.primaryColor || '#38bdf8'}:${body.secondaryColor || '#f59e0b'}:${body.userName || ''}:${body.groupName || ''}`
        : '';

      if (cacheKey && catalogRenderCache.has(cacheKey)) {
        const cached = catalogRenderCache.get(cacheKey)!;
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Content-Length', cached.length);
        res.setHeader('Cache-Control', 'public, max-age=300');
        return res.end(cached);
      }

      const loadedFonts = getLoadedFontFiles();
      const pngBuffer = await renderThemesCatalogPng(body, {
        fontFiles: loadedFonts.length > 0 ? loadedFonts : undefined,
        defaultFontFamily: hasCairoFont ? 'Cairo' : undefined,
      });
      if (cacheKey) {
        setBoundedCatalogCache(cacheKey, pngBuffer);
      }
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Length', pngBuffer.length);
      res.setHeader('Cache-Control', isCacheableShared ? 'public, max-age=300' : 'no-store');
      res.end(pngBuffer);
    } catch (error) {
      console.error('Error rendering themes catalog:', error);
      res.status(500).json({ error: 'Failed to render themes catalog image', details: String(error) });
    }
  });

  // مسار 1: توليد بطاقة المستخدم الفاخرة حسب الثيم المختار (themes/)
  app.post('/api/render/user-card', (req, res) => {
    try {
      const pngBuffer = renderUserCardPng(req.body || {});
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Length', pngBuffer.length);
      res.setHeader('Cache-Control', 'public, max-age=60');
      res.end(pngBuffer);
    } catch (error) {
      console.error('Error rendering user card:', error);
      res.status(500).json({ error: 'Failed to render user card image', details: String(error) });
    }
  });

  // مسار 2: توليد لوحة الشرف ومنصة التتويج الأوليمبية للثلاثة الأوائل (Podium Card)
  app.post('/api/render/podium-card', (req, res) => {
    try {
      const pngBuffer = renderPodiumCardPng(req.body);
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Length', pngBuffer.length);
      res.setHeader('Cache-Control', 'public, max-age=60');
      res.end(pngBuffer);
    } catch (error) {
      console.error('Error rendering podium card:', error);
      res.status(500).json({ error: 'Failed to render podium card image', details: String(error) });
    }
  });

  // مسار 2.5: توليد رسم الرادار السداسي عالي الدقة (مجاني بالكامل دون خدمة خارجية)
  app.post('/api/render/radar', (req, res) => {
    try {
      const pngBuffer = renderRadarCardPng(req.body || {});
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Length', pngBuffer.length);
      res.setHeader('Cache-Control', 'no-store');
      res.end(pngBuffer);
    } catch (error) {
      console.error('Error rendering radar chart:', error);
      res.status(500).json({ error: 'Failed to render radar chart image', details: String(error) });
    }
  });

  // مسار 2.6: توليد صورة صالة معرض البطولات السينمائية (Cinematic Trophy Shelf)
  app.post('/api/render/trophies-card', (req, res) => {
    try {
      const loadedFonts = getLoadedFontFiles();
      const pngBuffer = renderTrophyCabinetPng(req.body || {}, {
        fontFiles: loadedFonts.length > 0 ? loadedFonts : undefined,
        defaultFontFamily: hasCairoFont ? 'Cairo' : undefined,
      });
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Length', pngBuffer.length);
      res.setHeader('Cache-Control', 'no-store');
      res.end(pngBuffer);
    } catch (error) {
      console.error('Error rendering trophies card:', error);
      res.status(500).json({ error: 'Failed to render trophies card image', details: String(error) });
    }
  });

  // كاش الذاكرة للبوسترات الـ 14 الثابتة لتسريع التحميل المسبق فور تشغيل البوت
  const singleTrophyPosterCache = new Map<string, Buffer>();

  // مسار 2.7: توليد بوستر اللقب الفردي 1:1 (1080×1080) لإعلان الفوز بالجروب والخاص
  app.post('/api/render/trophy-poster', (req, res) => {
    try {
      const body = req.body || {};
      const tType = String(body.type || 'monthly_champion').trim();
      const locked = Boolean(body.locked);
      const hasMeta = Boolean(body.userName || body.groupName || body.periodKey || body.extra);
      const cacheKey = `${tType}:${locked ? '1' : '0'}`;

      if (!hasMeta) {
        const cached = singleTrophyPosterCache.get(cacheKey);
        if (cached) {
          res.setHeader('Content-Type', 'image/png');
          res.setHeader('Content-Length', cached.length);
          res.setHeader('Cache-Control', 'public, max-age=86400');
          return res.end(cached);
        }
      }

      const loadedFonts = getLoadedFontFiles();
      const pngBuffer = renderSingleTrophyPng(
        tType,
        {
          fontFiles: loadedFonts.length > 0 ? loadedFonts : undefined,
          defaultFontFamily: hasCairoFont ? 'Cairo' : undefined,
        },
        locked,
        {
          userName: body.userName ? String(body.userName) : undefined,
          groupName: body.groupName ? String(body.groupName) : undefined,
          periodKey: body.periodKey ? String(body.periodKey) : undefined,
          extra: body.extra ? String(body.extra) : undefined,
          count: typeof body.count === 'number' ? body.count : undefined,
        }
      );

      if (!hasMeta && singleTrophyPosterCache.size < 40) {
        singleTrophyPosterCache.set(cacheKey, pngBuffer);
      }

      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Length', pngBuffer.length);
      res.setHeader('Cache-Control', hasMeta ? 'no-store' : 'public, max-age=86400');
      res.end(pngBuffer);
    } catch (error) {
      console.error('Error rendering trophy poster:', error);
      res.status(500).json({ error: 'Failed to render trophy poster image', details: String(error) });
    }
  });

  // ==================== مسارات المعاينة المباشرة بالمتصفح (GET) ====================
  const safeHexQuery = (val: unknown, fallback: string): string => {
    const s = String(val || '').trim();
    return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fallback;
  };

  const sampleDailyActivity = [
    12, 24, 18, 35, 28, 40, 22, 16, 48, 55,
    30, 44, 62, 51, 38, 70, 58, 42, 65, 80,
    47, 53, 39, 68, 74, 46, 59, 82, 64, 71,
  ];

  const renderPreviewCatalogByCategory = async (
    req: express.Request,
    res: express.Response,
    forcedCategory?: 'classic' | 'enhanced' | 'all'
  ) => {
    try {
      const rawCat = String(forcedCategory || req.query.category || 'classic').trim().toLowerCase();
      const category: 'classic' | 'enhanced' | 'all' =
        rawCat === 'enhanced' ? 'enhanced' : rawCat === 'all' ? 'all' : 'classic';
      const primaryColor = safeHexQuery(req.query.primary, '#38bdf8');
      const secondaryColor = safeHexQuery(req.query.secondary, '#f59e0b');
      const previewCacheKey = `get:${category}:${primaryColor}:${secondaryColor}`;
      const cachedPreview = catalogRenderCache.get(previewCacheKey);
      if (cachedPreview) {
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Content-Length', cachedPreview.length);
        res.setHeader('Cache-Control', 'public, max-age=300');
        return res.end(cachedPreview);
      }
      const loadedFonts = getLoadedFontFiles();
      const pngBuffer = await renderThemesCatalogPng(
        {
          category,
          activeThemeId: category === 'enhanced' ? 'ocean_wave_player' : 'cyber_hud',
          userName: 'أحمد القائد',
          username: 'ahmed_dev',
          groupName: 'مجتمع المطورين',
          badgeTitle: 'عضو مميز',
          userCount: 420,
          totalGroupCount: 2200,
          userRank: 3,
          totalMembers: 48,
          globalCount: 1850,
          level: 6,
          currentXp: 48,
          stepXp: 75,
          streakDays: 14,
          bestStreak: 27,
          dailyActivity: sampleDailyActivity,
          primaryColor,
          secondaryColor,
        },
        {
          fontFiles: loadedFonts.length > 0 ? loadedFonts : undefined,
          defaultFontFamily: hasCairoFont ? 'Cairo' : undefined,
        }
      );
      setBoundedCatalogCache(previewCacheKey, pngBuffer);
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Length', pngBuffer.length);
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.end(pngBuffer);
    } catch (error) {
      console.error('Error rendering preview catalog:', error);
      res.status(500).send('Failed to render catalog');
    }
  };

  // صورة الكتالوج الكلاسيكي المجمّع (3×3) أو حسب ?category=classic|enhanced|all
  app.get('/api/preview/catalog.png', async (req, res) => {
    await renderPreviewCatalogByCategory(req, res);
  });

  // صورة كتالوج الثيمات المحسّنة (4×2 بخلفيات فوتوغرافية حقيقية)
  app.get('/api/preview/catalog-enhanced.png', async (req, res) => {
    await renderPreviewCatalogByCategory(req, res, 'enhanced');
  });

  // صورة أي ثيم منفرد بدقته الكاملة مباشرة كرابط GET
  app.get('/api/preview/theme/:themeId.png', (req, res) => {
    try {
      const rawId = String(req.params.themeId || '').trim();
      const themesList = getThemesMetadata();
      const matched = themesList.find((t) => t.id === rawId || String(t.number) === rawId);
      if (!matched) {
        return res.status(404).send('Theme not found');
      }
      const primaryColor = safeHexQuery(req.query.primary, '#38bdf8');
      const secondaryColor = safeHexQuery(req.query.secondary, '#f59e0b');
      const pngBuffer = renderUserCardPng({
        themeId: matched.id,
        userName: 'أحمد القائد',
        username: 'ahmed_dev',
        groupName: 'مجتمع المطورين',
        badgeTitle: 'عضو مميز',
        userCount: 420,
        totalGroupCount: 2200,
        userRank: 3,
        totalMembers: 48,
        globalCount: 1850,
        level: 6,
        currentXp: 48,
        stepXp: 75,
        streakDays: 14,
        bestStreak: 27,
        dailyActivity: sampleDailyActivity,
        primaryColor,
        secondaryColor,
      });
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Length', pngBuffer.length);
      res.setHeader('Cache-Control', 'public, max-age=120');
      res.end(pngBuffer);
    } catch (error) {
      console.error('Error rendering preview theme:', error);
      res.status(500).send('Failed to render theme');
    }
  });

  // صورة الرادار الجديد مباشرة كرابط GET
  app.get('/api/preview/radar.png', (req, res) => {
    try {
      const primaryColor = safeHexQuery(req.query.primary, '#38bdf8');
      const secondaryColor = safeHexQuery(req.query.secondary, '#f59e0b');
      const pngBuffer = renderRadarCardPng({
        groupName: 'مجتمع المطورين العرب',
        hourlyData: [34, 18, 6, 2, 1, 4, 15, 42, 68, 95, 88, 72, 54, 48, 60, 78, 92, 115, 142, 188, 215, 176, 134, 82],
        primaryColor,
        secondaryColor,
        dateLabel: 'توزيع نشاط 24 ساعة',
      });
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Length', pngBuffer.length);
      res.setHeader('Cache-Control', 'public, max-age=120');
      res.end(pngBuffer);
    } catch (error) {
      console.error('Error rendering preview radar:', error);
      res.status(500).send('Failed to render radar');
    }
  });

  // صورة معاينة صالة معرض البطولات السينمائية (يدعم ?page=1|2|3)
  app.get('/api/preview/trophies.png', (req, res) => {
    try {
      const primaryColor = safeHexQuery(req.query.primary, '#f5b727');
      const secondaryColor = safeHexQuery(req.query.secondary, '#38bdf8');
      const page = Math.max(1, Math.min(3, Number(req.query.page || 1) || 1));
      const sampleTrophies: TrophyCabinetEntry[] = [
        { type: 'monthly_champion', count: 3, dates: ['2026-12', '2026-11', '2026-10'] },
        { type: 'monthly_hattrick', count: 1, dates: ['2026-12'] },
        { type: 'group_record', count: 1, dates: ['2026-11'] },
        { type: 'weekly_champion', count: 5, dates: ['2026-W52'] },
        { type: 'weekly_iron', count: 2, dates: ['2026-W51'] },
        { type: 'weekly_comeback', count: 1, dates: ['2026-W48'] },
        { type: 'daily_star', count: 12, dates: ['2026-12-27'] },
        { type: 'night_owl', count: 4, dates: ['2026-12-26'] },
        { type: 'streak_7', count: 1, dates: ['2026-10-08'] },
        { type: 'streak_30', count: 1, dates: ['2026-11-15'] },
        { type: 'streak_100', count: 0, dates: [], progress: 44 },
        { type: 'msgs_1000', count: 1, dates: ['2026-09-20'] },
        { type: 'msgs_5000', count: 0, dates: [], progress: 73 },
        { type: 'msgs_10000', count: 0, dates: [], progress: 38 },
      ];
      const loadedFonts = getLoadedFontFiles();
      const pngBuffer = renderTrophyCabinetPng(
        {
          userName: 'أحمد القائد',
          username: 'ahmed_dev',
          groupName: 'مجتمع المطورين',
          primaryColor,
          secondaryColor,
          page,
          perPage: 4,
          trophies: sampleTrophies,
        },
        {
          fontFiles: loadedFonts.length > 0 ? loadedFonts : undefined,
          defaultFontFamily: hasCairoFont ? 'Cairo' : undefined,
        }
      );
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Length', pngBuffer.length);
      res.setHeader('Cache-Control', 'public, max-age=180');
      res.end(pngBuffer);
    } catch (error) {
      console.error('Error rendering preview trophies:', error);
      res.status(500).send('Failed to render trophies preview');
    }
  });

  // صورة بوستر أي كأس أو ميدالية منفردة 1:1 (1080×1080)
  app.get('/api/preview/trophy/:type.png', (req, res) => {
    try {
      const tType = String(req.params.type || 'monthly_champion').trim();
      const locked = String(req.query.locked || '') === '1';
      const hasMeta = Boolean(req.query.winner);
      const cacheKey = `${tType}:${locked ? '1' : '0'}`;

      if (!hasMeta) {
        const cached = singleTrophyPosterCache.get(cacheKey);
        if (cached) {
          res.setHeader('Content-Type', 'image/png');
          res.setHeader('Content-Length', cached.length);
          res.setHeader('Cache-Control', 'public, max-age=86400');
          return res.end(cached);
        }
      }

      const loadedFonts = getLoadedFontFiles();
      const pngBuffer = renderSingleTrophyPng(
        tType,
        {
          fontFiles: loadedFonts.length > 0 ? loadedFonts : undefined,
          defaultFontFamily: hasCairoFont ? 'Cairo' : undefined,
        },
        locked,
        hasMeta
          ? {
              userName: String(req.query.winner),
              groupName: req.query.group ? String(req.query.group) : 'مجتمع المطورين',
              periodKey: req.query.period ? String(req.query.period) : '2026-12',
              extra: req.query.extra ? String(req.query.extra) : undefined,
            }
          : undefined
      );

      if (!hasMeta && singleTrophyPosterCache.size < 40) {
        singleTrophyPosterCache.set(cacheKey, pngBuffer);
      }

      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Length', pngBuffer.length);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.end(pngBuffer);
    } catch (error) {
      console.error('Error rendering single trophy:', error);
      res.status(500).send('Failed to render single trophy');
    }
  });

  // صفحة معرض صور البطولات الواقعية 3D (صالة المعرض السينمائية + 14 بوستر 1:1)
  app.get('/trophies-gallery', (req, res) => {
    const lockedMode = String(req.query.locked || '') === '1';
    const shelfPage = Math.max(1, Math.min(3, Number(req.query.page || 1) || 1));
    const primary = safeHexQuery(req.query.primary, '#f5b727');
    const secondary = safeHexQuery(req.query.secondary, '#38bdf8');
    const cardsHtml = TROPHY_DEFINITIONS.map(
      (def) => `
      <article class="card">
        <div class="card-head">
          <h2>${escapeXml(def.name)}</h2>
          <span class="badge" style="color:${def.accentLight};border-color:${def.accent}66;background:${def.accent}22">${escapeXml(def.tierLabel)}</span>
        </div>
        <a class="img-wrap" href="/api/preview/trophy/${encodeURIComponent(def.type)}.png${lockedMode ? '?locked=1' : ''}" target="_blank" rel="noopener">
          <img loading="lazy" src="/api/preview/trophy/${encodeURIComponent(def.type)}.png${lockedMode ? '?locked=1' : ''}" alt="${escapeXml(def.name)}" />
        </a>
        <div class="card-foot">
          <p>${escapeXml(def.howToEarn)}</p>
        </div>
      </article>`
    ).join('');

    const htmlPage = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>معرض الكؤوس والبطولات الواقعي — Activity Tracker</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;700;900&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Cairo', system-ui, sans-serif;
      background: #04060c;
      color: #f8fafc;
      min-height: 100vh;
      padding: 28px 18px 60px;
    }
    .wrap { max-width: 1380px; margin: 0 auto; }
    header {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px;
      background: rgba(11, 15, 26, 0.92);
      border: 1px solid rgba(255,255,255,0.12);
      border-radius: 20px; padding: 20px 24px; margin-bottom: 22px;
    }
    header h1 { font-size: 24px; font-weight: 900; display: flex; align-items: center; gap: 10px; }
    header p { font-size: 14px; color: #94a3b8; margin-top: 3px; }
    .actions { display: flex; flex-wrap: wrap; gap: 10px; }
    .btn {
      text-decoration: none; color: #f8fafc; font-size: 13px; font-weight: 800;
      display: inline-flex; align-items: center; gap: 7px;
      background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14);
      border-radius: 12px; padding: 9px 15px;
    }
    .btn.active { background: ${primary}; color: #090d16; border-color: ${primary}; }
    .hero-head {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
      margin-bottom: 14px;
    }
    .hero-box {
      background: rgba(9, 13, 22, 0.9);
      border: 1px solid rgba(245,183,39,0.28);
      border-radius: 22px; padding: 14px; margin-bottom: 30px;
    }
    .hero-box img { width: 100%; height: auto; border-radius: 14px; display: block; }
    .section-title { font-size: 20px; font-weight: 900; display: flex; align-items: center; gap: 9px; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
      gap: 18px;
      margin-top: 14px;
    }
    .card {
      background: rgba(11, 15, 26, 0.9);
      border: 1px solid rgba(255,255,255,0.09);
      border-radius: 18px; overflow: hidden; display: flex; flex-direction: column;
    }
    .card-head {
      padding: 12px 14px; display: flex; align-items: center; justify-content: space-between; gap: 8px;
      border-bottom: 1px solid rgba(255,255,255,0.07);
    }
    .card-head h2 { font-size: 15px; font-weight: 900; }
    .badge { font-size: 11px; font-weight: 800; border: 1px solid; border-radius: 7px; padding: 2px 8px; }
    .img-wrap { display: block; padding: 10px; background: #020307; }
    .img-wrap img { width: 100%; aspect-ratio: 1 / 1; object-fit: cover; border-radius: 10px; display: block; }
    .card-foot { padding: 10px 14px; border-top: 1px solid rgba(255,255,255,0.06); margin-top: auto; }
    .card-foot p { font-size: 12px; color: #94a3b8; line-height: 1.5; }
    footer { text-align: center; margin-top: 40px; color: rgba(255,255,255,0.45); font-size: 13px; font-weight: 700; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <h1>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${primary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
          صالة معرض البطولات السينمائية (${TROPHY_DEFINITIONS.length} تصميماً ثلاثي الأبعاد)
        </h1>
        <p>صور واقعية 1:1 معروضة على رفّ رخامي بإضاءة سبوت لايت علوية وبوستر تتويج مستقل لكل بطولة</p>
      </div>
      <div class="actions">
        <a class="btn ${!lockedMode ? 'active' : ''}" href="/trophies-gallery?page=${shelfPage}">الألقاب المكتسبة</a>
        <a class="btn ${lockedMode ? 'active' : ''}" href="/trophies-gallery?locked=1&page=${shelfPage}">الألقاب المغلقة</a>
        <a class="btn" href="/themes-gallery">معرض الثيمات</a>
      </div>
    </header>

    <div class="hero-head">
      <div class="section-title">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${primary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 10h18"/><path d="M10 21V10"/></svg>
        رف المعرض السينمائي (كما يظهر في أمر بطولاتي — 4 كؤوس كبيرة بكل صفحة)
      </div>
      <div class="actions">
        <a class="btn ${shelfPage === 1 ? 'active' : ''}" href="/trophies-gallery?page=1${lockedMode ? '&locked=1' : ''}">الرف 1</a>
        <a class="btn ${shelfPage === 2 ? 'active' : ''}" href="/trophies-gallery?page=2${lockedMode ? '&locked=1' : ''}">الرف 2</a>
        <a class="btn ${shelfPage === 3 ? 'active' : ''}" href="/trophies-gallery?page=3${lockedMode ? '&locked=1' : ''}">الرف 3</a>
      </div>
    </div>
    <div class="hero-box">
      <a href="/api/preview/trophies.png?page=${shelfPage}&primary=${encodeURIComponent(primary)}&secondary=${encodeURIComponent(secondary)}" target="_blank" rel="noopener">
        <img src="/api/preview/trophies.png?page=${shelfPage}&primary=${encodeURIComponent(primary)}&secondary=${encodeURIComponent(secondary)}" alt="رف المعرض السينمائي" />
      </a>
    </div>

    <div class="section-title">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${secondary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
      جميع بوسترات البطولات الفردية 1:1 (${lockedMode ? 'نسخة مغلقة' : 'نسخة تتويج واقعية'})
    </div>
    <section class="grid">${cardsHtml}</section>

    <footer>Activity Tracker Bot  •  Cinema Trophy Showcase</footer>
  </div>
</body>
</html>`;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(htmlPage);
  });

  // رابط تحميل مجلد themes/ كاملاً بصيغة ZIP (يشمل جميع الثيمات والصور المحسّنة)
  app.get('/api/download/themes.zip', (_req, res) => {
    const candidates = [
      path.join(process.cwd(), 'public', 'downloads', 'themes.zip'),
      path.join(process.cwd(), 'dist', 'downloads', 'themes.zip'),
    ];
    const zipPath = candidates.find((p) => fs.existsSync(p));
    if (!zipPath) {
      return res.status(404).send('themes.zip not found');
    }
    res.download(zipPath, 'themes.zip');
  });

  // رابط تحميل server.ts المحدّث المتوافق مع Node.js 24 مباشرة
  app.get('/api/download/server.ts', (_req, res) => {
    const serverPath = path.join(process.cwd(), 'server.ts');
    if (!fs.existsSync(serverPath)) {
      return res.status(404).send('server.ts not found');
    }
    res.download(serverPath, 'server.ts');
  });

  // رابط تحميل server.ts داخل ملف ZIP منفرد
  app.get('/api/download/server.zip', (_req, res) => {
    const zipPath = path.join(process.cwd(), 'public', 'downloads', 'server.zip');
    if (!fs.existsSync(zipPath)) {
      return res.status(404).send('server.zip not found');
    }
    res.download(zipPath, 'server.zip');
  });

  // رابط تحميل package.json جاهز لمستودع bot-image-api على Render
  app.get('/api/download/package.json', (_req, res) => {
    const pkgPath = path.join(process.cwd(), 'public', 'downloads', 'bot-image-api-package.json');
    if (!fs.existsSync(pkgPath)) {
      return res.status(404).send('package.json not found');
    }
    res.download(pkgPath, 'package.json');
  });

  // رابط تحميل ملفات البوت المحدّثة (main.py و graphs.py و scheduler.py) بصيغة ZIP
  app.get('/api/download/bot-updates.zip', (_req, res) => {
    const zipPath = path.join(process.cwd(), 'public', 'downloads', 'bot-updates.zip');
    if (!fs.existsSync(zipPath)) {
      return res.status(404).send('bot-updates.zip not found');
    }
    res.download(zipPath, 'bot-updates.zip');
  });

  // صفحة معرض الثيمات التفاعلية الكاملة (قسم المحسّنة + قسم الكلاسيكية + الرادار)
  app.get('/themes-gallery', (req, res) => {
    const primary = safeHexQuery(req.query.primary, '#38bdf8');
    const secondary = safeHexQuery(req.query.secondary, '#f59e0b');
    const qs = `?primary=${encodeURIComponent(primary)}&secondary=${encodeURIComponent(secondary)}`;
    const themesList = getThemesMetadata();
    const enhancedThemes = themesList.filter((t) => t.category === 'enhanced');
    const classicThemes = themesList.filter((t) => t.category !== 'enhanced');

    const buildCardsHtml = (list: typeof themesList, accentHex: string) =>
      list
        .map(
          (t) => `
      <article class="card">
        <div class="card-head">
          <div class="title-wrap">
            <span class="num" style="background:${accentHex}">{ ${t.number} }</span>
            <h2>${escapeXml(t.name)}</h2>
          </div>
          <div class="meta-badges">
            ${t.category === 'enhanced' ? `<span class="tag-enhanced">محسّن</span>` : ''}
            <span class="ratio">${escapeXml(t.aspectRatio)}</span>
          </div>
        </div>
        <a class="img-wrap ${t.aspectRatio === '1:1' ? 'square' : 'wide'}" href="/api/preview/theme/${encodeURIComponent(t.id)}.png${qs}" target="_blank" rel="noopener">
          <img loading="lazy" src="/api/preview/theme/${encodeURIComponent(t.id)}.png${qs}" alt="${escapeXml(t.name)}" />
        </a>
        <div class="card-foot">
          <p>${escapeXml(t.description || '')}</p>
          <a class="open-btn" href="/api/preview/theme/${encodeURIComponent(t.id)}.png${qs}" target="_blank" rel="noopener">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            فتح بدقة كاملة
          </a>
        </div>
      </article>`
        )
        .join('');

    const enhancedCardsHtml = buildCardsHtml(enhancedThemes, primary);
    const classicCardsHtml = buildCardsHtml(classicThemes, secondary);

    const htmlPage = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>معرض ثيمات My Card - بطاقتي</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;700;900&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
      font-family: 'Cairo', system-ui, sans-serif;
      background: #070b14;
      color: #f8fafc;
      min-height: 100vh;
      padding: 28px 18px 60px;
    }
    .wrap { max-width: 1360px; margin: 0 auto; }
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      background: rgba(15, 23, 42, 0.88);
      border: 1px solid rgba(255,255,255,0.09);
      border-radius: 20px;
      padding: 20px 24px;
      margin-bottom: 18px;
    }
    header h1 { font-size: 24px; font-weight: 900; }
    header p { font-size: 14px; color: #94a3b8; margin-top: 2px; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
    .picker {
      display: inline-flex; align-items: center; gap: 8px;
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12);
      border-radius: 12px; padding: 6px 12px; font-size: 13px; font-weight: 700;
    }
    .picker input[type="color"] { width: 28px; height: 28px; border: none; background: none; cursor: pointer; }
    .apply-btn {
      font-family: 'Cairo', sans-serif;
      background: ${primary}; color: #051018; font-weight: 900; font-size: 13px;
      border: none; border-radius: 12px; padding: 10px 18px; cursor: pointer;
    }
    .toolbar {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px;
      margin-bottom: 24px;
    }
    .nav-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
    .nav-tab {
      text-decoration: none; color: #f8fafc; font-size: 13px; font-weight: 800;
      display: inline-flex; align-items: center; gap: 7px;
      background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(255,255,255,0.13);
      border-radius: 12px; padding: 9px 14px;
    }
    .nav-tab.enhanced { border-color: ${primary}88; background: ${primary}18; }
    .nav-tab:hover { border-color: ${primary}; }
    .presets { display: flex; flex-wrap: wrap; gap: 8px; }
    .preset {
      text-decoration: none; color: #e2e8f0; font-size: 12px; font-weight: 700;
      display: inline-flex; align-items: center; gap: 6px;
      background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
      border-radius: 999px; padding: 6px 12px;
    }
    .swatch { width: 11px; height: 11px; border-radius: 50%; display: inline-block; }
    .section-block {
      margin-top: 34px;
      padding-top: 22px;
      border-top: 1px solid rgba(255,255,255,0.08);
    }
    .section-block:first-of-type { margin-top: 10px; padding-top: 0; border-top: none; }
    .section-head {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
      margin-bottom: 14px;
    }
    .section-title { font-size: 20px; font-weight: 900; display: flex; align-items: center; gap: 9px; }
    .section-sub { font-size: 13px; color: #94a3b8; font-weight: 600; }
    .hero-box {
      background: rgba(15, 23, 42, 0.82);
      border: 1px solid rgba(255,255,255,0.09);
      border-radius: 18px; padding: 14px; margin-bottom: 20px;
    }
    .hero-box img { width: 100%; height: auto; border-radius: 12px; display: block; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
      gap: 20px;
    }
    .card {
      background: rgba(15, 23, 42, 0.86);
      border: 1px solid rgba(255,255,255,0.09);
      border-radius: 18px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .card-head {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 14px 16px; border-bottom: 1px solid rgba(255,255,255,0.07);
    }
    .title-wrap { display: flex; align-items: center; gap: 10px; }
    .num {
      font-weight: 900; font-size: 13px; color: #051018;
      background: ${primary}; border-radius: 8px; padding: 2px 9px; direction: ltr;
    }
    .card-head h2 { font-size: 17px; font-weight: 900; }
    .meta-badges { display: inline-flex; align-items: center; gap: 6px; }
    .tag-enhanced {
      font-size: 11px; font-weight: 800; color: ${primary};
      background: ${primary}1f; border: 1px solid ${primary}55;
      border-radius: 7px; padding: 2px 7px;
    }
    .ratio {
      font-size: 12px; font-weight: 700; color: #cbd5e1; direction: ltr;
      background: rgba(255,255,255,0.07); border-radius: 8px; padding: 2px 8px;
    }
    .img-wrap {
      display: flex; align-items: center; justify-content: center;
      background: #05080f; padding: 12px; min-height: 235px;
    }
    .img-wrap img { max-width: 100%; max-height: 360px; width: auto; height: auto; border-radius: 10px; display: block; }
    .card-foot {
      padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px;
      border-top: 1px solid rgba(255,255,255,0.06); margin-top: auto;
    }
    .card-foot p { font-size: 12px; color: #94a3b8; line-height: 1.5; }
    .open-btn {
      flex-shrink: 0; text-decoration: none; color: #e2e8f0; font-size: 12px; font-weight: 700;
      display: inline-flex; align-items: center; gap: 5px;
      background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.12);
      border-radius: 10px; padding: 6px 10px;
    }
    .open-btn:hover { background: rgba(255,255,255,0.14); }
    footer { text-align: center; margin-top: 42px; color: rgba(255,255,255,0.5); font-size: 13px; font-weight: 700; letter-spacing: 1px; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <h1>معرض ثيمات My Card - بطاقتي (${themesList.length} ثيماً)</h1>
        <p>${enhancedThemes.length} ثيمات محسّنة بخلفيات فوتوغرافية حقيقية + ${classicThemes.length} ثيمات كلاسيكية بمقاسي 16:9 و 1:1</p>
      </div>
      <form class="controls" method="GET" action="/themes-gallery">
        <label class="picker">
          <span>اللون الأول</span>
          <input type="color" name="primary" value="${primary}" />
        </label>
        <label class="picker">
          <span>اللون الثاني</span>
          <input type="color" name="secondary" value="${secondary}" />
        </label>
        <button class="apply-btn" type="submit">تطبيق الألوان</button>
      </form>
    </header>

    <div class="toolbar">
      <nav class="nav-tabs" aria-label="أقسام المعرض">
        <a class="nav-tab enhanced" href="#enhanced">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${primary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          الثيمات المحسّنة (${enhancedThemes.length})
        </a>
        <a class="nav-tab" href="#classic">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${secondary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
          الثيمات الكلاسيكية (${classicThemes.length})
        </a>
        <a class="nav-tab" href="#radar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><line x1="12" y1="12" x2="18.5" y2="6.5"/></svg>
          الرادار الجديد
        </a>
      </nav>

      <div class="presets">
        <a class="preset" href="/themes-gallery?primary=%2338bdf8&secondary=%23f59e0b"><span class="swatch" style="background:#38bdf8"></span><span class="swatch" style="background:#f59e0b"></span> سماوي + ذهبي</a>
        <a class="preset" href="/themes-gallery?primary=%23a855f7&secondary=%23ec4899"><span class="swatch" style="background:#a855f7"></span><span class="swatch" style="background:#ec4899"></span> بنفسجي + وردي</a>
        <a class="preset" href="/themes-gallery?primary=%2310b981&secondary=%2306b6d4"><span class="swatch" style="background:#10b981"></span><span class="swatch" style="background:#06b6d4"></span> زمردي + فيروزي</a>
        <a class="preset" href="/themes-gallery?primary=%23f43f5e&secondary=%23fb923c"><span class="swatch" style="background:#f43f5e"></span><span class="swatch" style="background:#fb923c"></span> قرمزي + برتقالي</a>
      </div>
    </div>

    <div class="section-block" id="enhanced">
      <div class="section-head">
        <div>
          <div class="section-title">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="${primary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            قسم الثيمات المحسّنة — خلفيات فوتوغرافية حقيقية (${enhancedThemes.length} ثيمات)
          </div>
          <p class="section-sub">ملاعب كرة قدم شفافة بنمط iOS 26، طبيعة، صحراء، جبال، غابة مطيرة، شفق قطبي، رخام فاخر، أخدود الغروب وزجاج نيون ممطر</p>
        </div>
        <a class="open-btn" href="/api/preview/catalog-enhanced.png${qs}" target="_blank" rel="noopener">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
          فتح كتالوج المحسّنة
        </a>
      </div>
      <div class="hero-box">
        <a href="/api/preview/catalog-enhanced.png${qs}" target="_blank" rel="noopener">
          <img src="/api/preview/catalog-enhanced.png${qs}" alt="كتالوج الثيمات المحسّنة" />
        </a>
      </div>
      <section class="grid">${enhancedCardsHtml}</section>
    </div>

    <div class="section-block" id="classic">
      <div class="section-head">
        <div>
          <div class="section-title">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="${secondary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            قسم الثيمات الكلاسيكية (${classicThemes.length} ثيماً)
          </div>
          <p class="section-sub">تشمل أندرويد ماتيريال، أركيد التسعينات، iOS 26 الزجاج السائل وباقي التصاميم المتجهية بمقاسي 16:9 و 1:1</p>
        </div>
        <a class="open-btn" href="/api/preview/catalog.png${qs}" target="_blank" rel="noopener">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
          فتح كتالوج الكلاسيكية
        </a>
      </div>
      <div class="hero-box">
        <a href="/api/preview/catalog.png${qs}" target="_blank" rel="noopener">
          <img loading="lazy" src="/api/preview/catalog.png${qs}" alt="كتالوج الثيمات الكلاسيكية" />
        </a>
      </div>
      <section class="grid">${classicCardsHtml}</section>
    </div>

    <div class="section-block" id="radar">
      <div class="section-head">
        <div class="section-title">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="${secondary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><line x1="12" y1="12" x2="18.5" y2="6.5"/></svg>
          معاينة الرسم العنكبوتي (Radar) الجديد
        </div>
      </div>
      <div class="hero-box">
        <a href="/api/preview/radar.png${qs}" target="_blank" rel="noopener">
          <img loading="lazy" src="/api/preview/radar.png${qs}" alt="رادار النشاط اليومي" />
        </a>
      </div>
    </div>

    <footer>Activity Tracker bot</footer>
  </div>
</body>
</html>`;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(htmlPage);
  });

  // مسار 3: بيانات لوحة تحكم المجموعة المباشرة
  app.get('/api/group/:groupId/dashboard', (req, res) => {
    const groupId = req.params.groupId;
    res.json({
      status: 'ok',
      groupId,
      timestamp: new Date().toISOString()
    });
  });

  // مسار 4: إحصائيات البوت العالمية
  app.get('/api/bot/global-stats', (req, res) => {
    res.json({
      status: 'ok',
      totalGlobalMessages: 4289410,
      totalActiveGroups: 842,
      totalRegisteredUsers: 94250,
      timestamp: new Date().toISOString()
    });
  });

}

registerRoutes();

async function startServer() {
  // دعم واجهة الويب (Vite Middleware في التطوير المحلي فقط)
  if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
    try {
      const vitePkg = 'vite';
      const { createServer: createViteServer } = await import(vitePkg);
      const vite = await createViteServer({
        server: { middlewareMode: true, host: '0.0.0.0', port: PORT },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } catch {
      // بيئة تشغيل لا تحتوي على vite (مثل مستودع API على Render أو Back4App أو Vercel)
    }
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*all', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
