import { Resvg } from '@resvg/resvg-js';
import sharp, { type OverlayOptions } from 'sharp';
import type { CardTheme, FontConfig, ThemeMetadata, UserCardRenderParams } from './types.ts';
import { escapeXml } from './helpers.ts';
import { cyberHudTheme } from './theme1_cyber.ts';
import { activityStreakTheme } from './theme2_copper.ts';
import { winterObservatoryTheme } from './theme3_winter.ts';
import { cinemaPassTheme } from './theme4_cinema_pass.ts';
import { editorialMagazineTheme } from './theme5_editorial.ts';
import { orbitalTelemetryTheme } from './theme6_orbital.ts';
import { kyotoSplitTheme } from './theme7_kyoto.ts';
import { esportsCrestTheme } from './theme8_esports_crest.ts';
import { polaroidScrapbookTheme } from './theme9_polaroid.ts';
import { oceanWavePlayerTheme } from './theme10_ocean_wave.ts';
import { saharaDunesHorizonTheme } from './theme11_sahara_dunes.ts';
import { alpineFrostBentoTheme } from './theme12_alpine_bento.ts';
import { rainforestNotifsTheme } from './theme13_rainforest_notifs.ts';
import { auroraFjordCinemaTheme } from './theme14_aurora_cinema.ts';
import { marbleGalleryAlbumTheme } from './theme15_marble_album.ts';
import { sunsetCanyonMatrixTheme } from './theme16_canyon_matrix.ts';
import { neonRainPosterTheme } from './theme17_rainy_neon.ts';
import { androidMaterialYouTheme } from './theme18_android.ts';
import { retro90sArcadeTheme } from './theme19_retro90s.ts';
import { ios26LiquidGlassTheme } from './theme20_ios26_glass.ts';
import { footballStadiumGlassTheme } from './theme21_football_stadium.ts';
import { footballPitchLiquidTheme } from './theme22_football_pitch.ts';

// ==============================================================================
// سجل الثيمات الموحد (12 ثيماً كلاسيكياً + 10 ثيمات محسّنة بخلفيات فوتوغرافية)
// لإضافة ثيم جديد: أنشئ ملفه داخل مجلد themes/ وأضفه هنا ليظهر تلقائياً بالكتالوج والبوت
// ==============================================================================
export const THEMES: CardTheme[] = [
  // القسم الكلاسيكي (1 - 9, 18 - 20)
  cyberHudTheme,
  activityStreakTheme,
  winterObservatoryTheme,
  cinemaPassTheme,
  editorialMagazineTheme,
  orbitalTelemetryTheme,
  kyotoSplitTheme,
  esportsCrestTheme,
  polaroidScrapbookTheme,
  androidMaterialYouTheme,
  retro90sArcadeTheme,
  ios26LiquidGlassTheme,
  // القسم المحسّن — خلفيات فوتوغرافية حقيقية (10 - 17, 21 - 22)
  oceanWavePlayerTheme,
  saharaDunesHorizonTheme,
  alpineFrostBentoTheme,
  rainforestNotifsTheme,
  auroraFjordCinemaTheme,
  marbleGalleryAlbumTheme,
  sunsetCanyonMatrixTheme,
  neonRainPosterTheme,
  footballStadiumGlassTheme,
  footballPitchLiquidTheme,
];

export const DEFAULT_THEME_ID = 'cyber_hud';

// توافق كامل مع المعرّفات القديمة أو أرقام الثيمات
const LEGACY_THEME_ALIASES: Record<string, string> = {
  cyber_cyan: 'cyber_hud',
  royal_violet: 'cyber_hud',
  sunrise_peach: 'activity_streak',
  crimson_ember: 'activity_streak',
  emerald_mint: 'winter_observatory',
  '1': 'cyber_hud',
  '2': 'activity_streak',
  '3': 'winter_observatory',
  '4': 'cinema_pass',
  '5': 'editorial_magazine',
  '6': 'orbital_telemetry',
  '7': 'kyoto_split',
  '8': 'esports_crest',
  '9': 'polaroid_scrapbook',
  '10': 'ocean_wave_player',
  '11': 'sahara_dunes_horizon',
  '12': 'alpine_frost_bento',
  '13': 'rainforest_notifs',
  '14': 'aurora_fjord_cinema',
  '15': 'marble_gallery_album',
  '16': 'sunset_canyon_matrix',
  '17': 'neon_rain_poster',
  '18': 'android_material_you',
  '19': 'retro_90s_arcade',
  '20': 'ios26_liquid_glass',
  '21': 'football_stadium_glass',
  '22': 'football_pitch_liquid',
};

