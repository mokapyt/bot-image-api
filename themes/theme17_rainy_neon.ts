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

export const neonRainPosterTheme: CardTheme = {
  id: 'neon_rain_poster',
  number: 17,
  name: 'مطر الليل',
  shortName: 'مطر الليل',
  description: 'ملصق مربع بخلفية نافذة مطر مضاءة بأضواء المدينة مع بطاقة زجاجية عصرية وأقراص إحصاء',
  aspectRatio: '1:1',
  category: 'enhanced',
  width: 1000,
  height: 1000,
  renderWidth: 2200,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);
    const pBright = lightenColor(p, 0.36);
    const sBright = lightenColor(s, 0.36);
    const bgUri = loadThemePhotoDataUri('rainy_neon_glass.jpg');

    const av = renderPhotoAvatar(
      params.avatarBase64,
      392,
      194,
      216,
      't17AvClip',
      'circle',
      mixColors('#0b1620', p, 0.3),
      pBright
    );

    const fillW = m.xpProgress > 0 ? Math.max(12, Math.round((1000 * m.xpProgress) / 100)) : 0;

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">
  <defs>
    <linearGradient id="t17Veil" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#05080f" stop-opacity="0.58"/>
      <stop offset="48%" stop-color="#070d16" stop-opacity="0.46"/>
      <stop offset="100%" stop-color="#04060b" stop-opacity="0.88"/>
    </linearGradient>
    <linearGradient id="t17Accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${pBright}"/>
      <stop offset="100%" stop-color="${sBright}"/>
    </linearGradient>
    <filter id="t17Shadow" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="16" stdDeviation="24" flood-color="#000000" flood-opacity="0.55"/>
    </filter>
    ${av.clipDef}
  </defs>

  <rect width="1000" height="1000" fill="#06090f"/>
  ${bgUri ? `<image href="${bgUri}" x="0" y="0" width="1000" height="1000" preserveAspectRatio="xMidYMid slice"/>` : ''}
  <rect width="1000" height="1000" fill="url(#t17Veil)"/>

  <!-- الترويسة -->
  <text x="500" y="72" text-anchor="middle" font-family="Cairo" font-size="20" font-weight="900" fill="#f8fafc" fill-opacity="0.92" letter-spacing="1.5">${CARD_TITLE}</text>

  <!-- هالة دائرية متوهجة حول الصورة المركزية -->
  <circle cx="500" cy="302" r="122" fill="rgba(6,10,18,0.52)" stroke="url(#t17Accent)" stroke-opacity="0.8" stroke-width="3.5"/>
  <circle cx="500" cy="302" r="136" fill="none" stroke="${pBright}" stroke-opacity="0.22" stroke-width="1.5" stroke-dasharray="8 8"/>
  ${av.content}

  <!-- شارة المستوى العائمة فوق حافة الصورة -->
  <rect x="424" y="400" width="152" height="38" rx="19" fill="url(#t17Accent)"/>
  <text x="500" y="425" text-anchor="middle" font-family="Cairo" font-size="16" font-weight="900" fill="#06101a">LEVEL ${m.level}</text>

  <!-- الاسم واللقب -->
  <g filter="url(#t17Shadow)">
    <text x="500" y="516" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="52" font-weight="900" fill="#ffffff">${m.userName}</text>
  </g>
  <text x="500" y="556" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="19" font-weight="700" fill="${pBright}">${m.badgeTitle}  •  &#x200E;${m.usernameLabel}&#x200E;</text>
  <text x="500" y="586" text-anchor="middle" font-family="Cairo" font-size="16" font-weight="700" fill="#cbd5e1">${m.groupName}</text>

  <!-- صف الأقراص الزجاجية الأربعة -->
  <g transform="translate(68, 636)">
    <rect x="0" y="0" width="204" height="118" rx="26" fill="rgba(10,16,28,0.72)" stroke="${p}" stroke-opacity="0.45" stroke-width="1.5"/>
    <text x="102" y="38" text-anchor="middle" font-family="Cairo" font-size="13" font-weight="700" fill="#94a3b8">الرتبة</text>
    <text x="102" y="84" text-anchor="middle" font-family="Cairo" font-size="40" font-weight="900" fill="#ffffff">#${m.userRank}</text>
    <text x="102" y="106" text-anchor="middle" font-family="Cairo" font-size="11" font-weight="700" fill="${pBright}">من ${m.totalMembers}</text>

    <rect x="220" y="0" width="204" height="118" rx="26" fill="rgba(10,16,28,0.72)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
    <text x="322" y="38" text-anchor="middle" font-family="Cairo" font-size="13" font-weight="700" fill="#94a3b8">القروب</text>
    <text x="322" y="84" text-anchor="middle" font-family="Cairo" font-size="38" font-weight="900" fill="#ffffff">${formatCompactNumber(m.userCount)}</text>
    <text x="322" y="106" text-anchor="middle" font-family="Cairo" font-size="11" font-weight="700" fill="#cbd5e1">حصة: %${m.pct}</text>

    <rect x="440" y="0" width="204" height="118" rx="26" fill="rgba(10,16,28,0.72)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
    <text x="542" y="38" text-anchor="middle" font-family="Cairo" font-size="13" font-weight="700" fill="#94a3b8">الشامل</text>
    <text x="542" y="84" text-anchor="middle" font-family="Cairo" font-size="38" font-weight="900" fill="${sBright}">${formatCompactNumber(m.globalCount)}</text>
    <text x="542" y="106" text-anchor="middle" font-family="Cairo" font-size="11" font-weight="700" fill="#cbd5e1">كل المجموعات</text>

    <rect x="660" y="0" width="204" height="118" rx="26" fill="rgba(10,16,28,0.72)" stroke="${s}" stroke-opacity="0.45" stroke-width="1.5"/>
    <text x="762" y="38" text-anchor="middle" font-family="Cairo" font-size="13" font-weight="700" fill="#94a3b8">السلسلة</text>
    <g transform="translate(716, 54)">${SVG_ICONS.flame(sBright, 26)}</g>
    <text x="766" y="84" text-anchor="middle" font-family="Cairo" font-size="38" font-weight="900" fill="${sBright}">${m.streakDays}</text>
    <text x="762" y="106" text-anchor="middle" font-family="Cairo" font-size="11" font-weight="700" fill="#cbd5e1">أفضل: ${m.bestStreak}</text>
  </g>

  <!-- معلومات XP -->
  <text x="68" y="828" font-family="Cairo" font-size="15" font-weight="800" fill="#cbd5e1">${m.currentXp} / ${m.stepXp} XP</text>
  <text x="932" y="828" text-anchor="end" font-family="Cairo" font-size="15" font-weight="800" fill="${pBright}">${m.xpProgress}% إلى المستوى ${m.level + 1}</text>

  <!-- العلامة المائية (50%) -->
  <text x="500" y="924" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="2">${WATERMARK_TEXT}</text>

  <!-- شريط التقدم العريض الممتد على كامل الحافة السفلية -->
  <rect x="0" y="986" width="1000" height="14" fill="rgba(255,255,255,0.12)"/>
  ${fillW > 0 ? `<rect x="0" y="986" width="${fillW}" height="14" fill="url(#t17Accent)"/>` : ''}
</svg>`;
  },
};
