import type { CardTheme, UserCardRenderParams } from './types.ts';
import {
  CARD_TITLE,
  EMOJI_FONT_STACK,
  SVG_ICONS_TL as SVG_ICONS,
  WATERMARK_TEXT,
  computeCardMetrics,
  ensureReadableAccent,
  formatCompactNumber,
  lightenColor,
  mixColors,
} from './helpers.ts';
import { loadThemePhotoDataUri, renderPhotoAvatar } from './photo_loader.ts';

export const auroraFjordCinemaTheme: CardTheme = {
  id: 'aurora_fjord_cinema',
  number: 14,
  name: 'شفق الفجورد',
  shortName: 'شفق الفجورد',
  description: 'إطار سينمائي عريض فوق صورة شفق قطبي حقيقية فوق الفجورد مع شريط تقدم سفلي دقيق',
  aspectRatio: '16:9',
  category: 'enhanced',
  width: 1280,
  height: 720,
  renderWidth: 2560,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);
    const pBright = lightenColor(p, 0.35);
    const sBright = lightenColor(s, 0.32);
    const bgUri = loadThemePhotoDataUri('aurora_fjord.jpg');

    const av = renderPhotoAvatar(
      params.avatarBase64,
      584,
      198,
      112,
      't14AvClip',
      'circle',
      mixColors('#07121f', p, 0.28),
      pBright
    );

    const trackX = 110;
    const trackW = 1060;
    const knobX = trackX + Math.round((trackW * Math.max(0, Math.min(100, m.xpProgress))) / 100);

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="t14Vignette" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#050810" stop-opacity="0.52"/>
      <stop offset="45%" stop-color="#050810" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="#050810" stop-opacity="0.62"/>
    </linearGradient>
    <linearGradient id="t14Accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${p}"/>
      <stop offset="100%" stop-color="${sBright}"/>
    </linearGradient>
    <filter id="t14TextShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="6" stdDeviation="14" flood-color="#000000" flood-opacity="0.72"/>
    </filter>
    ${av.clipDef}
  </defs>

  <rect width="1280" height="720" fill="#06090f"/>

  <!-- صورة الشفق القطبي في المنطقة السينمائية الوسطى -->
  ${bgUri ? `<image href="${bgUri}" x="0" y="96" width="1280" height="498" preserveAspectRatio="xMidYMid slice"/>` : ''}
  <rect x="0" y="96" width="1280" height="498" fill="url(#t14Vignette)"/>

  <!-- الشريط السينمائي العلوي (Letterbox Top) -->
  <rect x="0" y="0" width="1280" height="96" fill="#06080d"/>
  <line x1="0" y1="96" x2="1280" y2="96" stroke="url(#t14Accent)" stroke-opacity="0.4" stroke-width="1.5"/>

  <text x="56" y="56" font-family="Cairo" font-size="18" font-weight="900" fill="#f8fafc" letter-spacing="1.2">${CARD_TITLE}</text>

  <g transform="translate(500, 36)">
    ${SVG_ICONS.chat(pBright, 18)}
    <text x="26" y="16" font-family="Cairo" font-size="16" font-weight="900" fill="#ffffff">${formatCompactNumber(m.userCount)}</text>
    <g transform="translate(116, 0)">${SVG_ICONS.globe(pBright, 18)}</g>
    <text x="142" y="16" font-family="Cairo" font-size="16" font-weight="900" fill="#ffffff">${formatCompactNumber(m.globalCount)}</text>
    <g transform="translate(232, 0)">${SVG_ICONS.flame(sBright, 18)}</g>
    <text x="256" y="16" font-family="Cairo" font-size="16" font-weight="900" fill="${sBright}">${m.streakDays}</text>
  </g>

  <rect x="1100" y="28" width="124" height="40" rx="20" fill="url(#t14Accent)"/>
  <text x="1162" y="55" text-anchor="middle" font-family="Cairo" font-size="17" font-weight="900" fill="#050b12">#${m.userRank}</text>

  <!-- المحتوى السينمائي المتمركز -->
  <circle cx="640" cy="254" r="62" fill="rgba(6,8,13,0.65)" stroke="url(#t14Accent)" stroke-width="3.5"/>
  ${av.content}

  <g filter="url(#t14TextShadow)">
    <text x="640" y="388" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="60" font-weight="900" fill="#ffffff" letter-spacing="2">${m.userName}</text>
    <text x="640" y="428" text-anchor="middle" font-family="Cairo" font-size="20" font-weight="700" fill="${pBright}" letter-spacing="1.5">${m.usernameLabel}  •  LEVEL ${m.level}</text>
  </g>

  <rect x="470" y="454" width="340" height="36" rx="18" fill="rgba(6,8,13,0.68)" stroke="rgba(255,255,255,0.2)"/>
  <text x="640" y="478" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="14" font-weight="800" fill="#f1f5f9">${m.badgeTitle}  •  ${m.groupName}</text>

  <!-- الشريط السينمائي السفلي (Letterbox Bottom) -->
  <rect x="0" y="594" width="1280" height="126" fill="#06080d"/>
  <line x1="0" y1="594" x2="1280" y2="594" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>

  <text x="${trackX}" y="644" font-family="Cairo" font-size="14" font-weight="800" fill="#cbd5e1">${m.currentXp} XP</text>
  <text x="${trackX + trackW}" y="644" text-anchor="end" font-family="Cairo" font-size="14" font-weight="800" fill="${pBright}">${m.stepXp} XP (${m.xpProgress}%)</text>

  <rect x="${trackX}" y="656" width="${trackW}" height="6" rx="3" fill="rgba(255,255,255,0.18)"/>
  <rect x="${trackX}" y="656" width="${Math.max(8, knobX - trackX)}" height="6" rx="3" fill="url(#t14Accent)"/>
  <circle cx="${knobX}" cy="659" r="9" fill="#ffffff" stroke="${p}" stroke-width="3"/>

  <!-- العلامة المائية (50%) -->
  <text x="640" y="698" text-anchor="middle" font-family="Cairo" font-size="14" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="2">${WATERMARK_TEXT}</text>
</svg>`;
  },
};
