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

export const kyotoSplitTheme: CardTheme = {
  id: 'kyoto_split',
  number: 7,
  name: 'كيوتو المائلة',
  shortName: 'كيوتو المائلة',
  description: 'تصميم مربع بقصّة قُطرية جريئة وقمر متوهج وبوابة توري وبتلات متطايرة بألوان حسابك',
  aspectRatio: '1:1',
  width: 900,
  height: 900,
  renderWidth: 2400,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);

    const ink = mixColors('#0b0c12', m.primaryColor, 0.1);
    const upperBg1 = mixColors('#1b1322', m.primaryColor, 0.42);
    const upperBg2 = mixColors('#221728', m.secondaryColor, 0.36);
    const moonCore = lightenColor(s, 0.62);
    const pBright = lightenColor(p, 0.45);
    const sBright = lightenColor(s, 0.42);

    // بتلات متطايرة بخطوط ناعمة
    const petals = [
      [140, 180, 22], [290, 128, -18], [760, 190, 35],
      [690, 110, -40], [820, 310, 12], [540, 145, 50],
      [105, 420, -25], [780, 520, 28],
    ]
      .map(
        ([px, py, rot]) =>
          `<ellipse cx="${px}" cy="${py}" rx="7" ry="3.2" fill="${moonCore}" fill-opacity="0.62" transform="rotate(${rot} ${px} ${py})"/>`
      )
      .join('');

    // خطوط مطر مائلة ناعمة في الخلفية
    const rain = Array.from({ length: 14 }, (_, i) => {
      const rx = 60 + i * 62;
      const ry = (i * 53) % 240;
      return `<line x1="${rx}" y1="${ry}" x2="${rx - 44}" y2="${ry + 110}" stroke="#ffffff" stroke-opacity="0.06" stroke-width="1.2"/>`;
    }).join('');

    const barW = 740;
    const fillW = m.xpProgress > 0 ? Math.max(12, Math.round((barW * m.xpProgress) / 100)) : 0;

    const avatarSvg = params.avatarBase64
      ? `<image href="${params.avatarBase64}" x="108" y="294" width="164" height="164" preserveAspectRatio="xMidYMid slice" clip-path="url(#t7AvatarClip)" />`
      : `
        <circle cx="190" cy="376" r="82" fill="${mixColors('#191a24', p, 0.35)}"/>
        <circle cx="190" cy="356" r="27" fill="${moonCore}"/>
        <path d="M134 434 Q146 392 190 392 Q234 392 246 434 Z" fill="${moonCore}"/>
      `;

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900">
  <defs>
    <linearGradient id="t7Upper" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${upperBg1}"/>
      <stop offset="100%" stop-color="${upperBg2}"/>
    </linearGradient>

    <linearGradient id="t7Seam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${pBright}"/>
      <stop offset="100%" stop-color="${sBright}"/>
    </linearGradient>

    <radialGradient id="t7MoonGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${moonCore}" stop-opacity="0.92"/>
      <stop offset="52%" stop-color="${s}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="${s}" stop-opacity="0"/>
    </radialGradient>

    <filter id="t7Shadow" x="-15%" y="-15%" width="135%" height="140%">
      <feDropShadow dx="0" dy="14" stdDeviation="20" flood-color="#000000" flood-opacity="0.58"/>
    </filter>

    <clipPath id="t7AvatarClip"><circle cx="190" cy="376" r="82"/></clipPath>
    <clipPath id="t7MainClip"><rect width="900" height="900" rx="28"/></clipPath>
  </defs>

  <g clip-path="url(#t7MainClip)">
    <!-- النصف السفلي الداكن (Deep Ink) -->
    <rect width="900" height="900" fill="${ink}"/>

    <!-- القَصّة القُطرية العلوية (Diagonal Atmospheric Plane) -->
    <path d="M0 0 H900 V350 L0 535 Z" fill="url(#t7Upper)"/>

    <!-- المطر المائل -->
    <g>${rain}</g>

    <!-- القمر المتوهج -->
    <circle cx="678" cy="186" r="142" fill="url(#t7MoonGlow)"/>
    <circle cx="678" cy="186" r="76" fill="${moonCore}" fill-opacity="0.92"/>

    <!-- صورة ظلية لبوابة توري يابانية أنيقة -->
    <g fill="${darkenColor(ink, 0.25)}" opacity="0.78">
      <path d="M538 196 Q678 176 818 196 L810 212 Q678 194 546 212 Z"/>
      <rect x="572" y="226" width="212" height="12" rx="2"/>
      <rect x="602" y="206" width="18" height="225"/>
      <rect x="736" y="206" width="18" height="225"/>
      <rect x="670" y="202" width="16" height="32"/>
    </g>

    <!-- بتلات متطايرة -->
    <g>${petals}</g>

    <!-- خط الفصل القُطري المضيء -->
    <line x1="0" y1="535" x2="900" y2="350" stroke="url(#t7Seam)" stroke-width="4.5"/>
    <line x1="0" y1="543" x2="900" y2="358" stroke="url(#t7Seam)" stroke-opacity="0.24" stroke-width="1.5"/>

    <!-- شريط زخرفي عمودي أيسر -->
    <rect x="44" y="54" width="6" height="180" rx="3" fill="url(#t7Seam)"/>
    <text x="64" y="88" font-family="Cairo" font-size="24" font-weight="900" fill="#ffffff" letter-spacing="1">${CARD_TITLE}</text>
    <text x="64" y="122" font-family="${EMOJI_FONT_STACK}" font-size="16" font-weight="700" fill="${moonCore}">${m.groupName}</text>
    <text x="64" y="152" font-family="Cairo" font-size="13" font-weight="800" fill="rgba(255,255,255,0.65)" letter-spacing="2">RANK #${m.userRank} • LEVEL ${m.level}</text>

    <!-- بطاقة الهوية الزجاجية التي تعبر خط الفصل القُطري -->
    <g filter="url(#t7Shadow)">
      <rect x="64" y="274" width="772" height="204" rx="26" fill="${mixColors(ink, upperBg1, 0.28)}" fill-opacity="0.92" stroke="url(#t7Seam)" stroke-opacity="0.55" stroke-width="1.8"/>
    </g>

    <!-- ميدالية الصورة الرمزية -->
    <circle cx="190" cy="376" r="89" fill="${ink}" stroke="url(#t7Seam)" stroke-width="4"/>
    ${avatarSvg}

    <!-- بيانات العضو داخل البطاقة -->
    <text x="802" y="344" text-anchor="end" font-family="${EMOJI_FONT_STACK}" font-size="38" font-weight="900" fill="#ffffff">${m.userName}</text>
    <text x="802" y="382" text-anchor="end" font-family="${EMOJI_FONT_STACK}" font-size="17" font-weight="700" fill="${sBright}">${m.usernameLabel}</text>

    <rect x="448" y="406" width="354" height="42" rx="12" fill="${p}" fill-opacity="0.22" stroke="${pBright}" stroke-opacity="0.48"/>
    <text x="782" y="433" text-anchor="end" font-family="${EMOJI_FONT_STACK}" font-size="16" font-weight="800" fill="${moonCore}">${m.badgeTitle}</text>

    <!-- شبكة الإحصائيات السفلية (2×2 معمارية أنيقة) -->
    <g>
      <rect x="64" y="520" width="372" height="106" rx="18" fill="rgba(255,255,255,0.045)" stroke="${p}" stroke-opacity="0.28"/>
      <text x="408" y="556" text-anchor="end" font-family="Cairo" font-size="14" font-weight="700" fill="rgba(255,255,255,0.68)">رسائل المجموعة</text>
      <text x="408" y="604" text-anchor="end" font-family="Cairo" font-size="40" font-weight="900" fill="#ffffff">${formatCompactNumber(m.userCount)}</text>
      <text x="92" y="600" font-family="Cairo" font-size="22" font-weight="900" fill="${pBright}">%${m.pct}</text>

      <rect x="464" y="520" width="372" height="106" rx="18" fill="rgba(255,255,255,0.045)" stroke="${s}" stroke-opacity="0.28"/>
      <text x="808" y="556" text-anchor="end" font-family="Cairo" font-size="14" font-weight="700" fill="rgba(255,255,255,0.68)">الترتيب العام</text>
      <text x="808" y="604" text-anchor="end" font-family="Cairo" font-size="40" font-weight="900" fill="${moonCore}">#${m.userRank}</text>
      <text x="492" y="600" font-family="Cairo" font-size="15" font-weight="700" fill="rgba(255,255,255,0.55)">/ ${m.totalMembers}</text>

      <rect x="64" y="644" width="372" height="106" rx="18" fill="rgba(255,255,255,0.045)" stroke="${s}" stroke-opacity="0.28"/>
      <text x="408" y="680" text-anchor="end" font-family="Cairo" font-size="14" font-weight="700" fill="rgba(255,255,255,0.68)">الرسائل العامة</text>
      <text x="408" y="728" text-anchor="end" font-family="Cairo" font-size="40" font-weight="900" fill="#ffffff">${formatCompactNumber(m.globalCount)}</text>

      <rect x="464" y="644" width="372" height="106" rx="18" fill="rgba(255,255,255,0.045)" stroke="${p}" stroke-opacity="0.28"/>
      <text x="808" y="680" text-anchor="end" font-family="Cairo" font-size="14" font-weight="700" fill="rgba(255,255,255,0.68)">سلسلة النشاط</text>
      <text x="808" y="728" text-anchor="end" font-family="Cairo" font-size="40" font-weight="900" fill="${sBright}">${m.streakDays}</text>
      <text x="492" y="724" font-family="Cairo" font-size="14" font-weight="700" fill="rgba(255,255,255,0.55)">أفضل: ${m.bestStreak}</text>
    </g>

    <!-- شريط المستوى XP -->
    <text x="80" y="788" font-family="Cairo" font-size="14" font-weight="800" fill="${moonCore}">LEVEL ${m.level} • ${m.currentXp}/${m.stepXp} XP</text>
    <text x="820" y="788" text-anchor="end" font-family="Cairo" font-size="14" font-weight="800" fill="${pBright}">%${m.xpProgress}</text>
    <rect x="80" y="802" width="${barW}" height="12" rx="6" fill="rgba(255,255,255,0.1)"/>
    ${fillW > 0 ? `<rect x="80" y="802" width="${fillW}" height="12" rx="6" fill="url(#t7Seam)"/>` : ''}

    <!-- العلامة المائية (50%) -->
    <text x="450" y="860" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="2">${WATERMARK_TEXT}</text>
  </g>

  <rect x="1" y="1" width="898" height="898" rx="28" fill="none" stroke="url(#t7Seam)" stroke-opacity="0.32" stroke-width="2"/>
</svg>
    `;
  },
};
