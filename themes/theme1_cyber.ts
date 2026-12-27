import type { CardTheme, UserCardRenderParams } from './types.ts';
import {
  EMOJI_FONT_STACK,
  SVG_ICONS,
  computeCardMetrics,
  mixColors,
} from './helpers.ts';

export const cyberHudTheme: CardTheme = {
  id: 'cyber_hud',
  number: 1,
  name: 'السايبر النيوني',
  shortName: 'السايبر النيوني',
  description: 'عداد دائري نيوني متوهج وبطاقات تفاعل داكنة تتلون حسب صورة حسابك',
  aspectRatio: '16:9',
  width: 1150,
  height: 580,
  renderWidth: 3600,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const { primaryColor, secondaryColor } = m;

    const radius = 115;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - circumference * (Math.min(100, Math.max(0.1, Number(m.pct))) / 100);
    const glowTint = mixColors('#080608', primaryColor, 0.22);
    const glowTint2 = mixColors('#080608', secondaryColor, 0.16);

    const avatarImageTag = params.avatarBase64
      ? `
        <clipPath id="t1AvatarClip">
          <circle cx="55" cy="52" r="34" />
        </clipPath>
        <circle cx="55" cy="52" r="36" fill="${primaryColor}" stroke="#ffffff" stroke-width="2" />
        <image href="${params.avatarBase64}" x="21" y="18" width="68" height="68" preserveAspectRatio="xMidYMid slice" clip-path="url(#t1AvatarClip)" />
      `
      : `
        <circle cx="55" cy="52" r="32" fill="url(#avatarGlowGrad)" stroke="${primaryColor}" stroke-width="2" />
        <g transform="translate(40, 37)">
          ${SVG_ICONS.lightning(primaryColor, 30)}
        </g>
      `;

    return `
    <svg width="1150" height="580" viewBox="0 0 1150 580" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="neonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${primaryColor}" />
          <stop offset="100%" stop-color="${secondaryColor}" />
        </linearGradient>

        <linearGradient id="cardBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="rgba(24, 18, 28, 0.88)" />
          <stop offset="100%" stop-color="rgba(10, 8, 14, 0.96)" />
        </linearGradient>

        <linearGradient id="barGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${primaryColor}" />
          <stop offset="100%" stop-color="${secondaryColor}" />
        </linearGradient>

        <linearGradient id="avatarGlowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${glowTint}" />
          <stop offset="100%" stop-color="${glowTint2}" />
        </linearGradient>

        <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="softGlow" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
          <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(255, 255, 255, 0.03)" stroke-width="1" />
        </pattern>
      </defs>

      <!-- Background Base -->
      <rect width="1150" height="580" fill="#080608" />
      <rect width="1150" height="580" fill="url(#grid)" />

      <!-- Ambient Glowing Orbs -->
      <circle cx="250" cy="280" r="180" fill="${primaryColor}" fill-opacity="0.09" filter="url(#neonGlow)" />
      <circle cx="950" cy="180" r="150" fill="${secondaryColor}" fill-opacity="0.07" filter="url(#neonGlow)" />

      <!-- Tech Cyber HUD Corners -->
      <path d="M 25 55 L 25 25 L 55 25" stroke="${primaryColor}" stroke-width="3" fill="none" />
      <path d="M 1125 55 L 1125 25 L 1095 25" stroke="${secondaryColor}" stroke-width="3" fill="none" />
      <path d="M 25 525 L 25 555 L 55 555" stroke="${secondaryColor}" stroke-width="3" fill="none" />
      <path d="M 1125 525 L 1125 555 L 1095 555" stroke="${primaryColor}" stroke-width="3" fill="none" />

      <!-- Top Navigation HUD Bar -->
      <g transform="translate(575, 45)">
        <rect x="-260" y="-18" width="520" height="36" rx="18" fill="rgba(0,0,0,0.6)" stroke="${primaryColor}" stroke-width="1.5" stroke-opacity="0.8" />
        <g transform="translate(-195, -9)">${SVG_ICONS.lightning(primaryColor, 18)}</g>
        <text text-anchor="middle" y="6" fill="#ffffff" font-family="Cairo" font-weight="900" font-size="16" letter-spacing="1">
          My Card - بطاقتي
        </text>
        <g transform="translate(177, -9)">${SVG_ICONS.lightning(primaryColor, 18)}</g>
      </g>

      <!-- Left Side: Interactive Donut HUD Gauge -->
      <g transform="translate(250, 290)">
        <circle cx="0" cy="0" r="165" fill="none" stroke="rgba(255, 255, 255, 0.04)" stroke-width="1" />
        <circle cx="0" cy="0" r="145" fill="none" stroke="${primaryColor}" stroke-width="1.5" stroke-dasharray="6 12" stroke-opacity="0.4" />
        <circle cx="0" cy="0" r="130" fill="none" stroke="rgba(255, 255, 255, 0.06)" stroke-width="1" />

        <circle cx="0" cy="0" r="${radius}" fill="none" stroke="rgba(255, 255, 255, 0.08)" stroke-width="22" />
        <circle
          cx="0"
          cy="0"
          r="${radius}"
          fill="none"
          stroke="url(#neonGrad)"
          stroke-width="22"
          stroke-dasharray="${circumference}"
          stroke-dashoffset="${strokeDashoffset}"
          stroke-linecap="round"
          transform="rotate(-90)"
          filter="url(#neonGlow)"
        />

        <circle cx="0" cy="0" r="82" fill="#0c0a09" stroke="rgba(255,255,255,0.08)" stroke-width="1.5" />
        <circle cx="0" cy="0" r="76" fill="rgba(255,255,255,0.02)" />

        <g transform="translate(-10, -40)">${SVG_ICONS.lightning(primaryColor, 20)}</g>
        <text text-anchor="middle" y="10" fill="#ffffff" font-family="Cairo" font-weight="900" font-size="28">
          %${m.pct}
        </text>
        <text text-anchor="middle" y="32" fill="#94a3b8" font-family="Cairo" font-weight="700" font-size="11">
          حصة التفاعل بالقروب
        </text>
        <text text-anchor="middle" y="52" fill="${primaryColor}" font-family="Cairo" font-weight="800" font-size="12">
          LEVEL ${m.level}
        </text>
      </g>

      <!-- Right Side Bento Cards -->
      <g transform="translate(500, 95)">
        <!-- Card 1: User Identity -->
        <g transform="translate(0, 0)">
          <rect width="590" height="105" rx="16" fill="url(#cardBgGrad)" stroke="${primaryColor}" stroke-width="1.5" stroke-opacity="0.6" />
          <line x1="20" y1="0" x2="160" y2="0" stroke="${secondaryColor}" stroke-width="3" />
          ${avatarImageTag}

          <g transform="translate(558, 30)">
            <g transform="translate(0, -10)">
              <text text-anchor="end" fill="${secondaryColor}" font-family="${EMOJI_FONT_STACK}" font-weight="800" font-size="14">
                اللقب: ${m.badgeTitle}
              </text>
              <g transform="translate(14, -5)">${SVG_ICONS.mask(secondaryColor, 14)}</g>
            </g>
            <text text-anchor="end" y="24" fill="#ffffff" font-family="${EMOJI_FONT_STACK}" font-weight="900" font-size="21">
              ${m.userName}
            </text>
            <g transform="translate(0, 44)">
              <text text-anchor="end" fill="#94a3b8" font-family="${EMOJI_FONT_STACK}" font-weight="700" font-size="12">
                ${m.groupName}
              </text>
              <g transform="translate(14, -4)">${SVG_ICONS.pin('#94a3b8', 12)}</g>
            </g>
          </g>
        </g>

        <!-- Card 2: XP Level Progress -->
        <g transform="translate(0, 118)">
          <rect width="590" height="96" rx="16" fill="url(#cardBgGrad)" stroke="rgba(255, 255, 255, 0.1)" stroke-width="1" />
          <g transform="translate(558, 26)">
            <text text-anchor="end" fill="#fed7aa" font-family="Cairo" font-weight="800" font-size="14">
              المستوى: LEVEL ${m.level}
            </text>
            <g transform="translate(14, -5)">${SVG_ICONS.star(secondaryColor, 14)}</g>
          </g>
          <text x="25" y="28" text-anchor="start" direction="rtl" fill="#94a3b8" font-family="Cairo" font-weight="700" font-size="12">
            متبقي ${m.remXp} XP للمستوى ${m.nextLevel}
          </text>

          <g transform="translate(25, 48)">
            <rect width="540" height="22" rx="11" fill="rgba(0,0,0,0.6)" stroke="rgba(255,255,255,0.08)" stroke-width="1" />
            <rect width="${Math.max(16, (540 * m.xpProgress) / 100)}" height="22" rx="11" fill="url(#barGrad)" filter="url(#softGlow)" />
            <text x="270" y="16" text-anchor="middle" fill="#ffffff" font-family="Cairo" font-weight="900" font-size="12">
              ${m.xpProgress}% (${m.currentXp}/${m.stepXp} XP)
            </text>
          </g>
        </g>

        <!-- Card 3: Stats Grid -->
        <g transform="translate(0, 226)">
          <rect width="590" height="190" rx="18" fill="url(#cardBgGrad)" stroke="${secondaryColor}" stroke-width="1.2" stroke-opacity="0.4" />

          <g transform="translate(18, 18)">
            <rect width="170" height="154" rx="14" fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.06)" stroke-width="1" />
            <g transform="translate(85, 30)">${SVG_ICONS.chat('#38bdf8', 24)}</g>
            <text x="85" y="64" text-anchor="middle" fill="#94a3b8" font-family="Cairo" font-weight="700" font-size="12">رسائلك بالقروب</text>
            <text x="85" y="104" text-anchor="middle" fill="#ffffff" font-family="Cairo" font-weight="900" font-size="24">${m.userCount.toLocaleString('en-US')}</text>
            <text x="85" y="132" text-anchor="middle" fill="${primaryColor}" font-family="Cairo" font-weight="800" font-size="13">حصة: %${m.pct}</text>
          </g>

          <g transform="translate(210, 18)">
            <rect width="170" height="154" rx="14" fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.06)" stroke-width="1" />
            <g transform="translate(85, 30)">${SVG_ICONS.trophy('#f59e0b', 24)}</g>
            <text x="85" y="64" text-anchor="middle" fill="#94a3b8" font-family="Cairo" font-weight="700" font-size="12">الترتيب العام</text>
            <text x="85" y="104" text-anchor="middle" fill="#fef08a" font-family="Cairo" font-weight="900" font-size="24">#${m.userRank}</text>
            <text x="85" y="132" text-anchor="middle" fill="#cbd5e1" font-family="Cairo" font-weight="700" font-size="12">من أصل ${m.totalMembers} عضو</text>
          </g>

          <g transform="translate(402, 18)">
            <rect width="170" height="154" rx="14" fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.06)" stroke-width="1" />
            <g transform="translate(85, 30)">${SVG_ICONS.globe('#a855f7', 24)}</g>
            <text x="85" y="64" text-anchor="middle" fill="#94a3b8" font-family="Cairo" font-weight="700" font-size="12">التفاعل الشامل</text>
            <text x="85" y="104" text-anchor="middle" fill="#38bdf8" font-family="Cairo" font-weight="900" font-size="24">${m.globalCount.toLocaleString('en-US')}</text>
            <text x="85" y="132" text-anchor="middle" fill="#94a3b8" font-family="Cairo" font-weight="700" font-size="12">رسالة مسجلة</text>
          </g>
        </g>
      </g>

      <!-- Watermark -->
      <g transform="translate(575, 556)">
        <text text-anchor="middle" fill="#ffffff" fill-opacity="0.5" font-family="Cairo" font-weight="800" font-size="13" letter-spacing="1.5">
          Activity Tracker bot
        </text>
      </g>
    </svg>
    `;
  },
};
