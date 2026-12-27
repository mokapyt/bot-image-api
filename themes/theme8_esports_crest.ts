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

export const esportsCrestTheme: CardTheme = {
  id: 'esports_crest',
  number: 8,
  name: 'درع البطولة',
  shortName: 'درع البطولة',
  description: 'درع بطولات معدني متماثل بأجنحة هندسية وتأثير ألياف كربون يحيط بصورتك بألوان حسابك',
  aspectRatio: '1:1',
  width: 900,
  height: 900,
  renderWidth: 2400,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);

    const bg = mixColors('#08090d', m.primaryColor, 0.08);
    const steelDark = mixColors('#14171f', m.primaryColor, 0.14);
    const steelLight = lightenColor(mixColors(p, s, 0.5), 0.52);
    const pBright = lightenColor(p, 0.38);
    const sBright = lightenColor(s, 0.42);

    // نجوم المستوى أعلى الدرع (حتى 5 نجوم تعبر عن مستوى التقدم)
    const starCount = Math.min(5, Math.max(1, Math.ceil(m.level / 2)));
    const starsSvg = Array.from({ length: 5 }, (_, idx) => {
      const cx = 370 + idx * 40;
      const filled = idx < starCount;
      const cy = idx === 2 ? 124 : idx === 1 || idx === 3 ? 132 : 142;
      const size = idx === 2 ? 24 : 18;
      return `<g transform="translate(${cx}, ${cy})">${SVG_ICONS.star(filled ? sBright : 'rgba(255,255,255,0.16)', size)}</g>`;
    }).join('');

    const barW = 680;
    const fillW = m.xpProgress > 0 ? Math.max(12, Math.round((barW * m.xpProgress) / 100)) : 0;

    const avatarSvg = params.avatarBase64
      ? `<image href="${params.avatarBase64}" x="330" y="196" width="240" height="284" preserveAspectRatio="xMidYMid slice" clip-path="url(#t8ShieldClip)" />`
      : `
        <g clip-path="url(#t8ShieldClip)">
          <rect x="330" y="196" width="240" height="284" fill="${mixColors('#191d27', p, 0.28)}"/>
          <circle cx="450" cy="304" r="46" fill="${steelLight}"/>
          <path d="M364 480 Q380 368 450 368 Q520 368 536 480 Z" fill="${steelLight}"/>
        </g>
      `;

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900">
  <defs>
    <linearGradient id="t8Bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${mixColors(bg, p, 0.14)}"/>
      <stop offset="50%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="#050608"/>
    </linearGradient>

    <radialGradient id="t8Spot" cx="50%" cy="18%" r="58%">
      <stop offset="0%" stop-color="${p}" stop-opacity="0.34"/>
      <stop offset="55%" stop-color="${s}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="${bg}" stop-opacity="0"/>
    </radialGradient>

    <linearGradient id="t8Metal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${steelLight}"/>
      <stop offset="45%" stop-color="${p}"/>
      <stop offset="100%" stop-color="${s}"/>
    </linearGradient>

    <linearGradient id="t8WingL" x1="0" y1="0" x2="1" y2="0.5">
      <stop offset="0%" stop-color="${p}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="${p}" stop-opacity="0.72"/>
    </linearGradient>

    <linearGradient id="t8WingR" x1="1" y1="0" x2="0" y2="0.5">
      <stop offset="0%" stop-color="${s}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="${s}" stop-opacity="0.72"/>
    </linearGradient>

    <pattern id="t8Carbon" width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="12" height="12" fill="none"/>
      <path d="M0 6L6 0L12 6L6 12Z" fill="#ffffff" fill-opacity="0.028"/>
    </pattern>

    <filter id="t8Glow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="16" flood-color="${p}" flood-opacity="0.35"/>
    </filter>

    <clipPath id="t8ShieldClip">
      <path d="M450 202 L564 236 V344 C564 412 512 454 450 478 C388 454 336 412 336 344 V236 Z"/>
    </clipPath>
  </defs>

  <!-- خلفية ألياف الكربون مع بقعة الإضاءة العلوية -->
  <rect width="900" height="900" fill="url(#t8Bg)"/>
  <rect width="900" height="900" fill="url(#t8Carbon)"/>
  <rect width="900" height="900" fill="url(#t8Spot)"/>

  <!-- حواف هندسية في الزوايا -->
  <path d="M24 24 H130 L108 38 H38 V108 L24 130 Z" fill="url(#t8Metal)" opacity="0.65"/>
  <path d="M876 24 H770 L792 38 H862 V108 L876 130 Z" fill="url(#t8Metal)" opacity="0.65"/>
  <path d="M24 876 H130 L108 862 H38 V792 L24 770 Z" fill="url(#t8Metal)" opacity="0.65"/>
  <path d="M876 876 H770 L792 862 H862 V792 L876 770 Z" fill="url(#t8Metal)" opacity="0.65"/>

  <!-- العنوان العلوي -->
  <text x="450" y="68" text-anchor="middle" font-family="Cairo" font-size="22" font-weight="900" fill="#f8fafc" letter-spacing="1.5">${CARD_TITLE}</text>
  <line x1="250" y1="84" x2="650" y2="84" stroke="url(#t8Metal)" stroke-opacity="0.55" stroke-width="1.5"/>

  <!-- نجوم المستوى -->
  <g>${starsSvg}</g>

  <!-- الأجنحة الهندسية المتماثلة خلف الدرع -->
  <g opacity="0.92">
    <!-- الجناح الأيسر -->
    <polygon points="344,264 110,206 160,264 344,300" fill="url(#t8WingL)"/>
    <polygon points="338,314 146,284 198,334 342,352" fill="url(#t8WingL)" opacity="0.82"/>
    <polygon points="348,366 196,356 244,400 356,404" fill="url(#t8WingL)" opacity="0.62"/>
    <!-- الجناح الأيمن -->
    <polygon points="556,264 790,206 740,264 556,300" fill="url(#t8WingR)"/>
    <polygon points="562,314 754,284 702,334 558,352" fill="url(#t8WingR)" opacity="0.82"/>
    <polygon points="552,366 704,356 656,400 544,404" fill="url(#t8WingR)" opacity="0.62"/>
  </g>

  <!-- الدرع المعدني الرئيسي -->
  <g filter="url(#t8Glow)">
    <path d="M450 182 L584 222 V348 C584 426 522 476 450 502 C378 476 316 426 316 348 V222 Z"
          fill="${darkenColor(steelDark, 0.25)}" stroke="url(#t8Metal)" stroke-width="6"/>
    <path d="M450 194 L572 230 V346 C572 418 515 464 450 488 C385 464 328 418 328 346 V230 Z"
          fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5"/>
  </g>

  <!-- الصورة الرمزية داخل الدرع -->
  ${avatarSvg}

  <!-- شارة الرتبة المدمجة أسفل رأس الدرع -->
  <polygon points="384,462 516,462 500,504 450,522 400,504" fill="url(#t8Metal)" stroke="${darkenColor(bg, 0.5)}" stroke-width="3"/>
  <text x="450" y="498" text-anchor="middle" font-family="Cairo" font-size="24" font-weight="900" fill="#080a10">#${m.userRank}</text>

  <!-- شريط الاسم واللقب العريض (Banner Ribbon) -->
  <g>
    <polygon points="104,548 796,548 770,618 130,618" fill="${steelDark}" stroke="url(#t8Metal)" stroke-width="2"/>
    <text x="450" y="592" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="32" font-weight="900" fill="#ffffff">${m.userName}</text>
  </g>
  <text x="450" y="646" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="16" font-weight="800" fill="${steelLight}">${m.badgeTitle}  •  ${m.groupName}</text>

  <!-- منصة الإحصائيات المتماثلة (4 بطاقات مائلة خفيفاً) -->
  <g>
    <rect x="70" y="672" width="180" height="90" rx="14" fill="rgba(255,255,255,0.045)" stroke="${p}" stroke-opacity="0.35"/>
    <text x="160" y="702" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">رسائل المجموعة</text>
    <text x="160" y="744" text-anchor="middle" font-family="Cairo" font-size="32" font-weight="900" fill="#ffffff">${formatCompactNumber(m.userCount)}</text>

    <rect x="264" y="672" width="180" height="90" rx="14" fill="rgba(255,255,255,0.045)" stroke="${s}" stroke-opacity="0.35"/>
    <text x="354" y="702" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">نسبة التفاعل</text>
    <text x="354" y="744" text-anchor="middle" font-family="Cairo" font-size="32" font-weight="900" fill="${sBright}">%${m.pct}</text>

    <rect x="458" y="672" width="180" height="90" rx="14" fill="rgba(255,255,255,0.045)" stroke="${p}" stroke-opacity="0.35"/>
    <text x="548" y="702" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">الرسائل العامة</text>
    <text x="548" y="744" text-anchor="middle" font-family="Cairo" font-size="32" font-weight="900" fill="#ffffff">${formatCompactNumber(m.globalCount)}</text>

    <rect x="652" y="672" width="178" height="90" rx="14" fill="rgba(255,255,255,0.045)" stroke="${s}" stroke-opacity="0.35"/>
    <text x="741" y="702" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">سلسلة التفاعل</text>
    <text x="741" y="744" text-anchor="middle" font-family="Cairo" font-size="32" font-weight="900" fill="${pBright}">${m.streakDays}</text>
  </g>

  <!-- شريط XP أسفل الإحصائيات -->
  <text x="110" y="794" font-family="Cairo" font-size="13" font-weight="800" fill="${steelLight}">LEVEL ${m.level}  •  ${m.currentXp}/${m.stepXp} XP</text>
  <text x="790" y="794" text-anchor="end" font-family="Cairo" font-size="13" font-weight="800" fill="#cbd5e1">%${m.xpProgress}</text>
  <rect x="110" y="806" width="${barW}" height="12" rx="6" fill="rgba(255,255,255,0.1)"/>
  ${fillW > 0 ? `<rect x="110" y="806" width="${fillW}" height="12" rx="6" fill="url(#t8Metal)"/>` : ''}

  <!-- العلامة المائية (50%) -->
  <text x="450" y="862" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="2">${WATERMARK_TEXT}</text>
</svg>
    `;
  },
};
