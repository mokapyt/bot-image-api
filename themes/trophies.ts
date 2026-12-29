import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import type { FontConfig } from './types.ts';
import { escapeXml, sanitizeHex, truncateText, darkenColor, lightenColor } from './helpers.ts';

export type TrophyTier = 'monthly' | 'weekly' | 'daily' | 'milestone';

export interface TrophyDefinition {
  type: string;
  name: string;
  shortName: string;
  tier: TrophyTier;
  tierLabel: string;
  accent: string;
  accentLight: string;
  accentDark: string;
  howToEarn: string;
  rankOrder: number;
}

export interface TrophyCabinetEntry {
  type: string;
  count: number;
  dates: string[];
  lastAwardedAt?: string;
  progress?: number;
  currentValue?: number;
  targetValue?: number;
}

export interface TrophyCabinetRenderParams {
  userName: string;
  username?: string;
  groupName: string;
  avatarBase64?: string | null;
  primaryColor?: string;
  secondaryColor?: string;
  totalTrophies?: number;
  monthlyCount?: number;
  page?: number;
  perPage?: number;
  trophies: TrophyCabinetEntry[];
  mode?: 'cabinet' | 'single';
}

export interface TrophyPosterMeta {
  userName?: string;
  groupName?: string;
  periodKey?: string;
  extra?: string;
  count?: number;
}

export const TROPHY_DEFINITIONS: TrophyDefinition[] = [
  // Monthly
  {
    type: 'monthly_champion',
    name: 'كأس بطل الشهر',
    shortName: 'بطل الشهر',
    tier: 'monthly',
    tierLabel: 'شهري',
    accent: '#f5b727',
    accentLight: '#fff3b0',
    accentDark: '#7a4d06',
    howToEarn: 'المركز الأول في الترند الشهري',
    rankOrder: 1,
  },
  {
    type: 'monthly_hattrick',
    name: 'تاج الهاتريك الملكي',
    shortName: 'الهاتريك',
    tier: 'monthly',
    tierLabel: 'شهري',
    accent: '#e04f7a',
    accentLight: '#ffd1df',
    accentDark: '#6b1332',
    howToEarn: 'الفوز ببطل الشهر 3 أشهر متتالية',
    rankOrder: 2,
  },
  {
    type: 'group_record',
    name: 'مسلّة الرقم القياسي',
    shortName: 'رقم قياسي',
    tier: 'monthly',
    tierLabel: 'شهري',
    accent: '#38bdf8',
    accentLight: '#e0f2fe',
    accentDark: '#0c4a6e',
    howToEarn: 'تحطيم أعلى رقم رسائل شهري للمجموعة',
    rankOrder: 3,
  },
  // Weekly
  {
    type: 'weekly_champion',
    name: 'درع سيد الأسبوع',
    shortName: 'سيد الأسبوع',
    tier: 'weekly',
    tierLabel: 'أسبوعي',
    accent: '#60a5fa',
    accentLight: '#dbeafe',
    accentDark: '#1e3a8a',
    howToEarn: 'المركز الأول في التقرير الأسبوعي',
    rankOrder: 4,
  },
  {
    type: 'weekly_iron',
    name: 'وسام اللاعب المثابر',
    shortName: 'المثابر',
    tier: 'weekly',
    tierLabel: 'أسبوعي',
    accent: '#10b981',
    accentLight: '#a7f3d0',
    accentDark: '#064e3b',
    howToEarn: 'تفاعل متواصل خلال أيام الأسبوع الـ 7',
    rankOrder: 5,
  },
  {
    type: 'weekly_comeback',
    name: 'شعار العودة القوية',
    shortName: 'عودة قوية',
    tier: 'weekly',
    tierLabel: 'أسبوعي',
    accent: '#cbd5e1',
    accentLight: '#f8fafc',
    accentDark: '#334155',
    howToEarn: 'أكبر قفزة تفاعل عن الأسبوع السابق',
    rankOrder: 6,
  },
  // Daily
  {
    type: 'daily_star',
    name: 'ميدالية نجم اليوم',
    shortName: 'نجم اليوم',
    tier: 'daily',
    tierLabel: 'يومي',
    accent: '#fbbf24',
    accentLight: '#fef3c7',
    accentDark: '#92400e',
    howToEarn: 'المركز الأول في تفاعل اليوم',
    rankOrder: 7,
  },
  {
    type: 'night_owl',
    name: 'وسام ساهر الليل',
    shortName: 'ساهر الليل',
    tier: 'daily',
    tierLabel: 'يومي',
    accent: '#818cf8',
    accentLight: '#e0e7ff',
    accentDark: '#312e81',
    howToEarn: 'الأكثر تفاعلاً بين 1:00 و6:00 فجراً',
    rankOrder: 8,
  },
  // Milestones
  {
    type: 'streak_7',
    name: 'كريستالة شعلة الأسبوع',
    shortName: 'ستريك 7',
    tier: 'milestone',
    tierLabel: 'إنجاز',
    accent: '#f59e0b',
    accentLight: '#fef3c7',
    accentDark: '#78350f',
    howToEarn: 'سلسلة تفاعل 7 أيام متواصلة',
    rankOrder: 9,
  },
  {
    type: 'streak_30',
    name: 'كريستالة شعلة الشهر',
    shortName: 'ستريك 30',
    tier: 'milestone',
    tierLabel: 'إنجاز',
    accent: '#ef4444',
    accentLight: '#fecaca',
    accentDark: '#7f1d1d',
    howToEarn: 'سلسلة تفاعل 30 يوماً متواصلاً',
    rankOrder: 10,
  },
  {
    type: 'streak_100',
    name: 'جوهرة المئة يوم',
    shortName: 'ستريك 100',
    tier: 'milestone',
    tierLabel: 'إنجاز',
    accent: '#22d3ee',
    accentLight: '#cffafe',
    accentDark: '#164e63',
    howToEarn: 'سلسلة تفاعل 100 يوم متواصل',
    rankOrder: 11,
  },
  {
    type: 'msgs_1000',
    name: 'إكليل نادي الألف',
    shortName: '1,000 رسالة',
    tier: 'milestone',
    tierLabel: 'إنجاز',
    accent: '#cd7f32',
    accentLight: '#fed7aa',
    accentDark: '#5c2d0c',
    howToEarn: 'إرسال 1,000 رسالة في المجموعة',
    rankOrder: 12,
  },
  {
    type: 'msgs_5000',
    name: 'إكليل الخمسة آلاف',
    shortName: '5,000 رسالة',
    tier: 'milestone',
    tierLabel: 'إنجاز',
    accent: '#cbd5e1',
    accentLight: '#ffffff',
    accentDark: '#334155',
    howToEarn: 'إرسال 5,000 رسالة في المجموعة',
    rankOrder: 13,
  },
  {
    type: 'msgs_10000',
    name: 'إكليل العشرة آلاف',
    shortName: '10,000 رسالة',
    tier: 'milestone',
    tierLabel: 'إنجاز',
    accent: '#facc15',
    accentLight: '#fef9c3',
    accentDark: '#713f12',
    howToEarn: 'إرسال 10,000 رسالة في المجموعة',
    rankOrder: 14,
  },
];

