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

export const sunsetCanyonMatrixTheme: CardTheme = {
  id: 'sunset_canyon_matrix',
  number: 16,
  name: 'أخدود الغروب',
  shortName: 'أخدود الغروب',
  description: 'خلفية أخدود صحراوي عند الغروب مع مصفوفة نقاط الـ 30 يوماً المتوهجة ورقم السلسلة الضخم',
  aspectRatio: '16:9',
  category: 'enhanced',
  width: 1280,
  height: 720,
  renderWidth: 2560,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);
    const pBright = lightenColor(p, 0.36);
    const sBright = lightenColor(s, 0.34);
    const bgUri = loadThemePhotoDataUri('sunset_canyon.jpg');

    const av = renderPhotoAvatar(
      params.avatarBase64,
      100,
      138,
      78,
      't16AvClip',
      'circle',
      mixColors('#22130c', s, 0.28),
      sBright
    );

    // مصفوفة 30 يوماً (5 صفوف × 6 أعمدة) تعكس النشاط الحقيقي للمستخدم
    const act = m.dailyActivity;
    const maxAct = Math.max(1, ...act);
    const dotSize = 42;
    const dotGap = 12;
    const gridX = 816;
    const gridY = 216;
    const dotsSvg = Array.from({ length: 30 }, (_, idx) => {
      const col = idx % 6;
      const row = Math.floor(idx / 6);
      const val = act[idx] || 0;
      const intensity = val / maxAct;
      const dx = gridX + col * (dotSize + dotGap);
      const dy = gridY + row * (dotSize + dotGap);
      const fill =
        val <= 0
          ? 'rgba(255,255,255,0.09)'
          : intensity > 0.72
            ? sBright
            : intensity > 0.38
              ? s
              : p;
      const opacity = val <= 0 ? 1 : 0.38 + intensity * 0.62;
      return `<rect x="${dx}" y="${dy}" width="${dotSize}" height="${dotSize}" rx="10" fill="${fill}" fill-opacity="${opacity.toFixed(2)}"/>`;
    }).join('');

    const barW = 594;
    const fillW = m.xpProgress > 0 ? Math.max(10, Math.round((barW * m.xpProgress) / 100)) : 0;

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="t16Shade" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0%" stop-color="#0f0906" stop-opacity="0.88"/>
      <stop offset="56%" stop-color="#110a07" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#0b0605" stop-opacity="0.54"/>
    </linearGradient>
    <linearGradient id="t16Accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${s}"/>
      <stop offset="100%" stop-color="${pBright}"/>
    </linearGradient>
    ${av.clipDef}
  </defs>

  <rect width="1280" height="720" fill="#120b08"/>
  ${bgUri ? `<image href="${bgUri}" x="0" y="0" width="1280" height="720" preserveAspectRatio="xMidYMid slice"/>` : ''}
  <rect width="1280" height="720" fill="url(#t16Shade)"/>

  <!-- الترويسة -->
  <text x="100" y="64" font-family="Cairo" font-size="18" font-weight="900" fill="#f8fafc" letter-spacing="1">${CARD_TITLE}</text>
  <text x="1180" y="64" text-anchor="end" font-family="Cairo" font-size="14" font-weight="700" fill="${sBright}">${m.groupName}</text>

  <!-- اللوحة اليسرى الداكنة الشفافة: الهوية + السلسلة + الإحصائيات -->
  <rect x="64" y="102" width="668" height="528" rx="30" fill="rgba(16,10,8,0.72)" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>

  ${av.content}
  <circle cx="139" cy="177" r="39" fill="none" stroke="url(#t16Accent)" stroke-width="2.5"/>
  <text x="200" y="170" font-family="${EMOJI_FONT_STACK}" font-size="32" font-weight="900" fill="#ffffff">${m.userName}</text>
  <text x="200" y="202" font-family="${EMOJI_FONT_STACK}" font-size="15" font-weight="700" fill="${sBright}">${m.badgeTitle}  •  &#x200E;${m.usernameLabel}&#x200E;</text>

  <!-- رقم السلسلة الضخم -->
  <g transform="translate(100, 250)">
    <g transform="translate(0, 62)">${SVG_ICONS.flame(sBright, 42)}</g>
    <text x="56" y="114" font-family="Cairo" font-size="112" font-weight="900" fill="${sBright}">${m.streakDays}</text>
    <text x="58" y="148" font-family="Cairo" font-size="16" font-weight="800" fill="#cbd5e1" letter-spacing="2">DAY STREAK</text>
    <text x="58" y="172" font-family="Cairo" font-size="13" font-weight="700" fill="#94a3b8">أفضل سلسلة: ${m.bestStreak} يوم</text>
  </g>

  <!-- الإحصائيات الثلاثة يساراً -->
  <g transform="translate(410, 286)">
    <text x="0" y="16" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">الترتيب</text>
    <text x="0" y="54" font-family="Cairo" font-size="36" font-weight="900" fill="${pBright}">#${m.userRank}</text>

    <text x="148" y="16" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">المستوى</text>
    <text x="148" y="54" font-family="Cairo" font-size="36" font-weight="900" fill="#ffffff">LVL ${m.level}</text>

    <text x="0" y="102" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">رسائل القروب</text>
    <text x="0" y="140" font-family="Cairo" font-size="34" font-weight="900" fill="#ffffff">${formatCompactNumber(m.userCount)}</text>

    <text x="148" y="102" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">الشامل</text>
    <text x="148" y="140" font-family="Cairo" font-size="34" font-weight="900" fill="${sBright}">${formatCompactNumber(m.globalCount)}</text>
  </g>

  <!-- شريط XP -->
  <text x="100" y="534" font-family="Cairo" font-size="14" font-weight="800" fill="#cbd5e1">LEVEL ${m.level}  →  ${m.level + 1}</text>
  <text x="${100 + barW}" y="534" text-anchor="end" font-family="Cairo" font-size="14" font-weight="800" fill="${sBright}">${m.currentXp} / ${m.stepXp} XP (${m.xpProgress}%)</text>
  <rect x="100" y="548" width="${barW}" height="12" rx="6" fill="rgba(255,255,255,0.12)"/>
  ${fillW > 0 ? `<rect x="100" y="548" width="${fillW}" height="12" rx="6" fill="url(#t16Accent)"/>` : ''}
  <text x="100" y="592" font-family="Cairo" font-size="13" font-weight="700" fill="#94a3b8">حصة التفاعل اليوم: %${m.pct}  •  من أصل ${m.totalMembers} عضو</text>

  <!-- اللوحة اليمنى: مصفوفة الـ 30 يوماً الحرارية -->
  <rect x="768" y="102" width="448" height="528" rx="30" fill="rgba(16,10,8,0.68)" stroke="${s}" stroke-opacity="0.34" stroke-width="1.5"/>
  <text x="992" y="158" text-anchor="middle" font-family="Cairo" font-size="20" font-weight="900" fill="#ffffff">نشاط آخر 30 يوماً</text>
  <text x="992" y="186" text-anchor="middle" font-family="Cairo" font-size="13" font-weight="700" fill="#cbd5e1">كثافة تفاعلك اليومي بالألوان</text>
  ${dotsSvg}

  <text x="816" y="532" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">الأقل</text>
  <rect x="858" y="520" width="16" height="16" rx="4" fill="rgba(255,255,255,0.1)"/>
  <rect x="880" y="520" width="16" height="16" rx="4" fill="${p}" fill-opacity="0.55"/>
  <rect x="902" y="520" width="16" height="16" rx="4" fill="${s}" fill-opacity="0.8"/>
  <rect x="924" y="520" width="16" height="16" rx="4" fill="${sBright}"/>
  <text x="952" y="532" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">الأعلى</text>
  <text x="1168" y="532" text-anchor="end" font-family="Cairo" font-size="13" font-weight="800" fill="${sBright}">${act.filter((v) => v > 0).length} / 30 يوم</text>

  <!-- العلامة المائية (50%) -->
  <text x="640" y="684" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="2">${WATERMARK_TEXT}</text>
</svg>`;
  },
};
