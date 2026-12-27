import type { CardTheme, UserCardRenderParams } from './types.ts';
import {
  CARD_TITLE,
  EMOJI_FONT_STACK,
  SVG_ICONS,
  WATERMARK_TEXT,
  computeCardMetrics,
  ensureReadableAccent,
  formatCompactNumber,
  lightenColor,
  mixColors,
} from './helpers.ts';
import { loadThemePhotoDataUri, renderPhotoAvatar } from './photo_loader.ts';

export const saharaDunesHorizonTheme: CardTheme = {
  id: 'sahara_dunes_horizon',
  number: 11,
  name: 'كثبان الصحراء',
  shortName: 'كثبان الصحراء',
  description: 'بانوراما كثبان صحراوية حقيقية عند الغسق مع منصة سفلية داكنة أنيقة وصورة دائرية بارزة',
  aspectRatio: '16:9',
  category: 'enhanced',
  width: 1280,
  height: 720,
  renderWidth: 2560,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);
    const pBright = lightenColor(p, 0.32);
    const sBright = lightenColor(s, 0.32);
    const bgUri = loadThemePhotoDataUri('sahara_dunes.jpg');

    const av = renderPhotoAvatar(
      params.avatarBase64,
      78,
      344,
      152,
      't11AvClip',
      'circle',
      mixColors('#1c1411', s, 0.22),
      sBright
    );

    const barW = 468;
    const fillW = m.xpProgress > 0 ? Math.max(10, Math.round((barW * m.xpProgress) / 100)) : 0;

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="t11TopFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#07080f" stop-opacity="0.58"/>
      <stop offset="50%" stop-color="#07080f" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#0c0b0e" stop-opacity="0.98"/>
    </linearGradient>
    <linearGradient id="t11Accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${s}"/>
      <stop offset="100%" stop-color="${pBright}"/>
    </linearGradient>
    ${av.clipDef}
  </defs>

  <rect width="1280" height="720" fill="#0c0b0e"/>
  <!-- الصورة الصحراوية تملأ النصف العلوي بسلاسة وتندمج مع المنصة الداكنة -->
  ${bgUri ? `<image href="${bgUri}" x="0" y="0" width="1280" height="472" preserveAspectRatio="xMidYMid slice"/>` : ''}
  <rect width="1280" height="472" fill="url(#t11TopFade)"/>
  <rect x="0" y="458" width="1280" height="262" fill="#0c0b0e"/>
  <line x1="0" y1="458" x2="1280" y2="458" stroke="url(#t11Accent)" stroke-opacity="0.38" stroke-width="1.5"/>

  <!-- عنوان البطاقة وشارة الرتبة فوق الكثبان -->
  <text x="64" y="54" font-family="Cairo" font-size="18" font-weight="900" fill="#f8fafc" fill-opacity="0.92" letter-spacing="1">${CARD_TITLE}</text>

  <rect x="1080" y="34" width="136" height="42" rx="21" fill="rgba(12,11,14,0.68)" stroke="${s}" stroke-opacity="0.55"/>
  <text x="1148" y="61" text-anchor="middle" font-family="Cairo" font-size="16" font-weight="900" fill="${sBright}">RANK #${m.userRank}</text>

  <!-- الصورة الرمزية الدائرية المتداخلة مع خط الأفق -->
  <circle cx="154" cy="420" r="82" fill="#0c0b0e"/>
  ${av.content}
  <circle cx="154" cy="420" r="76" fill="none" stroke="url(#t11Accent)" stroke-width="3.5"/>

  <!-- هوية المستخدم في المنصة السفلية -->
  <text x="264" y="514" font-family="${EMOJI_FONT_STACK}" font-size="38" font-weight="900" fill="#ffffff">${m.userName}</text>
  <text x="264" y="548" font-family="${EMOJI_FONT_STACK}" font-size="16" font-weight="700" fill="${sBright}">${m.badgeTitle}  •  &#x200E;${m.usernameLabel}&#x200E;</text>
  <text x="264" y="576" font-family="Cairo" font-size="14" font-weight="700" fill="#94a3b8">${m.groupName}  •  ${m.totalMembers} عضو نشط</text>

  <!-- قسم التقدم والإحصائيات على اليمين -->
  <text x="748" y="502" font-family="Cairo" font-size="13" font-weight="800" fill="#cbd5e1">LEVEL ${m.level}  →  ${m.level + 1}</text>
  <text x="${748 + barW}" y="502" text-anchor="end" font-family="Cairo" font-size="13" font-weight="800" fill="${pBright}">${m.currentXp} / ${m.stepXp} XP (${m.xpProgress}%)</text>
  <rect x="748" y="514" width="${barW}" height="12" rx="6" fill="rgba(255,255,255,0.1)"/>
  ${fillW > 0 ? `<rect x="748" y="514" width="${fillW}" height="12" rx="6" fill="url(#t11Accent)"/>` : ''}

  <!-- 3 أعمدة إحصائيات واضحة ونظيفة -->
  <g transform="translate(748, 550)">
    <text x="0" y="18" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">رسائل القروب</text>
    <text x="0" y="52" font-family="Cairo" font-size="32" font-weight="900" fill="#ffffff">${formatCompactNumber(m.userCount)}</text>
    <text x="0" y="72" font-family="Cairo" font-size="12" font-weight="700" fill="${pBright}">حصة: %${m.pct}</text>
  </g>
  <line x1="900" y1="556" x2="900" y2="622" stroke="rgba(255,255,255,0.1)"/>

  <g transform="translate(924, 550)">
    <text x="0" y="18" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">الرسائل الشاملة</text>
    <text x="0" y="52" font-family="Cairo" font-size="32" font-weight="900" fill="#ffffff">${formatCompactNumber(m.globalCount)}</text>
    <text x="0" y="72" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">كل المجموعات</text>
  </g>
  <line x1="1084" y1="556" x2="1084" y2="622" stroke="rgba(255,255,255,0.1)"/>

  <g transform="translate(1108, 550)">
    <text x="0" y="18" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">السلسلة</text>
    <g transform="translate(0, 28)">${SVG_ICONS.flame(sBright, 24)}</g>
    <text x="30" y="52" font-family="Cairo" font-size="32" font-weight="900" fill="${sBright}">${m.streakDays}</text>
    <text x="0" y="72" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">أعلى: ${m.bestStreak}</text>
  </g>

  <!-- العلامة المائية (50%) -->
  <text x="640" y="688" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="2">${WATERMARK_TEXT}</text>
</svg>`;
  },
};