export function getTrophyDefinition(type: string): TrophyDefinition | undefined {
  return TROPHY_DEFINITIONS.find((d) => d.type === type);
}

// كاش الذاكرة لصور البطولات الواقعية 3D من assets/trophies/<type>.jpg
const _TROPHY_DATA_URI_CACHE = new Map<string, string>();

function getTrophyImageDataUri(type: string): string | null {
  const cached = _TROPHY_DATA_URI_CACHE.get(type);
  if (cached) return cached;

  const candidates = [
    path.join(process.cwd(), 'assets', 'trophies', `${type}.jpg`),
    path.join(process.cwd(), 'assets', 'trophies', `${type}.png`),
    path.join(process.cwd(), 'themes', 'assets', 'trophies', `${type}.jpg`),
    path.join(process.cwd(), 'themes', 'assets', 'trophies', `${type}.png`),
    path.join(process.cwd(), 'public', 'assets', 'trophies', `${type}.jpg`),
    path.join(process.cwd(), 'dist', 'assets', 'trophies', `${type}.jpg`),
  ];

  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      try {
        const buf = fs.readFileSync(filePath);
        const mime = filePath.endsWith('.png') ? 'image/png' : 'image/jpeg';
        const uri = `data:${mime};base64,${buf.toString('base64')}`;
        _TROPHY_DATA_URI_CACHE.set(type, uri);
        return uri;
      } catch {
        // try next candidate
      }
    }
  }
  return null;
}

