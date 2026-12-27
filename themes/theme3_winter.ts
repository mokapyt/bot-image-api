import type { CardTheme, UserCardRenderParams } from './types.ts';
import {
  EMOJI_FONT_STACK,
  SVG_ICONS,
  computeCardMetrics,
  darkenColor,
  formatCompactNumber,
  lightenColor,
  mixColors,
} from './helpers.ts';

export const winterObservatoryTheme: CardTheme = {
  id: 'winter_observatory',
  number: 3,
  name: 'المرصد القطبي',
  shortName: 'المرصد القطبي',
  description: 'بانوراما جبال ثلجية وشفق قطبي مضيء بتدرجات متناغمة مع ألوان حسابك',
  aspectRatio: '16:9',
  width: 1150,
  height: 580,
  renderWidth: 3600,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const { primaryColor, secondaryColor } = m;

    // الحفاظ على طابع الليل القطبي والجبال مع مزج ألوان حساب المستخدم بانسجام تام
    const skyTop = mixColors('#07131e', primaryColor, 0.16);
    const skyMid = mixColors('#0d2436', primaryColor, 0.24);
    const skyBot = mixColors('#060f19', secondaryColor, 0.12);

    const auroraMain = mixColors('#65d8e8', primaryColor, 0.48);
    const auroraLight = lightenColor(mixColors('#b8f3f4', secondaryColor, 0.42), 0.25);
    const auroraEnd = mixColors('#6aafce', secondaryColor, 0.52);

    const panelTop = mixColors('#152e3f', primaryColor, 0.2);
    const panelBot = mixColors('#0c1b27', primaryColor, 0.12);
    const statBg = mixColors('#122838', primaryColor, 0.16);
    const mountainDark = mixColors('#122c3c', primaryColor, 0.18);
    const mountainRidge = lightenColor(auroraMain, 0.35);
    const mountainHaze = mixColors(auroraMain, '#dceff4', 0.4);
    const foregroundHill = darkenColor(skyTop, 0.28);

    const xpTrackWidth = 1019;
    const xpFillWidth = m.xpProgress > 0 ? Math.max(12, Math.round((xpTrackWidth * m.xpProgress) / 100)) : 0;
    const xpKnobX = 65 + xpFillWidth;

    const avatarSvg = params.avatarBase64
      ? `<image href="${params.avatarBase64}" x="530" y="150" width="90" height="90" preserveAspectRatio="xMidYMid slice" clip-path="url(#t3AvatarClip)" />`
      : SVG_ICONS.userSilhouette(auroraLight, mixColors('#1a3545', primaryColor, 0.28), 575, 195, 45);

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1150" height="580" viewBox="0 0 1150 580">
  <defs>
    <linearGradient id="t3Bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${skyTop}"/>
      <stop offset="48%" stop-color="${skyMid}"/>
      <stop offset="100%" stop-color="${skyBot}"/>
    </linearGradient>

    <linearGradient id="t3Sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${mixColors('#173e55', primaryColor, 0.28)}" stop-opacity=".75"/>
      <stop offset="100%" stop-color="${skyBot}" stop-opacity="0"/>
    </linearGradient>

    <linearGradient id="t3Ice" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${auroraMain}"/>
      <stop offset="55%" stop-color="${auroraLight}"/>
      <stop offset="100%" stop-color="${auroraEnd}"/>
    </linearGradient>

    <linearGradient id="t3Panel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${panelTop}" stop-opacity=".9"/>
      <stop offset="100%" stop-color="${panelBot}" stop-opacity=".94"/>
    </linearGradient>

    <linearGradient id="t3Mountain" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${mountainHaze}" stop-opacity=".42"/>
      <stop offset="100%" stop-color="${mountainDark}" stop-opacity=".04"/>
    </linearGradient>

    <radialGradient id="t3Glow">
      <stop offset="0%" stop-color="${auroraMain}" stop-opacity=".34"/>
      <stop offset="100%" stop-color="${auroraMain}" stop-opacity="0"/>
    </radialGradient>

    <filter id="t3Blur"><feGaussianBlur stdDeviation="22"/></filter>
    <filter id="t3Shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="7" stdDeviation="10" flood-color="#000" flood-opacity=".38"/>
    </filter>

    <clipPath id="t3MainClip"><rect width="1150" height="580" rx="28"/></clipPath>
    <clipPath id="t3AvatarClip"><circle cx="575" cy="195" r="45"/></clipPath>
  </defs>

  <g clip-path="url(#t3MainClip)">
    <!-- Background -->
    <rect width="1150" height="580" rx="28" fill="url(#t3Bg)"/>
    <rect width="1150" height="580" rx="28" fill="url(#t3Sky)"/>
    <ellipse cx="830" cy="135" rx="310" ry="170" fill="url(#t3Glow)" filter="url(#t3Blur)"/>
    <ellipse cx="180" cy="370" rx="260" ry="160" fill="${auroraEnd}" opacity=".14" filter="url(#t3Blur)"/>

    <!-- Aurora -->
    <path d="M0 115 Q180 10 350 95 T710 70 T1150 60" fill="none" stroke="${auroraMain}" stroke-width="34" opacity=".12" filter="url(#t3Blur)"/>
    <path d="M0 140 Q190 35 370 120 T760 92 T1150 90" fill="none" stroke="${auroraLight}" stroke-width="2" opacity=".28"/>

    <!-- Stars -->
    <g fill="${auroraLight}" opacity=".82">
      <circle cx="70" cy="65" r="1.5"/><circle cx="170" cy="42" r="1"/>
      <circle cx="310" cy="78" r="1.3"/><circle cx="470" cy="48" r="1"/>
      <circle cx="690" cy="55" r="1.5"/><circle cx="850" cy="40" r="1"/>
      <circle cx="1030" cy="85" r="1.4"/><circle cx="1090" cy="42" r="1"/>
      <circle cx="940" cy="160" r="1"/><circle cx="210" cy="170" r="1"/>
    </g>

    <!-- Mountain panorama -->
    <path d="M0 345 L105 230 170 300 280 175 390 320 500 215 600 330 720 190 830 310 940 190 1050 300 1150 215 V580 H0Z"
          fill="${mountainDark}" opacity=".9"/>
    <path d="M105 230 L140 270 170 300 280 175 330 245 390 320 500 215 550 270 600 330 720 190 780 250 830 310 940 190 990 245 1050 300 1150 215"
          fill="none" stroke="${mountainRidge}" stroke-width="2" opacity=".32"/>
    <path d="M0 390 L150 290 240 355 365 270 470 375 610 275 740 380 870 280 1000 370 1150 290 V580 H0Z"
          fill="url(#t3Mountain)" opacity=".72"/>
    <path d="M0 430 Q180 365 340 420 T700 400 T1150 420 V580 H0Z" fill="${foregroundHill}" opacity=".76"/>

    <!-- Snow haze -->
    <path d="M0 405 Q240 360 430 405 T820 390 T1150 400" fill="none" stroke="${auroraLight}" stroke-width="18" opacity=".07" filter="url(#t3Blur)"/>
  </g>

  <!-- Top header -->
  <text x="575" y="58" text-anchor="middle" fill="${auroraLight}" font-family="Cairo" font-size="18" font-weight="900" letter-spacing="1.2">My Card - بطاقتي</text>
  <path d="M62 76 H1088" stroke="${auroraLight}" opacity=".22"/>

  <!-- Main streak display -->
  <g filter="url(#t3Shadow)">
    <text x="68" y="176" fill="${auroraMain}" font-family="Cairo" font-size="13" font-weight="800" letter-spacing="2">ACTIVITY STREAK</text>
    <text x="62" y="308" fill="url(#t3Ice)" font-family="Cairo" font-size="140" font-weight="900">${m.streakDays}</text>
    <text x="72" y="344" fill="#eef9fb" font-family="Cairo" font-size="17" font-weight="800" letter-spacing="2">يوم تفاعل متتالي</text>
    <path d="M72 366 H295" stroke="${auroraMain}" stroke-width="3" opacity=".82"/>
    <text x="72" y="394" fill="${auroraLight}" opacity="0.82" font-family="Cairo" font-size="13" font-weight="700">أفضل سلسلة مسجلة: ${m.bestStreak} يوم</text>
  </g>

  <!-- Center identity panel -->
  <g filter="url(#t3Shadow)">
    <rect x="380" y="108" width="390" height="232" rx="22" fill="url(#t3Panel)" stroke="${auroraLight}" stroke-opacity=".3"/>
    <circle cx="575" cy="195" r="51" fill="${panelTop}" stroke="${auroraMain}" stroke-width="2.6"/>
    <circle cx="575" cy="195" r="45" fill="${statBg}"/>
    ${avatarSvg}

    <text x="575" y="274" fill="#f4fcfd" font-family="${EMOJI_FONT_STACK}" font-size="22" font-weight="900" text-anchor="middle">${m.userName}</text>
    <text x="575" y="298" fill="${auroraLight}" opacity="0.85" font-family="${EMOJI_FONT_STACK}" font-size="12" font-weight="700" text-anchor="middle">${m.groupName}</text>

    <rect x="448" y="310" width="254" height="24" rx="12" fill="${auroraMain}" fill-opacity="0.22" stroke="${auroraLight}" stroke-opacity="0.38"/>
    <text x="575" y="326" fill="#f2fdff" font-family="${EMOJI_FONT_STACK}" font-size="11" font-weight="800" text-anchor="middle">${m.badgeTitle}</text>
    <g transform="translate(464, 322)">${SVG_ICONS.sparkle(auroraLight, 11)}</g>
    <g transform="translate(686, 322)">${SVG_ICONS.sparkle(auroraLight, 11)}</g>
  </g>

  <!-- Rank badge -->
  <g filter="url(#t3Shadow)">
    <path d="M870 125 H1068 Q1084 125 1084 141 V282 Q1084 298 1068 298 H870 Q854 298 854 282 V141 Q854 125 870 125Z"
          fill="${panelBot}" fill-opacity="0.9" stroke="${auroraMain}" stroke-opacity=".38"/>
    <text x="969" y="160" fill="${auroraLight}" opacity="0.85" font-family="Cairo" font-size="12" font-weight="800" letter-spacing="1.5" text-anchor="middle">ترتيب المجموعة</text>
    <text x="969" y="232" fill="#f0fcfd" font-family="Cairo" font-size="64" font-weight="900" text-anchor="middle">#${m.userRank}</text>
    <path d="M905 253 H1033" stroke="${auroraMain}" opacity=".55"/>
    <text x="969" y="278" fill="${auroraMain}" font-family="Cairo" font-size="12" font-weight="700" text-anchor="middle">من أصل ${m.totalMembers} عضو</text>
  </g>

  <!-- Asymmetric Stats Row (Real Bot Data) -->
  <g filter="url(#t3Shadow)">
    <rect x="380" y="366" width="225" height="106" rx="16" fill="${statBg}" fill-opacity="0.92" stroke="${auroraMain}" stroke-opacity=".26"/>
    <text x="404" y="395" fill="${auroraLight}" opacity="0.82" font-family="Cairo" font-size="12" font-weight="800">رسائل المجموعة</text>
    <text x="404" y="446" fill="#f2fcfd" font-family="Cairo" font-size="40" font-weight="900">${formatCompactNumber(m.userCount)}</text>

    <rect x="620" y="366" width="142" height="106" rx="16" fill="${statBg}" fill-opacity="0.92" stroke="${auroraMain}" stroke-opacity=".26"/>
    <text x="691" y="395" fill="${auroraLight}" opacity="0.82" font-family="Cairo" font-size="12" font-weight="800" text-anchor="middle">حصة التفاعل</text>
    <text x="691" y="446" fill="#f2fcfd" font-family="Cairo" font-size="34" font-weight="900" text-anchor="middle">%${m.pct}</text>

    <rect x="777" y="366" width="138" height="106" rx="16" fill="${statBg}" fill-opacity="0.92" stroke="${auroraMain}" stroke-opacity=".26"/>
    <text x="846" y="395" fill="${auroraLight}" opacity="0.82" font-family="Cairo" font-size="12" font-weight="800" text-anchor="middle">المستوى</text>
    <text x="846" y="446" fill="${auroraLight}" font-family="Cairo" font-size="40" font-weight="900" text-anchor="middle">${m.level}</text>

    <rect x="930" y="366" width="154" height="106" rx="16" fill="${statBg}" fill-opacity="0.92" stroke="${auroraMain}" stroke-opacity=".26"/>
    <text x="1007" y="395" fill="${auroraLight}" opacity="0.82" font-family="Cairo" font-size="12" font-weight="800" text-anchor="middle">الرسائل العامة</text>
    <text x="1007" y="446" fill="#f2fcfd" font-family="Cairo" font-size="34" font-weight="900" text-anchor="middle">${formatCompactNumber(m.globalCount)}</text>
  </g>

  <!-- XP footer -->
  <g>
    <text x="65" y="476" fill="${auroraLight}" font-family="Cairo" font-size="12" font-weight="800" letter-spacing="1.5">EXPERIENCE • الخبرة</text>
    <text x="65" y="502" fill="#f0fcfd" font-family="Cairo" font-size="19" font-weight="900">${m.currentXp} / ${m.stepXp} XP</text>
    <text x="1084" y="502" text-anchor="end" direction="rtl" fill="${auroraLight}" font-family="Cairo" font-size="13" font-weight="800">متبقي ${m.remXp} XP للمستوى ${m.nextLevel} (%${m.xpProgress})</text>
    <rect x="65" y="514" width="${xpTrackWidth}" height="10" rx="5" fill="rgba(255,255,255,0.12)"/>
    ${xpFillWidth > 0 ? `<rect x="65" y="514" width="${xpFillWidth}" height="10" rx="5" fill="url(#t3Ice)"/>` : ''}
    <circle cx="${xpKnobX}" cy="519" r="7.5" fill="${auroraLight}" stroke="${auroraMain}" stroke-width="2"/>
  </g>

  <!-- Snow particles -->
  <g fill="${auroraLight}" opacity=".55">
    <circle cx="35" cy="180" r="2"/><circle cx="350" cy="110" r="1.5"/>
    <circle cx="800" cy="90" r="2"/><circle cx="1110" cy="330" r="1.5"/>
    <circle cx="310" cy="548" r="2"/><circle cx="820" cy="548" r="1.5"/>
    <circle cx="1090" cy="532" r="2"/><circle cx="40" cy="538" r="1"/>
  </g>

  <text x="575" y="560" text-anchor="middle" fill="#ffffff" fill-opacity="0.5" font-family="Cairo" font-size="13" font-weight="800" letter-spacing="1.5">Activity Tracker bot</text>

  <rect x="1" y="1" width="1148" height="578" rx="28" fill="none" stroke="${auroraLight}" stroke-opacity=".28"/>
</svg>
    `;
  },
};
