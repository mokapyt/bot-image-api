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
import { renderPhotoAvatar } from './photo_loader.ts';

export const retro90sArcadeTheme: CardTheme = {
  id: 'retro_90s_arcade',
  number: 19,
  name: 'أركيد التسعينات',
  shortName: 'أركيد 90',
  description: 'طابع أجهزة ألعاب التسعينات وCRT بخطوط الشبكة المضيئة ومكعبات XP وأيقونات بكسل متجهة',
  aspectRatio: '16:9',
  category: 'classic',
  width: 1280,
  height: 720,
  renderWidth: 1600,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);
    const pBright = lightenColor(p, 0.25);
    const sBright = lightenColor(s, 0.25);
    const bgDark = darkenColor(mixColors(p, '#0a0714', 0.88), 0.14);
    const crtBg = mixColors(p, '#120d22', 0.86);

    // الصورة الرمزية بإطار كارتريدج ريترو ناعم
    const av = renderPhotoAvatar(
      params.avatarBase64,
      108,
      198,
      156,
      't19AvatarClip',
      'rounded',
      mixColors(p, '#1a1230', 0.65),
      pBright,
      20
    );

    // شريط XP مقطّع إلى 20 مكعباً مضيئاً بطابع ألعاب الـ 90s
    const totalBlocks = 20;
    const activeBlocks = Math.round((m.xpProgress / 100) * totalBlocks);
    const blocksSvg = Array.from({ length: totalBlocks })
      .map((_, i) => {
        const bx = 336 + i * 37;
        const filled = i < activeBlocks;
        const col = filled ? mixColors(p, sBright, i / Math.max(1, totalBlocks - 1)) : 'rgba(255,255,255,0.08)';
        return `<rect x="${bx}" y="410" width="29" height="30" rx="5" fill="${col}" ${filled ? `stroke="#ffffff" stroke-opacity="0.35" stroke-width="1"` : `stroke="${p}" stroke-opacity="0.18" stroke-width="1"`}/>`;
      })
      .join('\n');

    // نقاط LED لأيام النشاط (آخر 15 يوم)
    const last15 = m.dailyActivity.slice(-15);
    const maxAct = Math.max(1, ...last15);
    const ledsSvg = last15
      .map((val, i) => {
        const ratio = val / maxAct;
        const cx = 352 + i * 48;
        const fill = val === 0 ? 'rgba(255,255,255,0.1)' : ratio > 0.6 ? sBright : pBright;
        return `
          <rect x="${cx - 12}" y="582" width="24" height="16" rx="4" fill="${fill}" fill-opacity="${val === 0 ? 0.5 : 0.95}"/>
          ${val > 0 ? `<rect x="${cx - 8}" y="585" width="16" height="4" rx="2" fill="#ffffff" fill-opacity="0.45"/>` : ''}
        `;
      })
      .join('\n');

    // خطوط شبكة الأفق الريترو (Synthwave Perspective Floor)
    const gridLines = [
      'M0 540 L1280 540',
      'M0 568 L1280 568',
      'M0 604 L1280 604',
      'M0 650 L1280 650',
      'M0 704 L1280 704',
      'M640 520 L0 720',
      'M640 520 L210 720',
      'M640 520 L420 720',
      'M640 520 L640 720',
      'M640 520 L860 720',
      'M640 520 L1070 720',
      'M640 520 L1280 720',
    ]
      .map((d) => `<path d="${d}" stroke="${p}" stroke-opacity="0.22" stroke-width="1.3" fill="none"/>`)
      .join('');

    // نجوم بكسل مربعة صغيرة أعلى السماء
    const stars = [
      [140, 88, 5, pBright], [240, 62, 4, '#fff'], [410, 96, 6, sBright],
      [880, 74, 5, pBright], [990, 110, 4, '#fff'], [1140, 82, 6, sBright],
      [1080, 168, 4, pBright], [72, 174, 4, sBright], [560, 70, 3, '#fff'],
    ]
      .map(([sx, sy, sz, c]) => `<rect x="${sx}" y="${sy}" width="${sz}" height="${sz}" fill="${c}" fill-opacity="0.65"/>`)
      .join('');

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <clipPath id="t19Outer"><rect width="1280" height="720" rx="38"/></clipPath>
    <clipPath id="t19Screen"><rect x="44" y="80" width="1192" height="578" rx="30"/></clipPath>
    ${av.clipDef}
    <linearGradient id="t19Sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${bgDark}"/>
      <stop offset="65%" stop-color="${crtBg}"/>
      <stop offset="100%" stop-color="${mixColors(s, '#14081d', 0.8)}"/>
    </linearGradient>
    <linearGradient id="t19Sun" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${sBright}"/>
      <stop offset="100%" stop-color="${p}"/>
    </linearGradient>
    <linearGradient id="t19Border" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${pBright}"/>
      <stop offset="50%" stop-color="${sBright}"/>
      <stop offset="100%" stop-color="${p}"/>
    </linearGradient>
    <pattern id="t19Scan" width="4" height="6" patternUnits="userSpaceOnUse">
      <rect width="4" height="2" fill="#000000" fill-opacity="0.22"/>
    </pattern>
  </defs>

  <g clip-path="url(#t19Outer)">
    <!-- هيكل الجهاز الخارجي (Soft Retro Bezel) -->
    <rect width="1280" height="720" rx="38" fill="${darkenColor(bgDark, 0.2)}"/>

    <!-- شريط العنوان العلوي للأركيد -->
    <g>
      <circle cx="64" cy="42" r="7" fill="#ef4444"/>
      <circle cx="88" cy="42" r="7" fill="#f59e0b"/>
      <circle cx="112" cy="42" r="7" fill="#22c55e"/>
      <text x="138" y="49" font-family="Cairo" font-size="18" font-weight="900" fill="#f8fafc">${CARD_TITLE}</text>
      <!-- عداد 1UP / RANK بالأسلوب الكلاسيكي -->
      <rect x="1038" y="23" width="198" height="38" rx="12" fill="rgba(255,255,255,0.06)" stroke="${s}" stroke-opacity="0.55" stroke-width="1.6"/>
      <text x="1137" y="48" text-anchor="middle" font-family="Cairo" font-size="16" font-weight="900" fill="${sBright}">&#x200E;1UP  •  RANK #${String(m.userRank).padStart(2, '0')}&#x200E;</text>
    </g>

    <!-- شاشة CRT الداخلية بحواف ناعمة -->
    <g clip-path="url(#t19Screen)">
      <rect x="44" y="80" width="1192" height="578" rx="30" fill="url(#t19Sky)"/>

      <!-- شمس ريترو مخططة بالخلفية -->
      <g opacity="0.26">
        <circle cx="1010" cy="300" r="145" fill="url(#t19Sun)"/>
        <rect x="850" y="318" width="320" height="10" fill="${crtBg}"/>
        <rect x="850" y="340" width="320" height="13" fill="${crtBg}"/>
        <rect x="850" y="366" width="320" height="16" fill="${crtBg}"/>
        <rect x="850" y="396" width="320" height="20" fill="${crtBg}"/>
      </g>

      ${stars}
      ${gridLines}

      <!-- شريط المجموعة العلوي داخل الشاشة -->
      <rect x="84" y="108" width="1112" height="44" rx="14" fill="rgba(0,0,0,0.42)" stroke="${p}" stroke-opacity="0.45" stroke-width="1.5"/>
      <!-- أيقونة Gamepad SVG متجهة -->
      <g transform="translate(106, 118)">
        <rect x="0" y="4" width="34" height="18" rx="6" fill="none" stroke="${pBright}" stroke-width="2.2"/>
        <path d="M8 13 H16 M12 9 V17" stroke="${sBright}" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="24" cy="11" r="2" fill="${pBright}"/>
        <circle cx="28" cy="15" r="2" fill="${sBright}"/>
      </g>
      <text x="156" y="137" font-family="Cairo" font-size="15" font-weight="900" fill="${pBright}">&#x200E;STAGE:&#x200E;</text>
      <text x="224" y="137" font-family="${EMOJI_FONT_STACK}" font-size="16" font-weight="800" fill="#f8fafc">${m.groupName}</text>
      <text x="1170" y="137" text-anchor="end" font-family="Cairo" font-size="15" font-weight="900" fill="${sBright}">&#x200E;LVL ${String(m.level).padStart(2, '0')}  •  ${m.totalMembers} PLAYERS&#x200E;</text>

      <!-- اللوحة اليسرى: بطاقة اللاعب بإطار بيكسل/نيون -->
      <rect x="84" y="176" width="204" height="444" rx="22" fill="rgba(8,5,18,0.72)" stroke="${p}" stroke-opacity="0.55" stroke-width="2"/>
      <!-- زوايا نيون Pixel Brackets -->
      <path d="M98 202 V188 H112 M260 188 H274 V202 M98 594 V608 H112 M260 608 H274 V594" stroke="${sBright}" stroke-width="3" fill="none" stroke-linecap="round"/>

      <rect x="102" y="192" width="168" height="168" rx="24" fill="none" stroke="url(#t19Border)" stroke-width="4"/>
      ${av.content}

      <!-- شارة المستوى على شكل ميدالية بيكسل -->
      <rect x="116" y="382" width="140" height="42" rx="12" fill="${p}" fill-opacity="0.22" stroke="${pBright}" stroke-width="2"/>
      <text x="186" y="410" text-anchor="middle" font-family="Cairo" font-size="19" font-weight="900" fill="${pBright}">&#x200E;LV.${String(m.level).padStart(2, '0')}&#x200E;</text>

      <!-- أيقونة D-Pad + أزرار كديكور ريترو متجه -->
      <g transform="translate(114, 466)" opacity="0.85">
        <rect x="16" y="0" width="16" height="48" rx="4" fill="${p}" fill-opacity="0.28" stroke="${pBright}" stroke-width="1.5"/>
        <rect x="0" y="16" width="48" height="16" rx="4" fill="${p}" fill-opacity="0.28" stroke="${pBright}" stroke-width="1.5"/>
        <circle cx="24" cy="24" r="4" fill="${bgDark}"/>
        <circle cx="104" cy="30" r="10" fill="${s}" fill-opacity="0.45" stroke="${sBright}" stroke-width="2"/>
        <circle cx="132" cy="14" r="10" fill="${p}" fill-opacity="0.45" stroke="${pBright}" stroke-width="2"/>
      </g>
      <text x="186" y="558" text-anchor="middle" font-family="Cairo" font-size="13" font-weight="800" fill="#cbd5e1">أفضل سلسلة</text>
      <text x="186" y="592" text-anchor="middle" font-family="Cairo" font-size="24" font-weight="900" fill="${sBright}">&#x200E;${m.bestStreak} DAYS&#x200E;</text>

      <!-- هوية اللاعب بالوسط -->
      <text x="328" y="232" font-family="${EMOJI_FONT_STACK}" font-size="44" font-weight="900" fill="#ffffff">${m.userName}</text>
      <text x="328" y="268" font-family="${EMOJI_FONT_STACK}" font-size="18" font-weight="800" fill="${sBright}">${m.badgeTitle}  •  &#x200E;${m.usernameLabel}&#x200E;</text>

      <!-- شاشة النقاط الثلاث (Arcade Score Counters) -->
      <g>
        <!-- SCORE 1: Group Messages -->
        <rect x="324" y="294" width="278" height="84" rx="16" fill="rgba(8,5,18,0.72)" stroke="${p}" stroke-opacity="0.52" stroke-width="1.8"/>
        <text x="348" y="324" font-family="Cairo" font-size="13" font-weight="800" fill="#cbd5e1">رسائل المجموعة</text>
        <text x="348" y="362" font-family="Cairo" font-size="34" font-weight="900" fill="${pBright}">${formatCompactNumber(m.userCount)}</text>
        <text x="580" y="324" text-anchor="end" font-family="Cairo" font-size="12" font-weight="800" fill="${pSoftSafe(pBright)}">حصة: %${m.pct}</text>

        <!-- SCORE 2: Global Messages -->
        <rect x="620" y="294" width="278" height="84" rx="16" fill="rgba(8,5,18,0.72)" stroke="${s}" stroke-opacity="0.52" stroke-width="1.8"/>
        <text x="644" y="324" font-family="Cairo" font-size="13" font-weight="800" fill="#cbd5e1">الرسائل الشاملة</text>
        <text x="644" y="362" font-family="Cairo" font-size="34" font-weight="900" fill="${sBright}">${formatCompactNumber(m.globalCount)}</text>
        <text x="876" y="324" text-anchor="end" font-family="Cairo" font-size="12" font-weight="800" fill="#94a3b8">GLOBAL</text>

        <!-- SCORE 3: Streak (Heart/Flame Pixels) -->
        <rect x="916" y="294" width="280" height="84" rx="16" fill="rgba(8,5,18,0.72)" stroke="${p}" stroke-opacity="0.52" stroke-width="1.8"/>
        <text x="940" y="324" font-family="Cairo" font-size="13" font-weight="800" fill="#cbd5e1">السلسلة اليومية</text>
        <text x="940" y="362" font-family="Cairo" font-size="34" font-weight="900" fill="#ffffff">${m.streakDays} <tspan font-size="18" fill="${sBright}">يوم</tspan></text>
        <!-- أيقونة كأس Pixel SVG -->
        <g transform="translate(1140, 318)">
          <path d="M4 4 H28 V14 C28 21 22 26 16 26 C10 26 4 21 4 14 Z" fill="${s}" fill-opacity="0.28" stroke="${sBright}" stroke-width="2.2"/>
          <path d="M16 26 V33 M9 33 H23" stroke="${sBright}" stroke-width="2.4" stroke-linecap="round"/>
        </g>
      </g>

      <!-- شريط الطاقة / XP المقطّع بمكعبات -->
      <rect x="324" y="396" width="872" height="106" rx="18" fill="rgba(8,5,18,0.68)" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
      ${blocksSvg}
      <text x="336" y="482" font-family="Cairo" font-size="15" font-weight="900" fill="${pBright}">&#x200E;XP BAR: ${m.currentXp} / ${m.stepXp} (${m.xpProgress}%)&#x200E;</text>
      <text x="1182" y="482" text-anchor="end" font-family="Cairo" font-size="14" font-weight="800" fill="${sBright}">متبقٍ ${m.remXp} نقطة إلى المستوى ${m.nextLevel}</text>

      <!-- شريط نشاط آخر 15 يوماً بنمط LED -->
      <rect x="324" y="520" width="872" height="100" rx="18" fill="rgba(8,5,18,0.68)" stroke="${p}" stroke-opacity="0.34" stroke-width="1.5"/>
      <text x="344" y="554" font-family="Cairo" font-size="14" font-weight="800" fill="#cbd5e1">نبض آخر 15 يوماً</text>
      <text x="1180" y="554" text-anchor="end" font-family="Cairo" font-size="13" font-weight="900" fill="${pBright}">&#x200E;ACTIVE COMBO: x${m.streakDays}&#x200E;</text>
      ${ledsSvg}

      <!-- طبقة خطوط المسح الضوئي الخفيفة (CRT Scanlines) -->
      <rect x="44" y="80" width="1192" height="578" fill="url(#t19Scan)"/>
    </g>

    <!-- إطار الشاشة الزجاجي المضيء -->
    <rect x="44" y="80" width="1192" height="578" rx="30" fill="none" stroke="url(#t19Border)" stroke-width="3" stroke-opacity="0.72"/>

    <!-- العلامة المائية -->
    <text x="640" y="694" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="1.6">${WATERMARK_TEXT}</text>
    <rect x="1.5" y="1.5" width="1277" height="717" rx="37" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="3"/>
  </g>
</svg>
    `;
  },
};

function pSoftSafe(hex: string): string {
  return lightenColor(hex, 0.25);
}