function renderResvgPng(svg: string, width: number, fontConfig: FontConfig): Buffer {
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: {
      fontFiles: fontConfig.fontFiles && fontConfig.fontFiles.length > 0 ? fontConfig.fontFiles : undefined,
      defaultFontFamily: fontConfig.defaultFontFamily,
      loadSystemFonts: true,
    },
  });
  return resvg.render().asPng();
}

function lockVectorOverlay(cx: number, cy: number, size: number): string {
  const r = size / 2;
  return `
    <g>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(5,8,16,0.72)" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
      <path d="M ${cx - 12} ${cy - 2} V ${cy - 10} A 12 12 0 0 1 ${cx + 12} ${cy - 10} V ${cy - 2}" fill="none" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/>
      <rect x="${cx - 17}" y="${cy - 3}" width="34" height="26" rx="6" fill="#e2e8f0"/>
      <circle cx="${cx}" cy="${cy + 9}" r="3.5" fill="#0f172a"/>
      <rect x="${cx - 1.5}" y="${cy + 10}" width="3" height="7" rx="1.5" fill="#0f172a"/>
    </g>
  `;
}

/**
 * بوستر اللقب الفردي 1:1 (1080×1080) باستخدام الصورة الواقعية 3D الحقيقية
 * يُستخدم في إعلان الفوز بالجروب، الرسالة الخاصة، ومعرض الصور الفردية
 */
