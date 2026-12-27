import type { CardTheme, UserCardRenderParams } from './types.ts';
import {
  CARD_TITLE,
  EMOJI_FONT_STACK,
  SVG_ICONS_TL,
  WATERMARK_TEXT,
  computeCardMetrics,
  ensureReadableAccent,
  formatCompactNumber,
  lightenColor,
  mixColors,
} from './helpers.ts';
import { loadThemePhotoDataUri, renderPhotoAvatar } from './photo_loader.ts';

export const footballPitchLiquidTheme: CardTheme = {
  id: 'football_pitch_liquid',
  number: 22,
  name: 'كرة المطر الزجاجية',
  shortName: 'كرة زجاجية',
  description: 'صورة فوتوغرافية مربعة لكرة القدم تحت أضواء الملعب مع بطاقة زجاجية شفافة فريدة بنمط iOS 26',
  aspectRatio: '1:1',
  category: 'enhanced',
  width: 1000,
  height: 1000,
  renderWidth: 1200,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);
    const pLight = lightenColor(p, 0.42);
    const sLight = lightenColor(s, 0.42);
    const bgPhoto = loadThemePhotoDataUri('football_ball.jpg');

    const av = renderPhotoAvatar(
      params.avatarBase64,
      412,
      152,
      176,
      't22AvatarClip',
      'rounded',
      mixColors(p, '#0a1f1e', 0.55),
      pLight,
      54
    );

    const barW = 720;
    const fillW = Math.max(0, Math.round((barW * m.xpProgress) / 100));

    // أيقونة كرة قدم متجهة
    const soccerIcon = (color: string, sz = 22) => `
      <svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="9.5" fill="${color}" fill-opacity="0.16"/>
        <polygon points="12,7 16,10 14.5,14.8 9.5,14.8 8,10" fill="${color}" fill-opacity="0.34"/>
        <path d="M12 2.5V7 M20.8 8.8L16 10 M17.6 19.6L14.5 14.8 M6.4 19.6L9.5 14.8 M3.2 8.8L8 10"/>
      </svg>`;

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">
  <defs>
    <clipPath id="t22Outer"><rect width="1000" height="1000" rx="52"/></clipPath>
    ${av.clipDef}
    <linearGradient id="t22Veil" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#030812" stop-opacity="0.54"/>
      <stop offset="48%" stop-color="#041016" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#02090c" stop-opacity="0.82"/>
    </linearGradient>
    <linearGradient id="t22Glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/>
      <stop offset="48%" stop-color="#dbeafe" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.15"/>
    </linearGradient>
    <linearGradient id="t22GlassDark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#06121b" stop-opacity="0.36"/>
      <stop offset="100%" stop-color="#040c14" stop-opacity="0.58"/>
    </linearGradient>
    <linearGradient id="t22Rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.9"/>
      <stop offset="30%" stop-color="${pLight}" stop-opacity="0.45"/>
      <stop offset="68%" stop-color="#ffffff" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${sLight}" stop-opacity="0.72"/>
    </linearGradient>
    <linearGradient id="t22Bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${pLight}"/>
      <stop offset="55%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="${sLight}"/>
    </linearGradient>
    <filter id="t22Shadow" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="18" stdDeviation="24" flood-color="#000000" flood-opacity="0.5"/>
    </filter>
  </defs>

  <g clip-path="url(#t22Outer)">
    ${
      bgPhoto
        ? `<image href="${bgPhoto}" x="0" y="0" width="1000" height="1000" preserveAspectRatio="xMidYMid slice"/>`
        : `<rect width="1000" height="1000" fill="#061510"/>`
    }
    <rect width="1000" height="1000" fill="url(#t22Veil)"/>

    <!-- كبسولة العنوان العلوية الزجاجية (Dynamic Island Style) -->
    <g filter="url(#t22Shadow)">
      <rect x="314" y="38" width="372" height="48" rx="24" fill="rgba(6,14,24,0.48)" stroke="url(#t22Rim)" stroke-width="1.4"/>
      <g transform="translate(338, 51)">${soccerIcon(pLight, 22)}</g>
      <text x="500" y="68" text-anchor="middle" font-family="Cairo" font-size="18" font-weight="800" fill="#ffffff">${CARD_TITLE}</text>
      <circle cx="654" cy="62" r="5" fill="${sLight}"/>
    </g>

    <!-- البطاقة العلوية الشفافة حول الهوية (تترك كرة القدم واضحة في الوسط!) -->
    <g filter="url(#t22Shadow)">
      <rect x="92" y="114" width="816" height="316" rx="46" fill="url(#t22GlassDark)"/>
      <rect x="92" y="114" width="816" height="316" rx="46" fill="url(#t22Glass)" stroke="url(#t22Rim)" stroke-width="2"/>
    </g>
    <!-- انعكاس ضوئي ناعم أعلى البطاقة الزجاجية -->
    <path d="M138 116 H862 C886 116 906 136 906 160 V218 C670 166 340 194 94 230 V160 C94 136 114 116 138 116 Z" fill="#ffffff" fill-opacity="0.1"/>

    <!-- كبسولتان جانبيتان أعلى البطاقة: الترتيب والمستوى -->
    <rect x="130" y="152" width="186" height="62" rx="31" fill="rgba(255,255,255,0.10)" stroke="url(#t22Rim)" stroke-width="1.2"/>
    <text x="223" y="178" text-anchor="middle" font-family="Cairo" font-size="11" font-weight="800" fill="${pLight}" letter-spacing="1.4">RANK</text>
    <text x="223" y="204" text-anchor="middle" font-family="Cairo" font-size="24" font-weight="900" fill="#ffffff">&#x200E;#${m.userRank} / ${m.totalMembers}&#x200E;</text>

    <rect x="684" y="152" width="186" height="62" rx="31" fill="rgba(255,255,255,0.10)" stroke="url(#t22Rim)" stroke-width="1.2"/>
    <text x="777" y="178" text-anchor="middle" font-family="Cairo" font-size="11" font-weight="800" fill="${sLight}" letter-spacing="1.4">LEVEL</text>
    <text x="777" y="204" text-anchor="middle" font-family="Cairo" font-size="24" font-weight="900" fill="#ffffff">${String(m.level).padStart(2, '0')}</text>

    <!-- الصورة الرمزية بحواف Squircle iOS -->
    <rect x="404" y="144" width="192" height="192" rx="60" fill="rgba(255,255,255,0.12)" stroke="url(#t22Rim)" stroke-width="3.5"/>
    ${av.content}

    <!-- الاسم واليوزر -->
    <text x="500" y="376" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="44" font-weight="900" fill="#ffffff">${m.userName}</text>
    <text x="500" y="408" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="17" font-weight="700" fill="${pLight}">${m.badgeTitle}  •  &#x200E;${m.usernameLabel}&#x200E;</text>

    <!-- شارة المجموعة الزجاجية الصغيرة أعلى الكرة دون حجبها -->
    <rect x="356" y="438" width="288" height="32" rx="16" fill="rgba(6,16,24,0.48)" stroke="rgba(255,255,255,0.28)" stroke-width="1"/>
    <text x="500" y="460" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="13" font-weight="700" fill="#ffffff">${m.groupName}</text>

    <!-- منطقة مفتوحة بالمنتصف (y: 495–650) لتظهر كرة القدم المبتلة بالكامل بجمالها -->

    <!-- شريط الإحصائيات الزجاجي الشفاف السفلي (Floating Liquid Dock) -->
    <g filter="url(#t22Shadow)">
      <rect x="84" y="668" width="832" height="252" rx="44" fill="url(#t22GlassDark)"/>
      <rect x="84" y="668" width="832" height="252" rx="44" fill="url(#t22Glass)" stroke="url(#t22Rim)" stroke-width="2"/>
    </g>

    <!-- صف الإحصائيات الأربعة داخل كبسولات شفافة ناعمة -->
    <!-- 1: رسائل القروب -->
    <rect x="114" y="698" width="180" height="114" rx="28" fill="rgba(255,255,255,0.09)" stroke="rgba(255,255,255,0.24)" stroke-width="1.2"/>
    <g transform="translate(132, 718)">${SVG_ICONS_TL.chat(pLight, 22)}</g>
    <text x="276" y="734" text-anchor="end" font-family="Cairo" font-size="12" font-weight="700" fill="rgba(255,255,255,0.8)">القروب</text>
    <text x="204" y="778" text-anchor="middle" font-family="Cairo" font-size="34" font-weight="900" fill="#ffffff">${formatCompactNumber(m.userCount)}</text>
    <text x="204" y="800" text-anchor="middle" font-family="Cairo" font-size="11" font-weight="800" fill="${pLight}">حصة: %${m.pct}</text>

    <!-- 2: الرسائل الشاملة -->
    <rect x="312" y="698" width="180" height="114" rx="28" fill="rgba(255,255,255,0.09)" stroke="rgba(255,255,255,0.24)" stroke-width="1.2"/>
    <g transform="translate(330, 718)">${SVG_ICONS_TL.globe(sLight, 22)}</g>
    <text x="474" y="734" text-anchor="end" font-family="Cairo" font-size="12" font-weight="700" fill="rgba(255,255,255,0.8)">الشامل</text>
    <text x="402" y="778" text-anchor="middle" font-family="Cairo" font-size="34" font-weight="900" fill="#ffffff">${formatCompactNumber(m.globalCount)}</text>
    <text x="402" y="800" text-anchor="middle" font-family="Cairo" font-size="11" font-weight="700" fill="rgba(255,255,255,0.75)">كل المجموعات</text>

    <!-- 3: السلسلة -->
    <rect x="510" y="698" width="180" height="114" rx="28" fill="rgba(255,255,255,0.09)" stroke="rgba(255,255,255,0.24)" stroke-width="1.2"/>
    <g transform="translate(528, 718)">${SVG_ICONS_TL.flame(sLight, 22)}</g>
    <text x="672" y="734" text-anchor="end" font-family="Cairo" font-size="12" font-weight="700" fill="rgba(255,255,255,0.8)">السلسلة</text>
    <text x="600" y="778" text-anchor="middle" font-family="Cairo" font-size="34" font-weight="900" fill="${sLight}">${m.streakDays}</text>
    <text x="600" y="800" text-anchor="middle" font-family="Cairo" font-size="11" font-weight="700" fill="rgba(255,255,255,0.75)">يوم متواصل</text>

    <!-- 4: أفضل سلسلة -->
    <rect x="708" y="698" width="180" height="114" rx="28" fill="rgba(255,255,255,0.09)" stroke="rgba(255,255,255,0.24)" stroke-width="1.2"/>
    <g transform="translate(726, 718)">${SVG_ICONS_TL.trendingUp(pLight, 22)}</g>
    <text x="870" y="734" text-anchor="end" font-family="Cairo" font-size="12" font-weight="700" fill="rgba(255,255,255,0.8)">الأفضل</text>
    <text x="798" y="778" text-anchor="middle" font-family="Cairo" font-size="34" font-weight="900" fill="#ffffff">${m.bestStreak}</text>
    <text x="798" y="800" text-anchor="middle" font-family="Cairo" font-size="11" font-weight="700" fill="${pLight}">أعلى رقم</text>

    <!-- شريط XP السائل أسفل الإحصائيات -->
    <text x="140" y="852" font-family="Cairo" font-size="13" font-weight="800" fill="rgba(255,255,255,0.88)">&#x200E;${m.currentXp} / ${m.stepXp} XP&#x200E;</text>
    <text x="860" y="852" text-anchor="end" font-family="Cairo" font-size="13" font-weight="900" fill="${pLight}">&#x200E;LVL ${m.nextLevel} • ${m.xpProgress}%&#x200E;</text>
    <rect x="140" y="866" width="${barW}" height="18" rx="9" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.24)" stroke-width="1"/>
    ${fillW > 0 ? `<rect x="140" y="866" width="${Math.max(18, fillW)}" height="18" rx="9" fill="url(#t22Bar)"/>` : ''}
    <circle cx="${140 + Math.max(11, Math.min(barW - 11, fillW))}" cy="875" r="11" fill="#ffffff" stroke="${pLight}" stroke-width="2.5"/>

    <!-- العلامة المائية -->
    <text x="500" y="964" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="1.6">${WATERMARK_TEXT}</text>
    <rect x="1.5" y="1.5" width="997" height="997" rx="51" fill="none" stroke="url(#t22Rim)" stroke-opacity="0.5" stroke-width="2.5"/>
  </g>
</svg>
    `;
  },
};
