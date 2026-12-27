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

export const orbitalTelemetryTheme: CardTheme = {
  id: 'orbital_telemetry',
  number: 6,
  name: 'القمرة المدارية',
  shortName: 'القمرة المدارية',
  description: 'تصميم فضائي بمدارات كوكبية متقاطعة حول صورتك وخطوط قراءة دقيقة بألوان حسابك',
  aspectRatio: '16:9',
  width: 1280,
  height: 720,
  renderWidth: 3600,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);

    const spaceTop = mixColors('#03050c', m.primaryColor, 0.1);
    const spaceBot = mixColors('#070a16', m.secondaryColor, 0.12);
    const starTint = lightenColor(mixColors(p, s, 0.5), 0.72);
    const pBright = lightenColor(p, 0.45);
    const sBright = lightenColor(s, 0.45);

    // توليد نجوم متناسقة وثابتة
    const stars: string[] = [];
    for (let i = 0; i < 65; i++) {
      const sx = ((i * 197 + 43) % 1240) + 20;
      const sy = ((i * 131 + 29) % 680) + 20;
      const sr = i % 9 === 0 ? 2.1 : i % 4 === 0 ? 1.4 : 0.9;
      const op = (0.28 + ((i * 17) % 60) / 100).toFixed(2);
      stars.push(`<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${starTint}" opacity="${op}"/>`);
    }

    // شريط XP مقطّع كشاشة المركبة الفضائية
    const segments = 24;
    const filledSegments = Math.round((m.xpProgress / 100) * segments);
    const segSvg: string[] = [];
    for (let i = 0; i < segments; i++) {
      const x = 350 + i * 24;
      const isFilled = i < filledSegments;
      const col = isFilled ? mixColors(p, sBright, i / segments) : 'rgba(255,255,255,0.1)';
      segSvg.push(`<rect x="${x}" y="618" width="18" height="10" rx="2" fill="${col}"/>`);
    }

    const avatarSvg = params.avatarBase64
      ? `<image href="${params.avatarBase64}" x="556" y="216" width="168" height="168" preserveAspectRatio="xMidYMid slice" clip-path="url(#t6AvatarClip)" />`
      : `
        <circle cx="640" cy="300" r="84" fill="${mixColors('#0c1222', p, 0.28)}"/>
        <circle cx="640" cy="280" r="28" fill="${pBright}"/>
        <path d="M582 360 Q592 316 640 316 Q688 316 698 360 Z" fill="${pBright}"/>
      `;

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="t6Space" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0%" stop-color="${spaceTop}"/>
      <stop offset="60%" stop-color="#050812"/>
      <stop offset="100%" stop-color="${spaceBot}"/>
    </linearGradient>

    <radialGradient id="t6PlanetGlow" cx="50%" cy="100%" r="70%">
      <stop offset="0%" stop-color="${p}" stop-opacity="0.48"/>
      <stop offset="45%" stop-color="${s}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="${spaceTop}" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="t6CoreGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p}" stop-opacity="0.34"/>
      <stop offset="65%" stop-color="${s}" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="${p}" stop-opacity="0"/>
    </radialGradient>

    <linearGradient id="t6Accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${p}"/>
      <stop offset="100%" stop-color="${sBright}"/>
    </linearGradient>

    <filter id="t6Blur20"><feGaussianBlur stdDeviation="20"/></filter>
    <filter id="t6Blur6"><feGaussianBlur stdDeviation="6"/></filter>
    <clipPath id="t6AvatarClip"><circle cx="640" cy="300" r="84"/></clipPath>
  </defs>

  <!-- سماء الفضاء العميقة -->
  <rect width="1280" height="720" fill="url(#t6Space)"/>
  <g>${stars.join('')}</g>

  <!-- قوس الكوكب المتوهج في الأفق السفلي -->
  <ellipse cx="640" cy="740" rx="820" ry="180" fill="url(#t6PlanetGlow)"/>
  <circle cx="640" cy="1410" r="790" fill="${spaceTop}" stroke="url(#t6Accent)" stroke-width="3" stroke-opacity="0.72"/>
  <circle cx="640" cy="1410" r="790" fill="none" stroke="${pBright}" stroke-width="10" stroke-opacity="0.16" filter="url(#t6Blur6)"/>

  <!-- هالة النواة المركزية -->
  <circle cx="640" cy="300" r="220" fill="url(#t6CoreGlow)"/>

  <!-- مسارات المدارات الإهليلجية حول الصورة -->
  <g fill="none">
    <ellipse cx="640" cy="300" rx="188" ry="62" stroke="${pBright}" stroke-opacity="0.38" stroke-width="1.6" transform="rotate(-18 640 300)"/>
    <ellipse cx="640" cy="300" rx="224" ry="86" stroke="${sBright}" stroke-opacity="0.28" stroke-width="1.2" stroke-dasharray="6 8" transform="rotate(24 640 300)"/>
    <circle cx="640" cy="300" r="118" stroke="rgba(255,255,255,0.16)" stroke-width="1" stroke-dasharray="2 6"/>
    <!-- أقمار صناعية مضيئة على المدار -->
    <circle cx="468" cy="242" r="5" fill="${pBright}"/>
    <circle cx="818" cy="355" r="4.5" fill="${sBright}"/>
    <circle cx="520" cy="382" r="3" fill="#ffffff"/>
  </g>

  <!-- خطوط التوصيل الهندسية (Telemetry Leader Lines) -->
  <g stroke="rgba(255,255,255,0.22)" stroke-width="1.2" fill="none">
    <polyline points="496,246 430,206 106,206"/>
    <polyline points="496,356 420,404 106,404"/>
    <polyline points="784,246 850,206 1174,206"/>
    <polyline points="784,356 860,404 1174,404"/>
  </g>
  <circle cx="496" cy="246" r="4" fill="${pBright}"/>
  <circle cx="496" cy="356" r="4" fill="${sBright}"/>
  <circle cx="784" cy="246" r="4" fill="${pBright}"/>
  <circle cx="784" cy="356" r="4" fill="${sBright}"/>

  <!-- الهيدر العلوي الدقيق -->
  <line x1="64" y1="68" x2="450" y2="68" stroke="url(#t6Accent)" stroke-opacity="0.45" stroke-width="1.2"/>
  <line x1="830" y1="68" x2="1216" y2="68" stroke="url(#t6Accent)" stroke-opacity="0.45" stroke-width="1.2"/>
  <text x="640" y="75" text-anchor="middle" font-family="Cairo" font-size="22" font-weight="900" fill="#f8fafc" letter-spacing="1.4">${CARD_TITLE}</text>
  <text x="64" y="54" font-family="Cairo" font-size="11" font-weight="700" fill="${pBright}" letter-spacing="2">SECTOR • ${m.totalMembers}</text>
  <text x="1216" y="54" text-anchor="end" font-family="Cairo" font-size="11" font-weight="700" fill="${sBright}" letter-spacing="2">ORBIT • LVL ${m.level}</text>

  <!-- النواة المركزية: صورة العضو -->
  <circle cx="640" cy="300" r="92" fill="${spaceTop}" stroke="url(#t6Accent)" stroke-width="3.5"/>
  <circle cx="640" cy="300" r="85" fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1"/>
  ${avatarSvg}

  <!-- الاسم والمجموعة واللقب أسفل الصورة مباشرة -->
  <text x="640" y="454" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="34" font-weight="900" fill="#ffffff">${m.userName}</text>
  <text x="640" y="486" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="16" font-weight="700" fill="${pBright}">${m.groupName}</text>
  <rect x="495" y="502" width="290" height="32" rx="16" fill="${p}" fill-opacity="0.18" stroke="${sBright}" stroke-opacity="0.48"/>
  <text x="640" y="523" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="14" font-weight="800" fill="#f8fafc">${m.badgeTitle}</text>

  <!-- القراءات اليسرى -->
  <g>
    <text x="106" y="182" font-family="Cairo" font-size="12" font-weight="800" fill="${pBright}" letter-spacing="2">GROUP MESSAGES</text>
    <text x="106" y="256" font-family="Cairo" font-size="48" font-weight="900" fill="#ffffff">${formatCompactNumber(m.userCount)}</text>
    <text x="106" y="284" font-family="Cairo" font-size="14" font-weight="700" fill="#94a3b8">رسائل المجموعة</text>

    <text x="106" y="382" font-family="Cairo" font-size="12" font-weight="800" fill="${sBright}" letter-spacing="2">SHARE RATIO</text>
    <text x="106" y="456" font-family="Cairo" font-size="48" font-weight="900" fill="${sBright}">%${m.pct}</text>
    <text x="106" y="484" font-family="Cairo" font-size="14" font-weight="700" fill="#94a3b8">نسبة التفاعل</text>
  </g>

  <!-- القراءات اليمنى -->
  <g>
    <text x="1174" y="182" text-anchor="end" font-family="Cairo" font-size="12" font-weight="800" fill="${pBright}" letter-spacing="2">GLOBAL RANK</text>
    <text x="1174" y="256" text-anchor="end" font-family="Cairo" font-size="48" font-weight="900" fill="#ffffff">#${m.userRank}</text>
    <text x="1174" y="284" text-anchor="end" font-family="Cairo" font-size="14" font-weight="700" fill="#94a3b8">من أصل ${m.totalMembers} عضو</text>

    <text x="1174" y="382" text-anchor="end" font-family="Cairo" font-size="12" font-weight="800" fill="${sBright}" letter-spacing="2">TOTAL / STREAK</text>
    <text x="1174" y="456" text-anchor="end" font-family="Cairo" font-size="44" font-weight="900" fill="${pBright}">${formatCompactNumber(m.globalCount)}</text>
    <text x="1174" y="484" text-anchor="end" font-family="Cairo" font-size="14" font-weight="700" fill="#94a3b8">سلسلة النشاط: ${m.streakDays} يوم</text>
  </g>

  <!-- شريط XP المقطّع -->
  <text x="640" y="600" text-anchor="middle" font-family="Cairo" font-size="13" font-weight="800" fill="#cbd5e1" letter-spacing="1.5">LEVEL ${m.level}  •  ${m.currentXp} / ${m.stepXp} XP  (%${m.xpProgress})</text>
  <g>${segSvg.join('')}</g>

  <!-- العلامة المائية (50%) -->
  <text x="640" y="684" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="2">${WATERMARK_TEXT}</text>
</svg>
    `;
  },
};