export function getThemeById(themeId?: string): CardTheme {
  if (!themeId) return THEMES[0];
  const normalized = LEGACY_THEME_ALIASES[themeId] || themeId;
  return THEMES.find((t) => t.id === normalized) || THEMES[0];
}

export function getThemesMetadata(): ThemeMetadata[] {
  return THEMES.map(({ id, number, name, shortName, description, aspectRatio, category }) => ({
    id,
    number,
    name,
    shortName,
    description,
    aspectRatio,
    category: category || 'classic',
  }));
}

export function renderSvgToPng(svg: string, width: number, fontConfig: FontConfig): Buffer {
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

export function renderThemeCardPng(
  params: UserCardRenderParams,
  fontConfig: FontConfig,
  overrideWidth?: number
): Buffer {
  const theme = getThemeById(params.themeId);
  const svg = theme.renderSvg(params);
  const targetWidth = overrideWidth && overrideWidth > 0 ? overrideWidth : theme.renderWidth;
  return renderSvgToPng(svg, targetWidth, fontConfig);
}

/**
 * توليد صورة كتالوج واحدة تجمع مصغّرات جميع الثيمات (16:9 و 1:1) بنسبها الحقيقية
 * مع رقم كل ثيم {1} واسمه ونسبة أبعاده وإبراز الثيم المفعّل حالياً
 */
export async function renderThemesCatalogPng(
  previewParams: Partial<UserCardRenderParams> & {
    activeThemeId?: string;
    category?: 'classic' | 'enhanced' | 'all';
    title?: string;
    subtitle?: string;
  },
  fontConfig: FontConfig
): Promise<Buffer> {
  const activeThemeId = previewParams.activeThemeId
    ? getThemeById(previewParams.activeThemeId).id
    : undefined;

  const filterCat = previewParams.category || 'all';
  const targetThemes =
    filterCat === 'all'
      ? THEMES
      : THEMES.filter((t) => (t.category || 'classic') === filterCat);

  const activeCatalogThemes = targetThemes.length > 0 ? targetThemes : THEMES;

  const defaultTitle =
    filterCat === 'enhanced'
      ? 'الثيمات المحسّنة — My Card - بطاقتي'
      : filterCat === 'classic'
      ? 'الثيمات الكلاسيكية — My Card - بطاقتي'
      : 'معرض ثيمات My Card - بطاقتي';

  const defaultSubtitle =
    filterCat === 'enhanced'
      ? 'خلفيات فوتوغرافية حقيقية بتصاميم حديثة • مقاسا 16:9 و 1:1 مع تكيّف تلقائي لألوان حسابك'
      : 'اختر رقم الثيم من الأزرار بالأسفل • متوفر بمقاسي 16:9 و 1:1 وبألوان تتكيف تلقائياً مع حسابك';

  const sampleParams: UserCardRenderParams = {
    userName: previewParams.userName || 'اسم العضو',
    groupName: previewParams.groupName || 'مجموعة التفاعل',
    badgeTitle: previewParams.badgeTitle || 'عضو مميز',
    userCount: previewParams.userCount ?? 420,
    totalGroupCount: previewParams.totalGroupCount ?? 2200,
    userRank: previewParams.userRank ?? 3,
    totalMembers: previewParams.totalMembers ?? 48,
    globalCount: previewParams.globalCount ?? 1850,
    level: previewParams.level ?? 6,
    currentXp: previewParams.currentXp ?? 48,
    stepXp: previewParams.stepXp ?? 75,
    primaryColor: previewParams.primaryColor || '#38bdf8',
    secondaryColor: previewParams.secondaryColor || '#f59e0b',
    avatarBase64: previewParams.avatarBase64 || null,
    username: previewParams.username || '',
    streakDays: previewParams.streakDays ?? 14,
    bestStreak: previewParams.bestStreak ?? 27,
    dailyActivity:
      Array.isArray(previewParams.dailyActivity) && previewParams.dailyActivity.length > 0
        ? previewParams.dailyActivity
        : [
            6, 12, 9, 18, 14, 22, 16, 11, 20, 17,
            25, 14, 10, 19, 15, 24, 13, 21, 28, 16,
            12, 23, 19, 26, 17, 22, 30, 18, 25, 32,
          ],
  };

  const count = activeCatalogThemes.length;
  const cols =
    count === 10 ? 5 : count === 8 || count === 12 ? 4 : count <= 9 ? Math.min(3, Math.max(1, count)) : 4;
  const rows = Math.ceil(count / cols);

  const slotW = cols === 5 ? 490 : cols === 4 ? 560 : 640;
  const slotH = cols === 5 ? 320 : cols === 4 ? 360 : 400; // يتسع بشكل جميل لصور 16:9 و 1:1 دون أي قص
  const innerPad = 14;
  const padX = 48;
  const gapX = cols === 5 ? 24 : cols === 4 ? 28 : 36;
  const headerH = 132;
  const labelH = 62;
  const gapY = 40;
  const footerH = 64;

  const canvasW = padX * 2 + cols * slotW + (cols - 1) * gapX;
  const canvasH = headerH + rows * (labelH + slotH) + (rows - 1) * gapY + footerH;

  // توليد المصغرات الفعلية لكل ثيم بنسبة أبعاده الطبيعية
  const thumbnails = activeCatalogThemes.map((theme) => {
    const svg = theme.renderSvg({ ...sampleParams, themeId: theme.id });
    const maxW = slotW - innerPad * 2;
    const maxH = slotH - innerPad * 2;
    const scale = Math.min(maxW / theme.width, maxH / theme.height);
    const drawW = Math.round(theme.width * scale);
    const drawH = Math.round(theme.height * scale);
    return {
      theme,
      drawW,
      drawH,
      png: renderSvgToPng(svg, drawW, fontConfig),
    };
  });

  const labelsAndFramesSvg = thumbnails
    .map(({ theme }, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = padX + col * (slotW + gapX);
      const y = headerH + row * (labelH + slotH + gapY);
      const isActive = Boolean(activeThemeId && theme.id === activeThemeId);
      const borderColor = isActive ? '#22c55e' : 'rgba(255,255,255,0.14)';
      const badgeBg = isActive ? '#22c55e' : (sampleParams.primaryColor || '#38bdf8');
      const badgeText = isActive ? '#052e16' : '#080b12';

      return `
        <g>
          <!-- شريط العنوان فوق كل ثيم -->
          <rect x="${x}" y="${y + 4}" width="${slotW}" height="50" rx="13"
                fill="rgba(255,255,255,0.045)" stroke="${isActive ? '#22c55e' : 'rgba(255,255,255,0.1)'}" stroke-width="${isActive ? '2' : '1'}"/>
          <rect x="${x + 10}" y="${y + 11}" width="66" height="36" rx="9" fill="${badgeBg}"/>
          <text x="${x + 43}" y="${y + 36}" text-anchor="middle" font-family="Cairo" font-size="18" font-weight="900" fill="${badgeText}">{ ${theme.number} }</text>

          <rect x="${x + 84}" y="${y + 14}" width="52" height="30" rx="7" fill="rgba(255,255,255,0.08)"/>
          <text x="${x + 110}" y="${y + 35}" text-anchor="middle" font-family="Cairo" font-size="13" font-weight="800" fill="#cbd5e1">${theme.aspectRatio}</text>

          ${
            isActive
              ? `<rect x="${x + 144}" y="${y + 14}" width="94" height="30" rx="7" fill="rgba(34,197,94,0.18)" stroke="#22c55e" stroke-width="1"/>
                 <text x="${x + 191}" y="${y + 35}" text-anchor="middle" font-family="Cairo" font-size="13" font-weight="800" fill="#4ade80">مفعّل الآن</text>`
              : ''
          }

          <text x="${x + slotW - 16}" y="${y + 36}" text-anchor="end" font-family="Cairo" font-size="${cols === 5 ? '16' : cols === 4 ? '19' : '21'}" font-weight="900" fill="#f8fafc">${escapeXml(theme.name)}</text>

          <!-- منصة العرض الزجاجية الداكنة للثيم (تحافظ على أبعاد 16:9 و 1:1) -->
          <rect x="${x}" y="${y + labelH}" width="${slotW}" height="${slotH}" rx="18"
                fill="rgba(255,255,255,0.03)" stroke="${borderColor}" stroke-width="${isActive ? '3.5' : '1.4'}"/>
        </g>
      `;
    })
    .join('\n');

  const catalogBgSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${canvasW}" height="${canvasH}" viewBox="0 0 ${canvasW} ${canvasH}">
  <defs>
    <linearGradient id="catBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#070a10"/>
      <stop offset="50%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#07090e"/>
    </linearGradient>
    <radialGradient id="catGlow" cx="50%" cy="0%" r="70%">
      <stop offset="0%" stop-color="${sampleParams.primaryColor}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${sampleParams.primaryColor}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="catGrid" width="44" height="44" patternUnits="userSpaceOnUse">
      <path d="M44 0H0V44" fill="none" stroke="rgba(255,255,255,0.024)" stroke-width="1"/>
    </pattern>
  </defs>

  <rect width="${canvasW}" height="${canvasH}" fill="url(#catBg)"/>
  <rect width="${canvasW}" height="${canvasH}" fill="url(#catGlow)"/>
  <rect width="${canvasW}" height="${canvasH}" fill="url(#catGrid)"/>

  <text x="${canvasW / 2}" y="60" text-anchor="middle" font-family="Cairo" font-size="40" font-weight="900" fill="#f8fafc">${escapeXml(previewParams.title || defaultTitle)}</text>
  <text x="${canvasW / 2}" y="98" text-anchor="middle" font-family="Cairo" font-size="19" font-weight="700" fill="#94a3b8">${escapeXml(previewParams.subtitle || defaultSubtitle)}</text>

  ${labelsAndFramesSvg}

  <text x="${canvasW / 2}" y="${canvasH - 22}" text-anchor="middle" font-family="Cairo" font-size="16" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="1.5">Activity Tracker bot</text>
</svg>
  `;

  const basePng = renderSvgToPng(catalogBgSvg, canvasW, fontConfig);

  const composites: OverlayOptions[] = [];
  for (let idx = 0; idx < thumbnails.length; idx++) {
    const { drawW, drawH, png } = thumbnails[idx];
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const slotX = padX + col * (slotW + gapX);
    const slotY = headerH + row * (labelH + slotH + gapY) + labelH;

    // توسيط المصغرة داخل منصة العرض مع الحفاظ على نسبتها الطبيعية
    const left = slotX + Math.round((slotW - drawW) / 2);
    const top = slotY + Math.round((slotH - drawH) / 2);

    const mask = Buffer.from(
      `<svg width="${drawW}" height="${drawH}"><rect width="${drawW}" height="${drawH}" rx="12" fill="#fff"/></svg>`
    );
    const roundedThumb = await sharp(png)
      .resize(drawW, drawH, { fit: 'fill' })
      .composite([{ input: mask, blend: 'dest-in' }])
      .png()
      .toBuffer();

    composites.push({ input: roundedThumb, left, top });
  }

  return sharp(basePng).composite(composites).png().toBuffer();
}

export type { UserCardRenderParams, FontConfig, CardTheme, ThemeMetadata };
