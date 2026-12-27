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

export const activityStreakTheme: CardTheme = {
  id: 'activity_streak',
  number: 2,
  name: 'لوحة السلسلة والنشاط',
  shortName: 'السلسلة والنشاط',
  description: 'تصميم فاخر يعرض سلسلة التفاعل اليومي وأعمدة نشاط آخر 30 يوماً بألوان حسابك',
  aspectRatio: '16:9',
  width: 1150,
  height: 580,
  renderWidth: 3600,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const { primaryColor, secondaryColor } = m;

    // اشتقاق لوحة الألوان كاملة من لوني حساب المستخدم (primaryColor & secondaryColor)
    const bgDark = mixColors('#08080a', primaryColor, 0.08);
    const bgMid = mixColors('#100e12', primaryColor, 0.14);
    const bgDeep = '#070709';
    const panelTop = mixColors('#151317', primaryColor, 0.18);
    const panelBot = mixColors('#0d0b0f', primaryColor, 0.08);

    const accentBright = lightenColor(secondaryColor, 0.65);
    const accentMid = mixColors(primaryColor, secondaryColor, 0.55);
    const accentDeep = darkenColor(primaryColor, 0.25);
    const accentSoft = lightenColor(primaryColor, 0.45);
    const textMain = '#f8f4f0';
    const textMuted = mixColors('#a8a29e', secondaryColor, 0.22);
    const textDim = mixColors('#7f7a76', primaryColor, 0.18);

    const barWidth = 763;
    const xpFillWidth = m.xpProgress > 0 ? Math.max(12, (barWidth * m.xpProgress) / 100) : 0;
    const knobX = 317 + xpFillWidth;

    // توليد أعمدة نشاط آخر 30 يوماً من البيانات الحقيقية
    const maxDaily = Math.max(1, ...m.dailyActivity);
    const chartBaselineY = 505;
    const chartMaxHeight = 56;
    const barsSvg = m.dailyActivity
      .map((val, idx) => {
        const x = 305 + idx * 26;
        const ratio = val / maxDaily;
        const isLast = idx === 29;
        const barHeight = val > 0 ? Math.max(6, Math.round(ratio * chartMaxHeight)) : 3;
        const y = chartBaselineY - barHeight;
        const fill =
          val === 0
            ? 'rgba(255,255,255,0.08)'
            : isLast
              ? 'url(#t2BarGrad)'
              : mixColors(accentDeep, accentBright, 0.15 + ratio * 0.72);
        return `<rect x="${x}" y="${y}" width="17" height="${barHeight}" rx="3" fill="${fill}" />`;
      })
      .join('\n    ');

    const avatarSvg = params.avatarBase64
      ? `<image href="${params.avatarBase64}" x="967" y="58" width="104" height="104" preserveAspectRatio="xMidYMid slice" clip-path="url(#t2AvatarClip)" />`
      : `
        <rect x="967" y="58" width="104" height="104" fill="url(#t2AvatarBg)" />
        ${SVG_ICONS.userSilhouette(lightenColor(secondaryColor, 0.55), 'none', 1019, 114, 40)}
      `;

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1150" height="580" viewBox="0 0 1150 580">
  <defs>
    <linearGradient id="t2Bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bgDark}"/>
      <stop offset="50%" stop-color="${bgMid}"/>
      <stop offset="100%" stop-color="${bgDeep}"/>
    </linearGradient>

    <radialGradient id="t2PrimaryGlow">
      <stop offset="0%" stop-color="${primaryColor}" stop-opacity=".36"/>
      <stop offset="55%" stop-color="${accentDeep}" stop-opacity=".14"/>
      <stop offset="100%" stop-color="${bgDeep}" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="t2SecondaryGlow">
      <stop offset="0%" stop-color="${secondaryColor}" stop-opacity=".24"/>
      <stop offset="100%" stop-color="${secondaryColor}" stop-opacity="0"/>
    </radialGradient>

    <linearGradient id="t2HeroGrad" x1="0" y1="0" x2="0.15" y2="1">
      <stop offset="0%" stop-color="${accentBright}"/>
      <stop offset="48%" stop-color="${accentSoft}"/>
      <stop offset="100%" stop-color="${primaryColor}"/>
    </linearGradient>

    <linearGradient id="t2BarGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${accentDeep}"/>
      <stop offset="55%" stop-color="${accentMid}"/>
      <stop offset="100%" stop-color="${accentBright}"/>
    </linearGradient>

    <linearGradient id="t2Panel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${panelTop}" stop-opacity=".92"/>
      <stop offset="100%" stop-color="${panelBot}" stop-opacity=".96"/>
    </linearGradient>

    <linearGradient id="t2AvatarBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${mixColors('#221d24', primaryColor, 0.35)}"/>
      <stop offset="100%" stop-color="${bgDeep}"/>
    </linearGradient>

    <filter id="t2Blur">
      <feGaussianBlur stdDeviation="38"/>
    </filter>

    <filter id="t2Shadow" x="-20%" y="-20%" width="140%" height="150%">
      <feDropShadow dx="0" dy="7" stdDeviation="12" flood-color="#000000" flood-opacity=".42"/>
    </filter>

    <filter id="t2TextGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="5" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>

    <pattern id="t2MicroGrid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M32 0H0V32" fill="none" stroke="#FFFFFF" stroke-opacity=".026" stroke-width="1"/>
    </pattern>

    <clipPath id="t2AvatarClip">
      <rect x="967" y="58" width="104" height="104" rx="23"/>
    </clipPath>

    <clipPath id="t2MainClip">
      <rect width="1150" height="580" rx="24"/>
    </clipPath>
  </defs>

  <!-- الخلفية -->
  <g clip-path="url(#t2MainClip)">
    <rect width="1150" height="580" fill="url(#t2Bg)"/>
    <rect width="1150" height="580" fill="url(#t2MicroGrid)"/>

    <ellipse cx="150" cy="190" rx="300" ry="250" fill="url(#t2PrimaryGlow)" filter="url(#t2Blur)"/>
    <ellipse cx="850" cy="80" rx="270" ry="190" fill="url(#t2SecondaryGlow)" filter="url(#t2Blur)"/>
    <ellipse cx="720" cy="540" rx="350" ry="160" fill="url(#t2PrimaryGlow)" filter="url(#t2Blur)"/>

    <path d="M0 0H420L260 8H0Z" fill="${primaryColor}" opacity=".72"/>
    <path d="M0 0H190L100 3H0Z" fill="${accentBright}" opacity=".9"/>
  </g>

  <rect x=".75" y=".75" width="1148.5" height="578.5" rx="23.5" fill="none" stroke="${secondaryColor}" stroke-opacity=".22"/>

  <!-- العمود الأيسر: سلسلة النشاط -->
  <g>
    <text x="54" y="48" font-family="Cairo" font-size="13" font-weight="800" fill="${textMuted}" letter-spacing="1">My Card - بطاقتي</text>

    <text x="48" y="192" font-family="Cairo" font-size="146" font-weight="900" fill="url(#t2HeroGrad)" letter-spacing="-6" filter="url(#t2TextGlow)">${m.streakDays}</text>

    <text x="56" y="226" font-family="Cairo" font-size="15" font-weight="800" fill="${accentBright}" letter-spacing="4">DAY STREAK</text>
    <text x="57" y="252" font-family="Cairo" font-size="13" font-weight="700" fill="${textMuted}">سلسلة النشاط الحالية</text>

    <rect x="55" y="272" width="205" height="1" fill="${secondaryColor}" opacity=".36"/>

    <text x="56" y="297" font-family="Cairo" font-size="10" font-weight="800" fill="${textDim}" letter-spacing="1.5">BEST STREAK</text>

    <text x="56" y="330" font-family="Cairo" font-size="30" font-weight="900" fill="${textMain}">${m.bestStreak}</text>
    <text x="108" y="328" font-family="Cairo" font-size="12" font-weight="700" fill="${textMuted}">يوم متتالي</text>

    <text x="56" y="362" direction="rtl" font-family="Cairo" font-size="12" font-weight="700" fill="${textMuted}">متبقي ${m.remXp} XP للمستوى ${m.nextLevel}</text>

    <rect x="56" y="390" width="198" height="72" rx="14" fill="rgba(255,255,255,0.035)" stroke="${primaryColor}" stroke-opacity="0.22"/>
    <text x="155" y="416" text-anchor="middle" font-family="Cairo" font-size="11" font-weight="700" fill="${textMuted}">حصة التفاعل بالقروب</text>
    <text x="155" y="447" text-anchor="middle" font-family="Cairo" font-size="25" font-weight="900" fill="${accentBright}">%${m.pct}</text>
  </g>

  <!-- بطاقة الهوية -->
  <g filter="url(#t2Shadow)">
    <rect x="294" y="31" width="810" height="158" rx="22" fill="url(#t2Panel)" stroke="${primaryColor}" stroke-opacity=".28"/>
    <rect x="295" y="32" width="808" height="156" rx="21" fill="none" stroke="#FFFFFF" stroke-opacity=".04"/>
  </g>

  <!-- صورة المستخدم -->
  <rect x="967" y="58" width="104" height="104" rx="23" fill="url(#t2AvatarBg)" stroke="${secondaryColor}" stroke-opacity=".75" stroke-width="1.8"/>
  <g clip-path="url(#t2AvatarClip)">
    ${avatarSvg}
  </g>

  <g>
    <!-- الاسم واللقب والمجموعة -->
    <text x="942" y="88" text-anchor="end" font-family="${EMOJI_FONT_STACK}" font-size="25" font-weight="900" fill="${textMain}">${m.userName}</text>
    <text x="942" y="114" text-anchor="end" font-family="${EMOJI_FONT_STACK}" font-size="13" font-weight="700" fill="${textMuted}">${m.usernameLabel}</text>

    <rect x="706" y="129" width="236" height="32" rx="9" fill="${primaryColor}" fill-opacity=".14" stroke="${secondaryColor}" stroke-opacity=".38"/>
    <text x="928" y="150" text-anchor="end" font-family="${EMOJI_FONT_STACK}" font-size="12" font-weight="800" fill="${accentBright}">${m.badgeTitle}</text>
    <circle cx="722" cy="145" r="4" fill="${secondaryColor}"/>

    <!-- يسار بطاقة الهوية: القروب والمستوى -->
    <text x="328" y="64" font-family="Cairo" font-size="10" font-weight="800" fill="${textDim}" letter-spacing="1.8">GROUP PROFILE</text>
    <text x="328" y="90" font-family="${EMOJI_FONT_STACK}" font-size="15" font-weight="800" fill="${accentSoft}">${m.groupName}</text>
    <path d="M328 108H500" stroke="${primaryColor}" stroke-opacity=".32"/>
    <text x="328" y="132" font-family="Cairo" font-size="11" font-weight="700" fill="${textMuted}">المستوى الحالي</text>
    <text x="328" y="158" font-family="Cairo" font-size="19" font-weight="900" fill="${textMain}">LEVEL ${m.level}</text>
  </g>

  <!-- إحصائيات سريعة (3 بطاقات) -->
  <g>
    <rect x="294" y="207" width="252" height="103" rx="17" fill="#FFFFFF" fill-opacity=".035" stroke="${primaryColor}" stroke-opacity=".16"/>
    <rect x="560" y="207" width="252" height="103" rx="17" fill="#FFFFFF" fill-opacity=".035" stroke="${primaryColor}" stroke-opacity=".16"/>
    <rect x="826" y="207" width="278" height="103" rx="17" fill="#FFFFFF" fill-opacity=".035" stroke="${primaryColor}" stroke-opacity=".16"/>

    <!-- رسائل المجموعة -->
    <text x="316" y="233" font-family="Cairo" font-size="10" font-weight="800" fill="${textMuted}" letter-spacing="1">GROUP MESSAGES</text>
    <text x="316" y="274" font-family="Cairo" font-size="34" font-weight="900" fill="${textMain}">${formatCompactNumber(m.userCount)}</text>
    <text x="316" y="294" font-family="Cairo" font-size="11" font-weight="700" fill="${textDim}">رسائلك بالمجموعة</text>
    <g transform="translate(514, 234)">${SVG_ICONS.chat(accentSoft, 22)}</g>

    <!-- الرسائل العامة -->
    <text x="582" y="233" font-family="Cairo" font-size="10" font-weight="800" fill="${textMuted}" letter-spacing="1">GLOBAL MESSAGES</text>
    <text x="582" y="274" font-family="Cairo" font-size="34" font-weight="900" fill="${textMain}">${formatCompactNumber(m.globalCount)}</text>
    <text x="582" y="294" font-family="Cairo" font-size="11" font-weight="700" fill="${textDim}">التفاعل الشامل</text>
    <g transform="translate(780, 234)">${SVG_ICONS.globe(accentSoft, 22)}</g>

    <!-- ترتيب المجموعة -->
    <text x="848" y="233" font-family="Cairo" font-size="10" font-weight="800" fill="${textMuted}" letter-spacing="1">GROUP RANK</text>
    <text x="848" y="274" font-family="Cairo" font-size="34" font-weight="900" fill="${accentBright}">#${m.userRank}</text>
    <text x="848" y="294" font-family="Cairo" font-size="11" font-weight="700" fill="${textDim}">من أصل ${m.totalMembers} عضو</text>
    <g transform="translate(1070, 234)">${SVG_ICONS.trophy(secondaryColor, 22)}</g>
  </g>

  <!-- شريط المستوى والخبرة -->
  <g>
    <rect x="294" y="328" width="810" height="91" rx="18" fill="${panelBot}" fill-opacity=".86" stroke="${primaryColor}" stroke-opacity=".24"/>

    <text x="317" y="354" font-family="Cairo" font-size="13" font-weight="800" fill="${textMain}">المستوى ${m.level}</text>
    <text x="1080" y="354" text-anchor="end" font-family="Cairo" font-size="12" font-weight="800" fill="${textMuted}">${m.currentXp} / ${m.stepXp} XP · %${m.xpProgress}</text>

    <rect x="317" y="371" width="${barWidth}" height="12" rx="6" fill="#070709" stroke="#FFFFFF" stroke-opacity=".08"/>
    ${xpFillWidth > 0 ? `<rect x="317" y="371" width="${xpFillWidth}" height="12" rx="6" fill="url(#t2BarGrad)"/>` : ''}
    <circle cx="${knobX}" cy="377" r="6.5" fill="${accentBright}" stroke="${primaryColor}" stroke-width="2"/>

    <text x="317" y="403" font-family="Cairo" font-size="11" font-weight="700" fill="${textDim}">المستوى التالي: ${m.nextLevel}</text>
    <text x="1080" y="403" text-anchor="end" direction="rtl" font-family="Cairo" font-size="11" font-weight="700" fill="${accentSoft}">${m.remXp} XP متبقية</text>
  </g>

  <!-- الرسم البياني لنشاط آخر 30 يوماً -->
  <g>
    <text x="1100" y="446" text-anchor="end" font-family="Cairo" font-size="12" font-weight="800" fill="${textMain}">النشاط خلال آخر 30 يوماً</text>
    <text x="294" y="444" font-family="Cairo" font-size="9" font-weight="800" fill="${textDim}" letter-spacing="1.5">DAILY ACTIVITY</text>

    <path d="M294 505H1104" stroke="${secondaryColor}" stroke-opacity=".18"/>
    <path d="M294 480H1104" stroke="${secondaryColor}" stroke-opacity=".07" stroke-dasharray="3 7"/>
    <path d="M294 456H1104" stroke="${secondaryColor}" stroke-opacity=".07" stroke-dasharray="3 7"/>

    ${barsSvg}

    <text x="294" y="527" font-family="Cairo" font-size="10" font-weight="700" fill="${textDim}">منذ 30 يوماً</text>
    <text x="1104" y="527" text-anchor="end" font-family="Cairo" font-size="10" font-weight="800" fill="${accentSoft}">اليوم</text>
  </g>

  <!-- التذييل والعلامة المائية -->
  <path d="M44 547H1106" stroke="#FFFFFF" stroke-opacity=".07"/>
  <text x="575" y="567" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="1.5">Activity Tracker bot</text>
</svg>
    `;
  },
};
