import type { CardTheme, UserCardRenderParams } from './types.ts';
import {
  CARD_TITLE,
  EMOJI_FONT_STACK,
  SVG_ICONS,
  WATERMARK_TEXT,
  computeCardMetrics,
  darkenColor,
  ensureReadableAccent,
  formatCompactNumber,
  lightenColor,
  mixColors,
} from './helpers.ts';

export const cinemaPassTheme: CardTheme = {
  id: 'cinema_pass',
  number: 4,
  name: 'التذكرة السينمائية',
  shortName: 'التذكرة السينمائية',
  description: 'تذكرة VIP مثقوبة بحواف مسننة وباركود خاص برقم ترتيبك وتدرجات ألوان حسابك',
  aspectRatio: '16:9',
  width: 1280,
  height: 720,
  renderWidth: 3600,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);

    const outerBg = mixColors('#08080b', m.primaryColor, 0.14);
    const ticketTop = mixColors('#141418', m.primaryColor, 0.12);
    const ticketBot = mixColors('#0c0c10', m.secondaryColor, 0.08);
    const stubBg = mixColors('#1b1a20', m.primaryColor, 0.22);
    const foilBright = lightenColor(mixColors(p, s, 0.45), 0.55);
    const foilMid = mixColors(p, s, 0.5);
    const textMuted = mixColors('#b5b8c2', s, 0.2);

    // توليد باركود فريد مبني على بيانات العضو
    const seed = Math.max(17, m.userRank * 131 + m.userCount * 17 + m.level * 43);
    const barcodeBars: string[] = [];
    let bx = 958;
    let i = 0;
    while (bx < 1188) {
      const hash = ((seed * (i + 3) + i * i * 7) % 11);
      const w = hash < 3 ? 2 : hash < 7 ? 4 : hash < 9 ? 6 : 3;
      const gap = (hash % 3) + 2;
      if (bx + w <= 1188) {
        const op = i % 5 === 0 ? 0.95 : 0.72;
        barcodeBars.push(`<rect x="${bx}" y="476" width="${w}" height="82" rx="1" fill="${foilBright}" fill-opacity="${op}"/>`);
      }
      bx += w + gap;
      i++;
    }

    const avatarSvg = params.avatarBase64
      ? `<image href="${params.avatarBase64}" x="108" y="210" width="136" height="136" preserveAspectRatio="xMidYMid slice" clip-path="url(#t4AvatarClip)" />`
      : `
        <rect x="108" y="210" width="136" height="136" fill="${mixColors('#1e222b', p, 0.28)}" />
        ${SVG_ICONS.userSilhouette(foilBright, 'none', 176, 282, 52)}
      `;

    const barW = 738;
    const fillW = m.xpProgress > 0 ? Math.max(12, Math.round((barW * m.xpProgress) / 100)) : 0;

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="t4Outer" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${darkenColor(outerBg, 0.25)}"/>
      <stop offset="50%" stop-color="${outerBg}"/>
      <stop offset="100%" stop-color="#050507"/>
    </linearGradient>

    <linearGradient id="t4Ticket" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${ticketTop}"/>
      <stop offset="100%" stop-color="${ticketBot}"/>
    </linearGradient>

    <linearGradient id="t4Stub" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${stubBg}"/>
      <stop offset="100%" stop-color="${darkenColor(stubBg, 0.35)}"/>
    </linearGradient>

    <linearGradient id="t4Foil" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${p}"/>
      <stop offset="55%" stop-color="${foilBright}"/>
      <stop offset="100%" stop-color="${s}"/>
    </linearGradient>

    <radialGradient id="t4AmbGlow" cx="25%" cy="20%" r="60%">
      <stop offset="0%" stop-color="${p}" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="${p}" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="t4AmbGlow2" cx="85%" cy="85%" r="55%">
      <stop offset="0%" stop-color="${s}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${s}" stop-opacity="0"/>
    </radialGradient>

    <pattern id="t4Hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="14" stroke="#ffffff" stroke-opacity="0.025" stroke-width="1"/>
    </pattern>

    <filter id="t4Shadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="18" stdDeviation="24" flood-color="#000000" flood-opacity="0.62"/>
    </filter>

    <!-- شكل التذكرة المثقوبة من الأعلى والأسفل والجانبين عند خط القص -->
    <mask id="t4TicketMask">
      <rect x="64" y="96" width="1152" height="528" rx="28" fill="#ffffff"/>
      <circle cx="916" cy="96" r="22" fill="#000000"/>
      <circle cx="916" cy="624" r="22" fill="#000000"/>
      <circle cx="64" cy="360" r="16" fill="#000000"/>
      <circle cx="1216" cy="360" r="16" fill="#000000"/>
    </mask>

    <clipPath id="t4AvatarClip">
      <rect x="108" y="210" width="136" height="136" rx="18"/>
    </clipPath>
  </defs>

  <!-- خلفية المحيط -->
  <rect width="1280" height="720" fill="url(#t4Outer)"/>
  <rect width="1280" height="720" fill="url(#t4AmbGlow)"/>
  <rect width="1280" height="720" fill="url(#t4AmbGlow2)"/>
  <rect width="1280" height="720" fill="url(#t4Hatch)"/>

  <!-- العنوان العلوي خارج التذكرة -->
  <text x="640" y="58" text-anchor="middle" font-family="Cairo" font-size="22" font-weight="900" fill="${foilBright}" letter-spacing="1.5">${CARD_TITLE}</text>

  <!-- جسم التذكرة الرئيسي -->
  <g filter="url(#t4Shadow)">
    <g mask="url(#t4TicketMask)">
      <rect x="64" y="96" width="852" height="528" fill="url(#t4Ticket)"/>
      <rect x="916" y="96" width="300" height="528" fill="url(#t4Stub)"/>
      <rect x="64" y="96" width="1152" height="8" fill="url(#t4Foil)"/>
      <rect x="64" y="96" width="852" height="528" fill="url(#t4Hatch)" opacity="0.6"/>
      <!-- شريط جانبي لامع -->
      <rect x="64" y="104" width="10" height="520" fill="url(#t4Foil)" opacity="0.85"/>
    </g>
  </g>

  <!-- إطار داخلي دقيق للتذكرة -->
  <rect x="86" y="118" width="808" height="484" rx="18" fill="none" stroke="${foilBright}" stroke-opacity="0.14" stroke-width="1.2"/>

  <!-- خط القص المتقطع بين البطاقة وكعب التذكرة -->
  <line x1="916" y1="128" x2="916" y2="592" stroke="${foilBright}" stroke-opacity="0.42" stroke-width="2" stroke-dasharray="8 8"/>

  <!-- شريط الهيدر داخل التذكرة (أسلوب تذكرة السفر) -->
  <text x="110" y="160" font-family="Cairo" font-size="13" font-weight="800" fill="${s}" letter-spacing="2">VIP PASS</text>
  <rect x="196" y="143" width="106" height="24" rx="6" fill="${p}" fill-opacity="0.18" stroke="${p}" stroke-opacity="0.5"/>
  <text x="249" y="160" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="800" fill="${foilBright}">LEVEL ${m.level}</text>
  <text x="872" y="160" text-anchor="end" font-family="${EMOJI_FONT_STACK}" font-size="14" font-weight="800" fill="${textMuted}">${m.groupName}</text>
  <line x1="110" y1="180" x2="872" y2="180" stroke="#ffffff" stroke-opacity="0.1"/>

  <!-- صورة العضو المربعة الفخمة -->
  <rect x="104" y="206" width="144" height="144" rx="22" fill="none" stroke="url(#t4Foil)" stroke-width="3"/>
  ${avatarSvg}

  <!-- اسم العضو ولقبه -->
  <text x="870" y="246" text-anchor="end" font-family="${EMOJI_FONT_STACK}" font-size="38" font-weight="900" fill="#f9fafb">${m.userName}</text>
  <text x="870" y="279" text-anchor="end" font-family="${EMOJI_FONT_STACK}" font-size="16" font-weight="700" fill="${textMuted}">${m.usernameLabel}</text>

  <rect x="590" y="302" width="280" height="38" rx="10" fill="${p}" fill-opacity="0.16" stroke="${foilMid}" stroke-opacity="0.45"/>
  <text x="850" y="327" text-anchor="end" font-family="${EMOJI_FONT_STACK}" font-size="15" font-weight="800" fill="${foilBright}">${m.badgeTitle}</text>
  <g transform="translate(614, 321)">${SVG_ICONS.sparkle(s, 14)}</g>

  <!-- صف بيانات التذكرة (4 خلايا واضحة ومنفصلة) -->
  <line x1="110" y1="378" x2="872" y2="378" stroke="#ffffff" stroke-opacity="0.09"/>

  <g>
    <rect x="110" y="398" width="176" height="92" rx="12" fill="rgba(255,255,255,0.04)" stroke="${p}" stroke-opacity="0.22"/>
    <text x="198" y="424" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="700" fill="${textMuted}">رسائل المجموعة</text>
    <text x="198" y="468" text-anchor="middle" font-family="Cairo" font-size="32" font-weight="900" fill="#ffffff">${formatCompactNumber(m.userCount)}</text>

    <rect x="302" y="398" width="176" height="92" rx="12" fill="rgba(255,255,255,0.04)" stroke="${p}" stroke-opacity="0.22"/>
    <text x="390" y="424" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="700" fill="${textMuted}">الرسائل العامة</text>
    <text x="390" y="468" text-anchor="middle" font-family="Cairo" font-size="32" font-weight="900" fill="#ffffff">${formatCompactNumber(m.globalCount)}</text>

    <rect x="494" y="398" width="176" height="92" rx="12" fill="rgba(255,255,255,0.04)" stroke="${p}" stroke-opacity="0.22"/>
    <text x="582" y="424" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="700" fill="${textMuted}">حصة التفاعل</text>
    <text x="582" y="468" text-anchor="middle" font-family="Cairo" font-size="32" font-weight="900" fill="${foilBright}">%${m.pct}</text>

    <rect x="686" y="398" width="186" height="92" rx="12" fill="rgba(255,255,255,0.04)" stroke="${p}" stroke-opacity="0.22"/>
    <text x="779" y="424" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="700" fill="${textMuted}">سلسلة التفاعل</text>
    <text x="779" y="468" text-anchor="middle" font-family="Cairo" font-size="32" font-weight="900" fill="${s}">${m.streakDays}</text>
  </g>

  <!-- شريط الخبرة XP أسفل التذكرة -->
  <text x="110" y="528" font-family="Cairo" font-size="13" font-weight="800" fill="${textMuted}">XP ${m.currentXp} / ${m.stepXp}  (%${m.xpProgress})</text>
  <text x="872" y="528" text-anchor="end" font-family="Cairo" font-size="13" font-weight="800" fill="${foilBright}">NEXT LVL ${m.nextLevel} • ${m.remXp} XP</text>
  <rect x="110" y="544" width="${barW}" height="14" rx="7" fill="rgba(255,255,255,0.08)"/>
  ${fillW > 0 ? `<rect x="110" y="544" width="${fillW}" height="14" rx="7" fill="url(#t4Foil)"/>` : ''}

  <!-- كعب التذكرة الأيمن (Ticket Stub) -->
  <text x="1066" y="156" text-anchor="middle" font-family="Cairo" font-size="13" font-weight="800" fill="${foilBright}" letter-spacing="2">RANKING</text>
  <text x="1066" y="258" text-anchor="middle" font-family="Cairo" font-size="90" font-weight="900" fill="url(#t4Foil)">#${m.userRank}</text>
  <text x="1066" y="294" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="700" fill="${textMuted}">من أصل ${m.totalMembers} عضو</text>

  <line x1="956" y1="322" x2="1176" y2="322" stroke="${foilBright}" stroke-opacity="0.24"/>

  <text x="1066" y="362" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="800" fill="${textMuted}">BEST STREAK</text>
  <text x="1066" y="398" text-anchor="middle" font-family="Cairo" font-size="30" font-weight="900" fill="#ffffff">${m.bestStreak} DAYS</text>

  <rect x="976" y="422" width="180" height="32" rx="16" fill="${p}" fill-opacity="0.2" stroke="${foilBright}" stroke-opacity="0.35"/>
  <text x="1066" y="443" text-anchor="middle" font-family="Cairo" font-size="13" font-weight="800" fill="${foilBright}">BOARDING • VIP</text>

  <!-- الباركود الإجرائي -->
  <g>${barcodeBars.join('')}</g>
  <text x="1066" y="582" text-anchor="middle" font-family="Cairo" font-size="11" font-weight="700" fill="${textMuted}" letter-spacing="3">ID-${String(seed).padStart(6, '0')}</text>

  <!-- العلامة المائية أسفل البطاقة (50%) -->
  <text x="640" y="676" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="2">${WATERMARK_TEXT}</text>
</svg>
    `;
  },
};