export function renderSingleTrophyPng(
  type: string,
  fontConfig: FontConfig,
  locked = false,
  meta?: TrophyPosterMeta,
): Buffer {
  const def = getTrophyDefinition(type) || TROPHY_DEFINITIONS[0];
  const imgUri = getTrophyImageDataUri(def.type);
  const w = 1080;
  const h = 1080;

  const accent = locked ? '#64748b' : def.accent;
  const accentLight = locked ? '#cbd5e1' : def.accentLight;
  const accentDark = locked ? '#1e293b' : def.accentDark;

  const hasAwardMeta = !locked && Boolean(meta?.userName || meta?.periodKey || meta?.extra);
  const safeName = escapeXml(truncateText(def.name, 26));
  const safeTier = escapeXml(def.tierLabel);
  const safeHow = escapeXml(truncateText(def.howToEarn, 52));
  const safeWinner = meta?.userName ? escapeXml(truncateText(meta.userName, 26)) : '';
  const safeGroup = meta?.groupName ? escapeXml(truncateText(meta.groupName, 30)) : '';
  const safePeriod = meta?.periodKey ? escapeXml(String(meta.periodKey)) : '';
  const safeExtra = meta?.extra ? escapeXml(truncateText(meta.extra, 56)) : '';
  const countBadge =
    !locked && meta?.count && meta.count > 1
      ? `<rect x="44" y="42" width="110" height="46" rx="12" fill="${accent}"/>
         <text x="99" y="73" text-anchor="middle" font-family="Cairo, sans-serif" font-size="24" font-weight="900" fill="#090d16">×${meta.count}</text>`
      : '';

  const imgBlock = imgUri
    ? `<clipPath id="posterImgClip"><rect x="20" y="20" width="${w - 40}" height="${h - 40}" rx="34"/></clipPath>
       <image href="${imgUri}" x="0" y="-78" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#posterImgClip)" opacity="${locked ? '0.32' : '1'}"/>`
    : `<rect width="${w}" height="${h}" fill="#05070e"/>
       <circle cx="540" cy="430" r="190" fill="${accent}" opacity="0.22"/>`;

  const bottomPanelH = hasAwardMeta ? 236 : 196;
  const bottomY = h - bottomPanelH - 28;

  const bottomContent = hasAwardMeta
    ? `
      <text x="540" y="${bottomY + 58}" text-anchor="middle" font-family="Cairo, sans-serif" font-size="44" font-weight="900" fill="#f8fafc">${safeName}</text>
      <rect x="430" y="${bottomY + 74}" width="220" height="3" rx="1.5" fill="url(#goldDivider)"/>
      <text x="540" y="${bottomY + 122}" text-anchor="middle" font-family="Cairo, sans-serif" font-size="30" font-weight="800" fill="${accentLight}">${safeWinner}${safeGroup ? `  •  ${safeGroup}` : ''}</text>
      <text x="540" y="${bottomY + 166}" text-anchor="middle" font-family="Cairo, sans-serif" font-size="23" font-weight="700" fill="#cbd5e1">${safeExtra || safeHow}</text>
      ${safePeriod ? `<text x="540" y="${bottomY + 206}" text-anchor="middle" font-family="Cairo, sans-serif" font-size="20" font-weight="800" fill="${accent}">${safePeriod}</text>` : ''}
    `
    : `
      <text x="540" y="${bottomY + 66}" text-anchor="middle" font-family="Cairo, sans-serif" font-size="46" font-weight="900" fill="${locked ? '#e2e8f0' : '#f8fafc'}">${safeName}</text>
      <rect x="440" y="${bottomY + 84}" width="200" height="3" rx="1.5" fill="url(#goldDivider)"/>
      <text x="540" y="${bottomY + 132}" text-anchor="middle" font-family="Cairo, sans-serif" font-size="25" font-weight="700" fill="${locked ? '#94a3b8' : accentLight}">${safeHow}</text>
      <text x="540" y="${bottomY + 170}" text-anchor="middle" font-family="Cairo, sans-serif" font-size="18" font-weight="700" fill="rgba(255,255,255,0.48)">${locked ? 'لقب مغلق — حقّق الشرط لفتحه في معرضك' : 'بطولة رسمية — Activity Tracker Bot'}</text>
    `;

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="topFade" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#020307" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#020307" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="botFade" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#020307" stop-opacity="0"/>
      <stop offset="45%" stop-color="#020307" stop-opacity="0.80"/>
      <stop offset="100%" stop-color="#020307" stop-opacity="0.98"/>
    </linearGradient>
    <linearGradient id="goldDivider" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${accent}" stop-opacity="1"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="frameRim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${accentLight}" stop-opacity="0.85"/>
      <stop offset="50%" stop-color="${accent}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${accentDark}" stop-opacity="0.85"/>
    </linearGradient>
  </defs>

  <rect width="${w}" height="${h}" fill="#020307"/>
  ${imgBlock}

  <!-- Top & bottom cinema vignettes -->
  <rect x="0" y="0" width="${w}" height="170" fill="url(#topFade)"/>
  <rect x="0" y="${h - 400}" width="${w}" height="400" fill="url(#botFade)"/>

  <!-- Cinema gallery outer frame -->
  <rect x="20" y="20" width="${w - 40}" height="${h - 40}" rx="34" fill="none" stroke="url(#frameRim)" stroke-width="3"/>

  <!-- Top tier badge (right) -->
  <rect x="${w - 208}" y="42" width="164" height="46" rx="14" fill="rgba(7,10,18,0.82)" stroke="${accent}" stroke-width="2"/>
  <text x="${w - 126}" y="73" text-anchor="middle" font-family="Cairo, sans-serif" font-size="22" font-weight="900" fill="${accentLight}">${safeTier}</text>
  ${countBadge}

  <!-- Optional celebratory crown/spotlight strip for new wins -->
  ${hasAwardMeta ? `
    <rect x="405" y="42" width="270" height="46" rx="14" fill="rgba(245,183,39,0.16)" stroke="${accent}" stroke-width="1.6"/>
    <text x="540" y="73" text-anchor="middle" font-family="Cairo, sans-serif" font-size="21" font-weight="900" fill="${accentLight}">تتويج رسمي جديد</text>
  ` : ''}

  ${locked ? lockVectorOverlay(540, 440, 108) : ''}

  <!-- Bottom cinema plaque -->
  <rect x="48" y="${bottomY}" width="${w - 96}" height="${bottomPanelH}" rx="26" fill="rgba(7,10,18,0.80)" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.8"/>
  ${bottomContent}
</svg>`;

  return renderResvgPng(svg, w, fontConfig);
}

/**
 * رف المعرض السينمائي (Cinematic Illuminated Trophy Exhibition Shelf)
 * يعرض البطولات المكتسبة فقط جنب بعض بحجم كبير 1:1 مع إضاءة سبوت لايت علوية وانعكاس على الرف الرخامي.
 * إذا كان لدى العضو أكثر من 4 بطولات مكتسبة، تُعرض بصفحات (4 بكل صفحة) للحفاظ على حجم الصور الكبير.
 */
export function renderTrophyCabinetPng(
  params: TrophyCabinetRenderParams,
  fontConfig: FontConfig,
): Buffer {
  const byType = new Map<string, TrophyCabinetEntry>();
  for (const item of params.trophies || []) {
    if (item && item.type) {
      byType.set(item.type, item);
    }
  }

  const allEntries = TROPHY_DEFINITIONS.map((def) => {
    const found = byType.get(def.type);
    return {
      def,
      count: found ? Math.max(0, Number(found.count || 0)) : 0,
      dates: found?.dates || [],
      lastAwardedAt: found?.lastAwardedAt || '',
      progress: Math.max(0, Math.min(100, Math.round(Number(found?.progress ?? (found && found.count > 0 ? 100 : 0))))),
      currentValue: Number(found?.currentValue || 0),
      targetValue: Number(found?.targetValue || 1),
    };
  });

  const achieved = allEntries
    .filter((i) => i.count > 0)
    .sort((a, b) => {
      if (a.def.rankOrder !== b.def.rankOrder) return a.def.rankOrder - b.def.rankOrder;
      return b.count - a.count;
    });

  const perPage = Math.max(1, Math.min(4, Number(params.perPage || 4)));
  const totalPages = achieved.length > 0 ? Math.ceil(achieved.length / perPage) : 1;
  const page = Math.max(1, Math.min(totalPages, Number(params.page || 1)));
  const visible = achieved.slice((page - 1) * perPage, page * perPage);

  const w = 1560;
  const h = 880;
  const padX = 56;
  const primary = sanitizeHex(params.primaryColor, '#f5b727');
  const secondary = sanitizeHex(params.secondaryColor, '#38bdf8');
  const safeName = escapeXml(truncateText(params.userName || 'العضو', 24));
  const safeGroup = escapeXml(truncateText(params.groupName || 'المجموعة', 28));
  const safeHandle = params.username ? `@${escapeXml(params.username)}` : 'معرض البطولات الرسمي';

  const unlockedTypes = achieved.length;
  const totalTrophies =
    typeof params.totalTrophies === 'number'
      ? params.totalTrophies
      : achieved.reduce((acc, i) => acc + i.count, 0);
  const monthlyWins =
    typeof params.monthlyCount === 'number'
      ? params.monthlyCount
      : byType.get('monthly_champion')?.count || 0;

  const avatarClip = params.avatarBase64
    ? `<clipPath id="cabAvatar"><circle cx="${w - padX - 58}" cy="96" r="44"/></clipPath>
       <image href="${params.avatarBase64}" x="${w - padX - 102}" y="52" width="88" height="88" preserveAspectRatio="xMidYMid slice" clip-path="url(#cabAvatar)"/>`
    : `<circle cx="${w - padX - 58}" cy="96" r="44" fill="#151b29"/>
       <text x="${w - padX - 58}" y="108" text-anchor="middle" font-family="Cairo, sans-serif" font-size="34" font-weight="900" fill="${primary}">${escapeXml(Array.from((params.userName || 'م').trim())[0] || 'م')}</text>`;

  let stageDefs = '';
  let stageContent = '';

  if (visible.length === 0) {
    // حالة عدم وجود بطولات مكتسبة بعد — عرض أقرب هدف بشكل سينمائي أنيق
    const closest = [...allEntries].sort((a, b) => b.progress - a.progress)[0];
    const boxSize = 400;
    const bx = Math.round((w - boxSize) / 2);
    const by = 228;
    const imgUri = getTrophyImageDataUri(closest.def.type);

    stageDefs += `
      <clipPath id="emptyFrameClip"><rect x="${bx}" y="${by}" width="${boxSize}" height="${boxSize}" rx="28"/></clipPath>
      <radialGradient id="emptySpot" cx="50%" cy="0%" r="75%">
        <stop offset="0%" stop-color="${closest.def.accent}" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="${closest.def.accent}" stop-opacity="0"/>
      </radialGradient>
    `;

    stageContent = `
      <polygon points="${bx + 60},166 ${bx + boxSize - 60},166 ${bx + boxSize + 90},730 ${bx - 90},730" fill="url(#emptySpot)"/>
      <rect x="${bx}" y="${by}" width="${boxSize}" height="${boxSize}" rx="28" fill="#04060c"/>
      ${imgUri ? `<image href="${imgUri}" x="${bx}" y="${by}" width="${boxSize}" height="${boxSize}" preserveAspectRatio="xMidYMid slice" clip-path="url(#emptyFrameClip)" opacity="0.28"/>` : ''}
      <rect x="${bx}" y="${by}" width="${boxSize}" height="${boxSize}" rx="28" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2.2"/>
      ${lockVectorOverlay(w / 2, by + boxSize / 2, 92)}

      <!-- Exhibition shelf bar -->
      <rect x="${padX + 40}" y="660" width="${w - (padX + 40) * 2}" height="24" rx="12" fill="url(#marbleShelf)" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
      <rect x="${padX + 40}" y="660" width="${w - (padX + 40) * 2}" height="2" fill="rgba(255,255,255,0.34)"/>

      <!-- Next goal plaque -->
      <rect x="${w / 2 - 300}" y="700" width="600" height="114" rx="20" fill="rgba(10,14,24,0.88)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
      <text x="${w / 2}" y="740" text-anchor="middle" font-family="Cairo, sans-serif" font-size="26" font-weight="900" fill="#f8fafc">معرضك جاهز لاستقبال أول كأس</text>
      <text x="${w / 2}" y="772" text-anchor="middle" font-family="Cairo, sans-serif" font-size="18" font-weight="700" fill="${closest.def.accentLight}">أقرب لقب لك: ${escapeXml(closest.def.name)} (${closest.progress}%)</text>
      <rect x="${w / 2 - 190}" y="786" width="380" height="10" rx="5" fill="rgba(255,255,255,0.10)"/>
      <rect x="${w / 2 - 190}" y="786" width="${Math.max(12, Math.round((380 * closest.progress) / 100))}" height="10" rx="5" fill="${closest.def.accent}"/>
    `;
  } else {
    // 1..4 بطولات مكتسبة معروضة جنب بعض على رف المعرض السينمائي بأقصى حجم مربع 1:1
    const count = visible.length;
    const sizeMap: Record<number, { box: number; gap: number }> = {
      1: { box: 420, gap: 0 },
      2: { box: 396, gap: 66 },
      3: { box: 364, gap: 46 },
      4: { box: 326, gap: 30 },
    };
    const { box, gap } = sizeMap[count] || sizeMap[4];
    const rowWidth = count * box + (count - 1) * gap;
    const startX = Math.round((w - rowWidth) / 2);
    const frameY = 232 + Math.round((420 - box) / 2);
    const shelfY = frameY + box + 18;

    const spotBeams: string[] = [];
    const framesSvg: string[] = [];

    visible.forEach((item, idx) => {
      // RTL order: الأرفع مكانة على اليمين
      const slotX = startX + (count - 1 - idx) * (box + gap);
      const cx = slotX + box / 2;
      const def = item.def;
      const imgUri = getTrophyImageDataUri(def.type);
      const clipId = `slotClip_${idx}`;
      const refClipId = `slotRef_${idx}`;
      const spotId = `slotSpot_${idx}`;

      stageDefs += `
        <clipPath id="${clipId}"><rect x="${slotX}" y="${frameY}" width="${box}" height="${box}" rx="26"/></clipPath>
        <clipPath id="${refClipId}"><rect x="${slotX}" y="${shelfY + 22}" width="${box}" height="52" rx="10"/></clipPath>
        <linearGradient id="${spotId}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${def.accent}" stop-opacity="0.34"/>
          <stop offset="55%" stop-color="${def.accent}" stop-opacity="0.10"/>
          <stop offset="100%" stop-color="${def.accent}" stop-opacity="0"/>
        </linearGradient>
      `;

      // Overhead cinema spotlight cone
      spotBeams.push(`
        <g>
          <ellipse cx="${cx}" cy="176" rx="34" ry="6" fill="${def.accentLight}" opacity="0.65"/>
          <polygon points="${cx - 32},176 ${cx + 32},176 ${slotX + box + 34},${shelfY} ${slotX - 34},${shelfY}" fill="url(#${spotId})"/>
        </g>
      `);

      const dateLabel = item.dates[0] || item.lastAwardedAt || 'مكتسب';
      const plaqueH = 88;
      const plaqueY = shelfY + 26;

      framesSvg.push(`
        <g>
          <!-- Soft ambient frame glow -->
          <rect x="${slotX - 4}" y="${frameY - 4}" width="${box + 8}" height="${box + 8}" rx="30" fill="${def.accent}" opacity="0.14"/>
          <!-- Main 1:1 Trophy Poster Image -->
          <rect x="${slotX}" y="${frameY}" width="${box}" height="${box}" rx="26" fill="#03050a"/>
          ${imgUri
            ? `<image href="${imgUri}" x="${slotX}" y="${frameY}" width="${box}" height="${box}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})"/>`
            : `<circle cx="${cx}" cy="${frameY + box / 2}" r="${Math.round(box * 0.25)}" fill="${def.accent}" opacity="0.25"/>`}
          <!-- Crisp metallic cinema bezel -->
          <rect x="${slotX}" y="${frameY}" width="${box}" height="${box}" rx="26" fill="none" stroke="${def.accent}" stroke-width="2.6"/>
          <rect x="${slotX + 8}" y="${frameY + 8}" width="${box - 16}" height="${box - 16}" rx="20" fill="none" stroke="${def.accentLight}" stroke-opacity="0.22" stroke-width="1"/>

          <!-- Tier pill (top right inside frame) -->
          <rect x="${slotX + box - 84}" y="${frameY + 14}" width="68" height="28" rx="9" fill="rgba(5,8,15,0.78)" stroke="${def.accent}" stroke-opacity="0.7" stroke-width="1.2"/>
          <text x="${slotX + box - 50}" y="${frameY + 34}" text-anchor="middle" font-family="Cairo, sans-serif" font-size="14" font-weight="800" fill="${def.accentLight}">${escapeXml(def.tierLabel)}</text>

          <!-- Count badge (top left inside frame when won > 1) -->
          ${item.count > 1 ? `
            <rect x="${slotX + 16}" y="${frameY + 14}" width="54" height="28" rx="9" fill="${def.accent}"/>
            <text x="${slotX + 43}" y="${frameY + 34}" text-anchor="middle" font-family="Cairo, sans-serif" font-size="15" font-weight="900" fill="#090d16">×${item.count}</text>
          ` : ''}

          <!-- Subtle reflection glow on shelf under frame -->
          <ellipse cx="${cx}" cy="${shelfY + 4}" rx="${Math.round(box * 0.42)}" ry="8" fill="${def.accent}" opacity="0.30"/>

          <!-- Museum nameplate below shelf -->
          <rect x="${slotX + 10}" y="${plaqueY}" width="${box - 20}" height="${plaqueH}" rx="16" fill="rgba(9,13,22,0.92)" stroke="${def.accent}" stroke-opacity="0.48" stroke-width="1.5"/>
          <rect x="${cx - 40}" y="${plaqueY}" width="80" height="3" rx="1.5" fill="${def.accent}"/>
          <text x="${cx}" y="${plaqueY + 38}" text-anchor="middle" font-family="Cairo, sans-serif" font-size="${count >= 4 ? '18' : '21'}" font-weight="900" fill="#f8fafc">${escapeXml(def.name)}</text>
          <text x="${cx}" y="${plaqueY + 67}" text-anchor="middle" font-family="Cairo, sans-serif" font-size="15" font-weight="700" fill="${def.accentLight}">${escapeXml(String(dateLabel))}${item.count > 1 ? `  •  ${item.count} مرات` : ''}</text>
        </g>
      `);
    });

    // Shelf beam spanning the gallery
    const shelfPad = Math.max(padX + 20, startX - 58);
    const shelfW = w - shelfPad * 2;
    stageContent = `
      ${spotBeams.join('')}
      <!-- Continuous cinema ceiling track bar -->
      <rect x="${shelfPad}" y="170" width="${shelfW}" height="6" rx="3" fill="rgba(255,255,255,0.14)"/>
      <!-- Main Exhibition Marble Shelf -->
      <rect x="${shelfPad}" y="${shelfY}" width="${shelfW}" height="20" rx="10" fill="url(#marbleShelf)" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
      <rect x="${shelfPad + 16}" y="${shelfY}" width="${shelfW - 32}" height="2" fill="rgba(245,183,39,0.45)"/>
      ${framesSvg.join('')}
    `;
  }

  const pageFooter =
    totalPages > 1
      ? `صفحة ${page} من ${totalPages}  •  `
      : '';

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="galleryBg" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#020307"/>
      <stop offset="35%" stop-color="#070a12"/>
      <stop offset="72%" stop-color="#0a0e19"/>
      <stop offset="100%" stop-color="#030408"/>
    </linearGradient>
    <radialGradient id="topAura" cx="50%" cy="0%" r="65%">
      <stop offset="0%" stop-color="${primary}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="${primary}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="sideAura" cx="15%" cy="90%" r="50%">
      <stop offset="0%" stop-color="${secondary}" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="${secondary}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="marbleShelf" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#2c3548"/>
      <stop offset="35%" stop-color="#141a26"/>
      <stop offset="100%" stop-color="#070a12"/>
    </linearGradient>
    ${stageDefs}
  </defs>

  <rect width="${w}" height="${h}" fill="url(#galleryBg)"/>
  <rect width="${w}" height="${h}" fill="url(#topAura)"/>
  <rect width="${w}" height="${h}" fill="url(#sideAura)"/>

  <!-- Top Gallery Header Bar -->
  <rect x="${padX}" y="26" width="${w - padX * 2}" height="134" rx="26" fill="rgba(11,15,26,0.88)" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
  <!-- Avatar on right -->
  <circle cx="${w - padX - 58}" cy="96" r="48" fill="none" stroke="${primary}" stroke-width="3.2"/>
  ${avatarClip}

  <!-- User identity -->
  <text x="${w - padX - 126}" y="82" text-anchor="end" font-family="Cairo, sans-serif" font-size="34" font-weight="900" fill="#f8fafc">${safeName}</text>
  <text x="${w - padX - 126}" y="116" text-anchor="end" font-family="Cairo, sans-serif" font-size="18" font-weight="700" fill="#94a3b8">${safeGroup}  •  ${safeHandle}</text>
  <text x="${w - padX - 126}" y="143" text-anchor="end" font-family="Cairo, sans-serif" font-size="15" font-weight="800" fill="${primary}">صالة معرض البطولات والألقاب الرسمية</text>

  <!-- Summary counters on left -->
  <g transform="translate(${padX + 24}, 52)">
    <rect x="0" y="0" width="148" height="82" rx="16" fill="rgba(245,183,39,0.12)" stroke="rgba(245,183,39,0.48)" stroke-width="1.5"/>
    <text x="74" y="32" text-anchor="middle" font-family="Cairo, sans-serif" font-size="14" font-weight="700" fill="#fde68a">بطل الشهر</text>
    <text x="74" y="67" text-anchor="middle" font-family="Cairo, sans-serif" font-size="34" font-weight="900" fill="#f8fafc">${monthlyWins}</text>
  </g>
  <g transform="translate(${padX + 190}, 52)">
    <rect x="0" y="0" width="148" height="82" rx="16" fill="rgba(56,189,248,0.10)" stroke="rgba(56,189,248,0.42)" stroke-width="1.5"/>
    <text x="74" y="32" text-anchor="middle" font-family="Cairo, sans-serif" font-size="14" font-weight="700" fill="#bae6fd">مجموع الكؤوس</text>
    <text x="74" y="67" text-anchor="middle" font-family="Cairo, sans-serif" font-size="34" font-weight="900" fill="#f8fafc">${totalTrophies}</text>
  </g>
  <g transform="translate(${padX + 356}, 52)">
    <rect x="0" y="0" width="156" height="82" rx="16" fill="rgba(16,185,129,0.10)" stroke="rgba(16,185,129,0.42)" stroke-width="1.5"/>
    <text x="78" y="32" text-anchor="middle" font-family="Cairo, sans-serif" font-size="14" font-weight="700" fill="#a7f3d0">المكتسب</text>
    <text x="78" y="67" text-anchor="middle" font-family="Cairo, sans-serif" font-size="34" font-weight="900" fill="#f8fafc">${unlockedTypes}/${TROPHY_DEFINITIONS.length}</text>
  </g>

  <!-- Cinematic Exhibition Shelf Stage -->
  ${stageContent}

  <!-- Footer -->
  <text x="${w / 2}" y="${h - 26}" text-anchor="middle" font-family="Cairo, sans-serif" font-size="16" font-weight="800" fill="rgba(255,255,255,0.46)">${pageFooter}Activity Tracker Bot  •  Cinema Trophy Showcase</text>
</svg>`;

  return renderResvgPng(svg, w, fontConfig);
}

// Keep unused imports referenced safely if needed later
void darkenColor;
void lightenColor;
