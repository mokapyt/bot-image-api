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

export const footballStadiumGlassTheme: CardTheme = {
  id: 'football_stadium_glass',
  number: 21,
  name: 'ليلة الملعب الزجاجية',
  shortName: 'ملعب زجاجي',
  description: 'خلفية استاد كرة قدم ليلي حقيقية مع واجهة زجاجية شفافة فريدة بأسلوب iOS 26 Liquid Glass',
  aspectRatio: '16:9',
  category: 'enhanced',
  width: 1280,
  height: 720,
  renderWidth: 1600,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);
    const pLight = lightenColor(p, 0.4);
    const sLight = lightenColor(s, 0.4);
    const bgPhoto = loadThemePhotoDataUri('football_stadium.jpg');

    const av = renderPhotoAvatar(
      params.avatarBase64,
      118,
      198,
      146,
      't21AvatarClip',
      'circle',
      mixColors(p, '#0a1f1b', 0.55),
      pLight,
      73
    );

    const barW = 700;
    const fillW = Math.max(0, Math.round((barW * m.xpProgress) / 100));

    // أيقونة كرة قدم متجهة نظيفة (بدون إيموجي)
    const soccerIcon = (color: string, sz = 22) => `
      <svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="9.5" fill="${color}" fill-opacity="0.14"/>
        <polygon points="12,7 16,10 14.5,14.8 9.5,14.8 8,10" fill="${color}" fill-opacity="0.32"/>
        <path d="M12 2.5V7 M20.8 8.8L16 10 M17.6 19.6L14.5 14.8 M6.4 19.6L9.5 14.8 M3.2 8.8L8 10"/>
      </svg>`;

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <clipPath id="t21Outer"><rect width="1280" height="720" rx="44"/></clipPath>
    ${av.clipDef}
    <linearGradient id="t21Vignette" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#030711" stop-opacity="0.58"/>
      <stop offset="48%" stop-color="#041016" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#02080a" stop-opacity="0.78"/>
    </linearGradient>
    <linearGradient id="t21Tint" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p}" stop-opacity="0.18"/>
      <stop offset="50%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="${s}" stop-opacity="0.16"/>
    </linearGradient>
    <linearGradient id="t21Glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/>
      <stop offset="42%" stop-color="#e2f2ff" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.14"/>
    </linearGradient>
    <linearGradient id="t21GlassDark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#06121b" stop-opacity="0.46"/>
      <stop offset="100%" stop-color="#030a0f" stop-opacity="0.62"/>
    </linearGradient>
    <linearGradient id="t21Rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.86"/>
      <stop offset="32%" stop-color="${pLight}" stop-opacity="0.42"/>
      <stop offset="68%" stop-color="#ffffff" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="${sLight}" stop-opacity="0.68"/>
    </linearGradient>
    <linearGradient id="t21Progress" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${pLight}"/>
      <stop offset="60%" stop-color="#ffffff" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${sLight}"/>
    </linearGradient>
    <filter id="t21Shadow" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="16" stdDeviation="24" flood-color="#000000" flood-opacity="0.52"/>
    </filter>
  </defs>

  <g clip-path="url(#t21Outer)">
    ${
      bgPhoto
        ? `<image href="${bgPhoto}" x="0" y="0" width="1280" height="720" preserveAspectRatio="xMidYMid slice"/>`
        : `<rect width="1280" height="720" fill="#061510"/>`
    }
    <rect width="1280" height="720" fill="url(#t21Vignette)"/>
    <rect width="1280" height="720" fill="url(#t21Tint)"/>

    <!-- كبسولة علوية شفافة بطراز Matchday Liquid Glass -->
    <g filter="url(#t21Shadow)">
      <rect x="52" y="28" width="268" height="44" rx="22" fill="url(#t21GlassDark)" stroke="url(#t21Rim)" stroke-width="1.3"/>
      <g transform="translate(68, 39)">${soccerIcon(pLight, 22)}</g>
      <text x="102" y="56" font-family="Cairo" font-size="16" font-weight="800" fill="#ffffff">${CARD_TITLE}</text>

      <!-- كبسولة المجموعة والنتيجة / الترتيب -->
      <rect x="944" y="28" width="284" height="44" rx="22" fill="url(#t21GlassDark)" stroke="url(#t21Rim)" stroke-width="1.3"/>
      <circle cx="968" cy="50" r="5" fill="#22c55e"/>
      <text x="984" y="56" font-family="${EMOJI_FONT_STACK}" font-size="14" font-weight="700" fill="#f8fafc">${m.groupName}</text>
      <rect x="1150" y="34" width="70" height="32" rx="16" fill="${p}" fill-opacity="0.28" stroke="${pLight}" stroke-opacity="0.55" stroke-width="1"/>
      <text x="1185" y="56" text-anchor="middle" font-family="Cairo" font-size="14" font-weight="900" fill="#ffffff">&#x200E;#${m.userRank}&#x200E;</text>
    </g>

    <!-- البطاقة العائمة الشفافة الرئيسية (Ultra-Transparent Liquid Glass) -->
    <g filter="url(#t21Shadow)">
      <rect x="64" y="128" width="1152" height="476" rx="44" fill="url(#t21GlassDark)"/>
      <rect x="64" y="128" width="1152" height="476" rx="44" fill="url(#t21Glass)" stroke="url(#t21Rim)" stroke-width="2"/>
    </g>
    <!-- انعكاس ضوء الاستاد أعلى لوح الزجاج -->
    <path d="M108 130 H1172 C1196 130 1214 148 1214 172 V240 C930 182 390 218 66 254 V172 C66 148 84 130 108 130 Z" fill="#ffffff" fill-opacity="0.09"/>

    <!-- خطوط تكتيكية هندسية خافتة جداً داخل الزجاج (وسط الملعب) -->
    <g opacity="0.08" stroke="#ffffff" stroke-width="1.5" fill="none">
      <line x1="336" y1="158" x2="336" y2="574"/>
      <circle cx="336" cy="366" r="68"/>
      <circle cx="336" cy="366" r="4" fill="#ffffff"/>
    </g>

    <!-- صورة اللاعب الدائرية بحلقة مزدوجة شفافة -->
    <circle cx="191" cy="271" r="84" fill="rgba(255,255,255,0.08)" stroke="url(#t21Rim)" stroke-width="3.5"/>
    <circle cx="191" cy="271" r="95" fill="none" stroke="${pLight}" stroke-opacity="0.28" stroke-width="1.4" stroke-dasharray="10 8"/>
    ${av.content}

    <!-- شارة التقييم / المستوى (Player OVR Badge) -->
    <rect x="122" y="388" width="138" height="86" rx="26" fill="rgba(4,12,20,0.48)" stroke="url(#t21Rim)" stroke-width="1.5"/>
    <text x="191" y="418" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="800" fill="${pLight}" letter-spacing="1.6">LEVEL</text>
    <text x="191" y="460" text-anchor="middle" font-family="Cairo" font-size="40" font-weight="900" fill="#ffffff">${String(m.level).padStart(2, '0')}</text>

    <!-- شارة المركز أسفل المستوى -->
    <rect x="122" y="492" width="138" height="44" rx="22" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.28)" stroke-width="1.1"/>
    <text x="191" y="520" text-anchor="middle" font-family="Cairo" font-size="14" font-weight="800" fill="${sLight}">&#x200E;RANK #${m.userRank} / ${m.totalMembers}&#x200E;</text>

    <!-- تفاصيل الهوية يمين الفاصل الزجاجي -->
    <text x="380" y="232" font-family="${EMOJI_FONT_STACK}" font-size="46" font-weight="900" fill="#ffffff">${m.userName}</text>
    <text x="380" y="268" font-family="${EMOJI_FONT_STACK}" font-size="17" font-weight="700" fill="${pLight}">${m.badgeTitle}  •  &#x200E;${m.usernameLabel}&#x200E;</text>

    <!-- شارة حالة شفافة على اليمين -->
    <rect x="1010" y="196" width="160" height="58" rx="22" fill="rgba(255,255,255,0.10)" stroke="url(#t21Rim)" stroke-width="1.2"/>
    <g transform="translate(1030, 213)">${SVG_ICONS_TL.flame(sLight, 22)}</g>
    <text x="1062" y="232" font-family="Cairo" font-size="22" font-weight="900" fill="#ffffff">${m.streakDays}</text>
    <text x="1152" y="231" text-anchor="end" font-family="Cairo" font-size="12" font-weight="700" fill="rgba(255,255,255,0.8)">يوم سلسلة</text>

    <!-- كبسولات الإحصائيات الشفافة الثلاث (Floating Matchday Glass Tiles) -->
    <!-- بطاقة 1 -->
    <rect x="380" y="308" width="248" height="148" rx="30" fill="rgba(255,255,255,0.09)" stroke="url(#t21Rim)" stroke-width="1.3"/>
    <g transform="translate(404, 332)">${SVG_ICONS_TL.chat(pLight, 26)}</g>
    <text x="604" y="352" text-anchor="end" font-family="Cairo" font-size="12" font-weight="800" fill="${pLight}">حصة: %${m.pct}</text>
    <text x="406" y="406" font-family="Cairo" font-size="40" font-weight="900" fill="#ffffff">${formatCompactNumber(m.userCount)}</text>
    <text x="406" y="434" font-family="Cairo" font-size="13" font-weight="700" fill="rgba(255,255,255,0.8)">رسائل المجموعة</text>

    <!-- بطاقة 2 -->
    <rect x="651" y="308" width="248" height="148" rx="30" fill="rgba(255,255,255,0.09)" stroke="url(#t21Rim)" stroke-width="1.3"/>
    <g transform="translate(675, 332)">${SVG_ICONS_TL.globe(sLight, 26)}</g>
    <text x="875" y="352" text-anchor="end" font-family="Cairo" font-size="12" font-weight="700" fill="rgba(255,255,255,0.75)">GLOBAL</text>
    <text x="677" y="406" font-family="Cairo" font-size="40" font-weight="900" fill="#ffffff">${formatCompactNumber(m.globalCount)}</text>
    <text x="677" y="434" font-family="Cairo" font-size="13" font-weight="700" fill="rgba(255,255,255,0.8)">الرسائل الشاملة</text>

    <!-- بطاقة 3 -->
    <rect x="922" y="308" width="248" height="148" rx="30" fill="rgba(255,255,255,0.09)" stroke="url(#t21Rim)" stroke-width="1.3"/>
    <g transform="translate(946, 332)">${SVG_ICONS_TL.trendingUp(pLight, 26)}</g>
    <text x="1146" y="352" text-anchor="end" font-family="Cairo" font-size="12" font-weight="700" fill="rgba(255,255,255,0.75)">BEST</text>
    <text x="948" y="406" font-family="Cairo" font-size="40" font-weight="900" fill="#ffffff">${m.bestStreak}</text>
    <text x="948" y="434" font-family="Cairo" font-size="13" font-weight="700" fill="rgba(255,255,255,0.8)">أفضل سلسلة أيام</text>

    <!-- شريط الطاقة / الخبرة الزجاجي السفلي -->
    <rect x="380" y="486" width="790" height="84" rx="28" fill="rgba(6,16,24,0.38)" stroke="rgba(255,255,255,0.22)" stroke-width="1.2"/>
    <text x="410" y="516" font-family="Cairo" font-size="13" font-weight="800" fill="rgba(255,255,255,0.88)">&#x200E;LEVEL ${m.level} → ${m.nextLevel}&#x200E;</text>
    <text x="1140" y="516" text-anchor="end" font-family="Cairo" font-size="13" font-weight="900" fill="${pLight}">&#x200E;${m.currentXp} / ${m.stepXp} XP (${m.xpProgress}%)&#x200E;</text>
    <rect x="410" y="532" width="${barW}" height="16" rx="8" fill="rgba(255,255,255,0.16)"/>
    ${fillW > 0 ? `<rect x="410" y="532" width="${Math.max(18, fillW)}" height="16" rx="8" fill="url(#t21Progress)"/>` : ''}
    <circle cx="${410 + Math.max(10, Math.min(barW - 10, fillW))}" cy="540" r="10" fill="#ffffff" stroke="${pLight}" stroke-width="2.5"/>

    <!-- العلامة المائية -->
    <text x="640" y="676" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="1.6">${WATERMARK_TEXT}</text>
    <rect x="1.5" y="1.5" width="1277" height="717" rx="43" fill="none" stroke="url(#t21Rim)" stroke-opacity="0.45" stroke-width="2.5"/>
  </g>
</svg>
    `;
  },
};
