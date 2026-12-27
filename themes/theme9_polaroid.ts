import type { CardTheme, UserCardRenderParams } from './types.ts';
import {
  CARD_TITLE,
  EMOJI_FONT_STACK,
  WATERMARK_TEXT,
  computeCardMetrics,
  darkenColor,
  ensureReadableAccent,
  formatCompactNumber,
  lightenColor,
  mixColors,
} from './helpers.ts';

export const polaroidScrapbookTheme: CardTheme = {
  id: 'polaroid_scrapbook',
  number: 9,
  name: 'البولارويد والمذكرات',
  shortName: 'البولارويد',
  description: 'إطار بولارويد مائل بشريط لاصق وبطاقات ملاحظات دافئة بألوان متناغمة مع حسابك',
  aspectRatio: '16:9',
  width: 1280,
  height: 720,
  renderWidth: 3600,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);

    const deskTop = mixColors('#1e1916', m.primaryColor, 0.16);
    const deskBot = mixColors('#110e0c', m.secondaryColor, 0.1);
    const paper = mixColors('#f7f3ec', m.secondaryColor, 0.06);
    const noteCard = mixColors('#241f1c', m.primaryColor, 0.12);
    const accentOnPaper = ensureReadableAccent(m.primaryColor, false);
    const pBright = lightenColor(p, 0.35);
    const sBright = lightenColor(s, 0.35);

    // رسم مصغر لآخر 7 أيام من النشاط الحقيقي داخل بطاقة الملاحظات
    const last7 = m.dailyActivity.slice(-7);
    const max7 = Math.max(1, ...last7);
    const sparkBars = last7
      .map((val, idx) => {
        const x = 928 + idx * 36;
        const h = val > 0 ? Math.max(8, Math.round((val / max7) * 58)) : 4;
        const y = 556 - h;
        const fill = idx === 6 ? sBright : val === 0 ? 'rgba(255,255,255,0.12)' : mixColors(p, sBright, idx / 6);
        return `<rect x="${x}" y="${y}" width="22" height="${h}" rx="5" fill="${fill}"/>`;
      })
      .join('');

    const barW = 548;
    const fillW = m.xpProgress > 0 ? Math.max(12, Math.round((barW * m.xpProgress) / 100)) : 0;

    const avatarSvg = params.avatarBase64
      ? `<image href="${params.avatarBase64}" x="148" y="168" width="332" height="332" preserveAspectRatio="xMidYMid slice" clip-path="url(#t9PhotoClip)" />`
      : `
        <rect x="148" y="168" width="332" height="332" fill="${mixColors('#2b2623', m.primaryColor, 0.3)}"/>
        <circle cx="314" cy="296" r="68" fill="${mixColors('#f6efe6', s, 0.2)}"/>
        <path d="M188 500 Q206 382 314 382 Q422 382 440 500 Z" fill="${mixColors('#f6efe6', s, 0.2)}"/>
      `;

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="t9Desk" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${deskTop}"/>
      <stop offset="100%" stop-color="${deskBot}"/>
    </linearGradient>

    <radialGradient id="t9Lamp" cx="32%" cy="22%" r="65%">
      <stop offset="0%" stop-color="${sBright}" stop-opacity="0.22"/>
      <stop offset="55%" stop-color="${p}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="${deskBot}" stop-opacity="0"/>
    </radialGradient>

    <linearGradient id="t9Accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${p}"/>
      <stop offset="100%" stop-color="${sBright}"/>
    </linearGradient>

    <pattern id="t9Linen" width="8" height="8" patternUnits="userSpaceOnUse">
      <path d="M0 4H8M4 0V8" stroke="#ffffff" stroke-opacity="0.025" stroke-width="1"/>
    </pattern>

    <filter id="t9Shadow" x="-15%" y="-15%" width="135%" height="140%">
      <feDropShadow dx="10" dy="18" stdDeviation="20" flood-color="#000000" flood-opacity="0.58"/>
    </filter>

    <filter id="t9NoteShadow" x="-10%" y="-10%" width="125%" height="130%">
      <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#000000" flood-opacity="0.4"/>
    </filter>

    <clipPath id="t9PhotoClip">
      <rect x="148" y="168" width="332" height="332" rx="4"/>
    </clipPath>
  </defs>

  <!-- خلفية المكتب الكتانية الدافئة -->
  <rect width="1280" height="720" fill="url(#t9Desk)"/>
  <rect width="1280" height="720" fill="url(#t9Linen)"/>
  <rect width="1280" height="720" fill="url(#t9Lamp)"/>

  <!-- زخرفة ورقية جانبية خفيفة -->
  <circle cx="1180" cy="110" r="180" fill="${p}" fill-opacity="0.07"/>
  <circle cx="95" cy="640" r="150" fill="${s}" fill-opacity="0.07"/>

  <!-- العنوان العلوي -->
  <text x="640" y="60" text-anchor="middle" font-family="Cairo" font-size="22" font-weight="900" fill="${paper}" letter-spacing="1.2">${CARD_TITLE}</text>
  <line x1="510" y1="74" x2="770" y2="74" stroke="url(#t9Accent)" stroke-width="2.5" stroke-linecap="round"/>

  <!-- إطار البولارويد المائل مع الظل والشريط اللاصق -->
  <g transform="rotate(-4.5 314 374)" filter="url(#t9Shadow)">
    <!-- قاعدة البولارويد الكريمية -->
    <rect x="122" y="142" width="384" height="476" rx="8" fill="${paper}"/>
    <!-- إطار الصورة الداخلي -->
    ${avatarSvg}
    <rect x="148" y="168" width="332" height="332" fill="none" stroke="rgba(0,0,0,0.1)" stroke-width="1"/>

    <!-- التدوين أسفل الصورة داخل البولارويد -->
    <text x="314" y="550" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="28" font-weight="900" fill="#1c1917">${m.userName}</text>
    <text x="314" y="582" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="14" font-weight="700" fill="${accentOnPaper}">${m.badgeTitle}</text>

    <!-- شريط لاصق شفاف (Washi Tape) في الزاوية العلوية -->
    <rect x="242" y="114" width="144" height="44" rx="2" fill="${p}" fill-opacity="0.62" transform="rotate(6 314 136)"/>
    <rect x="242" y="114" width="144" height="44" rx="2" fill="none" stroke="${lightenColor(p, 0.45)}" stroke-opacity="0.35" transform="rotate(6 314 136)"/>
  </g>

  <!-- الجانب الأيمن: بطاقات الملاحظات الأرشيفية -->
  <g>
    <!-- البطاقة 1: بطاقة المجموعة والترتيب -->
    <g filter="url(#t9NoteShadow)">
      <rect x="580" y="128" width="618" height="148" rx="18" fill="${noteCard}" stroke="${p}" stroke-opacity="0.3" stroke-width="1.5"/>
      <!-- دبوس زخرفي -->
      <circle cx="608" cy="156" r="7" fill="${sBright}"/>
      <circle cx="608" cy="156" r="3" fill="${darkenColor(deskTop, 0.4)}"/>

      <text x="1166" y="170" text-anchor="end" font-family="${EMOJI_FONT_STACK}" font-size="20" font-weight="900" fill="${paper}">${m.groupName}</text>
      <text x="1166" y="200" text-anchor="end" font-family="${EMOJI_FONT_STACK}" font-size="14" font-weight="700" fill="${mixColors('#d6d3d1', sBright, 0.25)}">${m.usernameLabel}</text>

      <rect x="614" y="186" width="176" height="58" rx="12" fill="${p}" fill-opacity="0.18" stroke="${pBright}" stroke-opacity="0.4"/>
      <text x="702" y="210" text-anchor="middle" font-family="Cairo" font-size="11" font-weight="800" fill="${pBright}">الترتيب العام</text>
      <text x="702" y="236" text-anchor="middle" font-family="Cairo" font-size="26" font-weight="900" fill="${paper}">#${m.userRank}</text>

      <text x="1166" y="242" text-anchor="end" font-family="Cairo" font-size="14" font-weight="800" fill="${sBright}">LEVEL ${m.level} • من أصل ${m.totalMembers} عضو</text>
    </g>

    <!-- البطاقة 2: الإحصائيات الرئيسية -->
    <g filter="url(#t9NoteShadow)">
      <rect x="580" y="296" width="298" height="114" rx="16" fill="${noteCard}" stroke="rgba(255,255,255,0.1)"/>
      <text x="852" y="328" text-anchor="end" font-family="Cairo" font-size="13" font-weight="700" fill="${mixColors('#d6d3d1', pBright, 0.25)}">رسائل المجموعة</text>
      <text x="852" y="380" text-anchor="end" font-family="Cairo" font-size="40" font-weight="900" fill="${paper}">${formatCompactNumber(m.userCount)}</text>
      <text x="606" y="380" font-family="Cairo" font-size="18" font-weight="800" fill="${sBright}">%${m.pct}</text>

      <rect x="900" y="296" width="298" height="114" rx="16" fill="${noteCard}" stroke="rgba(255,255,255,0.1)"/>
      <text x="1172" y="328" text-anchor="end" font-family="Cairo" font-size="13" font-weight="700" fill="${mixColors('#d6d3d1', sBright, 0.25)}">الرسائل العامة</text>
      <text x="1172" y="380" text-anchor="end" font-family="Cairo" font-size="40" font-weight="900" fill="${paper}">${formatCompactNumber(m.globalCount)}</text>
    </g>

    <!-- البطاقة 3: السلسلة + مصغر نشاط 7 أيام -->
    <g filter="url(#t9NoteShadow)">
      <rect x="580" y="430" width="298" height="148" rx="16" fill="${noteCard}" stroke="${s}" stroke-opacity="0.28"/>
      <text x="852" y="464" text-anchor="end" font-family="Cairo" font-size="13" font-weight="800" fill="${sBright}">سلسلة التفاعل اليومي</text>
      <text x="852" y="528" text-anchor="end" font-family="Cairo" font-size="56" font-weight="900" fill="${paper}">${m.streakDays}</text>
      <text x="852" y="556" text-anchor="end" font-family="Cairo" font-size="12" font-weight="700" fill="${mixColors('#d6d3d1', sBright, 0.2)}">أفضل سلسلة: ${m.bestStreak} يوم</text>

      <rect x="900" y="430" width="298" height="148" rx="16" fill="${noteCard}" stroke="${p}" stroke-opacity="0.28"/>
      <text x="1172" y="464" text-anchor="end" font-family="Cairo" font-size="13" font-weight="800" fill="${pBright}">نشاط آخر 7 أيام</text>
      <line x1="924" y1="556" x2="1176" y2="556" stroke="rgba(255,255,255,0.12)"/>
      ${sparkBars}
    </g>

    <!-- شريط الخبرة أسفل بطاقات الملاحظات -->
    <g>
      <rect x="580" y="596" width="618" height="58" rx="14" fill="${noteCard}" stroke="rgba(255,255,255,0.09)"/>
      <text x="614" y="620" font-family="Cairo" font-size="12" font-weight="800" fill="${sBright}">XP ${m.currentXp} / ${m.stepXp} (%${m.xpProgress})</text>
      <text x="1164" y="620" text-anchor="end" font-family="Cairo" font-size="12" font-weight="800" fill="${paper}">LEVEL ${m.nextLevel} • ${m.remXp} XP</text>
      <rect x="614" y="630" width="${barW}" height="10" rx="5" fill="rgba(255,255,255,0.1)"/>
      ${fillW > 0 ? `<rect x="614" y="630" width="${fillW}" height="10" rx="5" fill="url(#t9Accent)"/>` : ''}
    </g>
  </g>

  <!-- العلامة المائية (50%) -->
  <text x="640" y="694" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="2">${WATERMARK_TEXT}</text>
</svg>
    `;
  },
};
