import type { CardTheme, UserCardRenderParams } from './types.ts';
import {
  CARD_TITLE,
  EMOJI_FONT_STACK,
  WATERMARK_TEXT,
  computeCardMetrics,
  ensureReadableAccent,
  formatCompactNumber,
  lightenColor,
  mixColors,
} from './helpers.ts';

export const editorialMagazineTheme: CardTheme = {
  id: 'editorial_magazine',
  number: 5,
  name: 'غلاف المجلة',
  shortName: 'غلاف المجلة',
  description: 'تصميم مربع فاتح فاخر بأسلوب غلاف مجلة مطبوعة مع إطار طولي وخطوط تحريرية راقية',
  aspectRatio: '1:1',
  width: 900,
  height: 900,
  renderWidth: 2400,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const ink = '#17161a';
    const inkMuted = '#5e5b66';
    const paper = mixColors('#faf6f0', m.secondaryColor, 0.05);
    const paperWarm = mixColors('#f1ebe2', m.primaryColor, 0.06);
    const accent = ensureReadableAccent(m.primaryColor, false);
    const accent2 = ensureReadableAccent(m.secondaryColor, false);
    const softBlock = lightenColor(mixColors(accent, accent2, 0.35), 0.72);

    const barW = 796;
    const fillW = m.xpProgress > 0 ? Math.max(10, Math.round((barW * m.xpProgress) / 100)) : 0;

    const avatarSvg = params.avatarBase64
      ? `<image href="${params.avatarBase64}" x="52" y="168" width="322" height="398" preserveAspectRatio="xMidYMid slice" clip-path="url(#t5PortraitClip)" />`
      : `
        <rect x="52" y="168" width="322" height="398" fill="${mixColors('#dcd7cf', accent, 0.25)}"/>
        <circle cx="213" cy="316" r="68" fill="${accent}" fill-opacity="0.78"/>
        <path d="M98 566 Q116 426 213 426 Q310 426 328 566 Z" fill="${accent}" fill-opacity="0.78"/>
      `;

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900">
  <defs>
    <linearGradient id="t5Paper" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${paper}"/>
      <stop offset="100%" stop-color="${paperWarm}"/>
    </linearGradient>

    <linearGradient id="t5AccentBar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${accent}"/>
      <stop offset="100%" stop-color="${accent2}"/>
    </linearGradient>

    <pattern id="t5Dots" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="0.8" fill="${ink}" fill-opacity="0.06"/>
    </pattern>

    <clipPath id="t5PortraitClip">
      <rect x="52" y="168" width="322" height="398"/>
    </clipPath>
  </defs>

  <!-- خلفية ورقية عاجية فاخرة -->
  <rect width="900" height="900" fill="url(#t5Paper)"/>
  <rect width="900" height="900" fill="url(#t5Dots)"/>

  <!-- إطار تحريري خارجي رفيع -->
  <rect x="20" y="20" width="860" height="860" fill="none" stroke="${ink}" stroke-opacity="0.18" stroke-width="1.2"/>

  <!-- ترويسة المجلة (Masthead) -->
  <rect x="52" y="42" width="796" height="5" fill="${ink}"/>
  <text x="52" y="88" font-family="Cairo" font-size="36" font-weight="900" fill="${ink}" letter-spacing="0.5">${CARD_TITLE}</text>
  <text x="848" y="82" text-anchor="end" font-family="Cairo" font-size="13" font-weight="800" fill="${accent}" letter-spacing="2">ISSUE NO. ${String(m.level).padStart(2, '0')} • RANK #${m.userRank}</text>
  <line x1="52" y1="108" x2="848" y2="108" stroke="${ink}" stroke-width="1.5"/>
  <line x1="52" y1="114" x2="848" y2="114" stroke="${accent}" stroke-width="1"/>

  <!-- كتلة لونية خلف الصورة الطولية بأسلوب المجلات -->
  <rect x="72" y="188" width="322" height="398" fill="${softBlock}"/>
  <rect x="64" y="180" width="322" height="398" fill="none" stroke="${accent}" stroke-width="2"/>

  <!-- إطار الصورة الرمزية الطولي -->
  ${avatarSvg}
  <rect x="52" y="168" width="322" height="398" fill="none" stroke="${ink}" stroke-width="2"/>

  <!-- شارة صغيرة داخل الزاوية السفلية للصورة -->
  <rect x="52" y="520" width="128" height="46" fill="${ink}"/>
  <text x="116" y="541" text-anchor="middle" font-family="Cairo" font-size="10" font-weight="800" fill="${softBlock}" letter-spacing="1.5">STREAK</text>
  <text x="116" y="559" text-anchor="middle" font-family="Cairo" font-size="18" font-weight="900" fill="#ffffff">${m.streakDays} DAYS</text>

  <!-- العمود الأيمن: رقم الترتيب الضخم واسم العضو -->
  <g>
    <text x="848" y="192" text-anchor="end" font-family="Cairo" font-size="12" font-weight="800" fill="${accent}" letter-spacing="3">FEATURED MEMBER</text>

    <!-- رقم الترتيب التحريري العملاق -->
    <text x="848" y="314" text-anchor="end" font-family="Cairo" font-size="144" font-weight="900" fill="${accent}" letter-spacing="-6">#${m.userRank}</text>
    <text x="848" y="346" text-anchor="end" font-family="Cairo" font-size="15" font-weight="800" fill="${inkMuted}">من أصل ${m.totalMembers} عضو بالمجموعة</text>

    <line x1="428" y1="368" x2="848" y2="368" stroke="${ink}" stroke-opacity="0.24" stroke-width="1.2"/>

    <!-- اسم المستخدم والمجموعة واللقب -->
    <text x="848" y="422" text-anchor="end" font-family="${EMOJI_FONT_STACK}" font-size="34" font-weight="900" fill="${ink}">${m.userName}</text>
    <text x="848" y="458" text-anchor="end" font-family="${EMOJI_FONT_STACK}" font-size="16" font-weight="700" fill="${inkMuted}">${m.groupName}</text>

    <rect x="498" y="480" width="350" height="42" fill="${accent}" fill-opacity="0.12" stroke="${accent}" stroke-width="1.5"/>
    <text x="830" y="507" text-anchor="end" font-family="${EMOJI_FONT_STACK}" font-size="16" font-weight="800" fill="${accent}">${m.badgeTitle}</text>

    <text x="848" y="560" text-anchor="end" font-family="Cairo" font-size="14" font-weight="800" fill="${inkMuted}">أفضل سلسلة نشاط: ${m.bestStreak} يوم • ${m.usernameLabel}</text>
  </g>

  <!-- جدول إحصائيات صحفي من 3 أعمدة بفواصل عمودية دقيقة -->
  <line x1="52" y1="622" x2="848" y2="622" stroke="${ink}" stroke-width="2.5"/>

  <g>
    <!-- العمود 1 -->
    <text x="184" y="660" text-anchor="middle" font-family="Cairo" font-size="13" font-weight="800" fill="${inkMuted}" letter-spacing="1">رسائل المجموعة</text>
    <text x="184" y="720" text-anchor="middle" font-family="Cairo" font-size="48" font-weight="900" fill="${ink}">${formatCompactNumber(m.userCount)}</text>
    <text x="184" y="746" text-anchor="middle" font-family="Cairo" font-size="14" font-weight="800" fill="${accent}">حصة %${m.pct}</text>

    <line x1="318" y1="640" x2="318" y2="754" stroke="${ink}" stroke-opacity="0.2" stroke-width="1.2"/>

    <!-- العمود 2 -->
    <text x="450" y="660" text-anchor="middle" font-family="Cairo" font-size="13" font-weight="800" fill="${inkMuted}" letter-spacing="1">المستوى الحالي</text>
    <text x="450" y="720" text-anchor="middle" font-family="Cairo" font-size="48" font-weight="900" fill="${accent}">LVL ${m.level}</text>
    <text x="450" y="746" text-anchor="middle" font-family="Cairo" font-size="14" font-weight="800" fill="${inkMuted}">التالي: ${m.nextLevel}</text>

    <line x1="582" y1="640" x2="582" y2="754" stroke="${ink}" stroke-opacity="0.2" stroke-width="1.2"/>

    <!-- العمود 3 -->
    <text x="716" y="660" text-anchor="middle" font-family="Cairo" font-size="13" font-weight="800" fill="${inkMuted}" letter-spacing="1">الرسائل العامة</text>
    <text x="716" y="720" text-anchor="middle" font-family="Cairo" font-size="48" font-weight="900" fill="${ink}">${formatCompactNumber(m.globalCount)}</text>
    <text x="716" y="746" text-anchor="middle" font-family="Cairo" font-size="14" font-weight="800" fill="${accent2}">إجمالي مسجل</text>
  </g>

  <line x1="52" y1="768" x2="848" y2="768" stroke="${ink}" stroke-opacity="0.2" stroke-width="1.2"/>

  <!-- شريط XP التحريري النحيف -->
  <text x="52" y="796" font-family="Cairo" font-size="13" font-weight="800" fill="${ink}">XP ${m.currentXp} / ${m.stepXp}  (%${m.xpProgress})</text>
  <text x="848" y="796" text-anchor="end" font-family="Cairo" font-size="13" font-weight="800" fill="${accent}">REMAINING: ${m.remXp} XP</text>
  <rect x="52" y="808" width="${barW}" height="10" fill="${ink}" fill-opacity="0.1"/>
  ${fillW > 0 ? `<rect x="52" y="808" width="${fillW}" height="10" fill="url(#t5AccentBar)"/>` : ''}

  <!-- العلامة المائية (شفافية 50% داكنة لتناسب الخلفية الفاتحة) -->
  <text x="450" y="858" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#17161a" fill-opacity="0.5" letter-spacing="2">${WATERMARK_TEXT}</text>
</svg>
    `;
  },
};
