import type { CardTheme, UserCardRenderParams } from './types.ts';
import {
  CARD_TITLE,
  EMOJI_FONT_STACK,
  SVG_ICONS_TL as SVG_ICONS,
  WATERMARK_TEXT,
  computeCardMetrics,
  ensureReadableAccent,
  formatCompactNumber,
  lightenColor,
  mixColors,
} from './helpers.ts';
import { loadThemePhotoDataUri, renderPhotoAvatar } from './photo_loader.ts';

export const alpineFrostBentoTheme: CardTheme = {
  id: 'alpine_frost_bento',
  number: 12,
  name: 'قمم الألب',
  shortName: 'قمم الألب',
  description: 'خلفية جبال ألب ثلجية حقيقية مع شبكة بينتو زجاجية من 3 أعمدة وحلقة تقدم دائرية',
  aspectRatio: '16:9',
  category: 'enhanced',
  width: 1280,
  height: 720,
  renderWidth: 2560,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);
    const pBright = lightenColor(p, 0.35);
    const sBright = lightenColor(s, 0.3);
    const bgUri = loadThemePhotoDataUri('alpine_peaks.jpg');

    const av = renderPhotoAvatar(
      params.avatarBase64,
      106,
      150,
      128,
      't12AvClip',
      'rounded',
      mixColors('#0e1c2e', p, 0.25),
      pBright,
      26
    );

    const r = 104;
    const circ = 2 * Math.PI * r;
    const dashOffset = circ * (1 - Math.max(0, Math.min(100, m.xpProgress)) / 100);

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="t12Overlay" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#07111e" stop-opacity="0.52"/>
      <stop offset="100%" stop-color="#060c16" stop-opacity="0.68"/>
    </linearGradient>
    <linearGradient id="t12Glass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#142336" stop-opacity="0.74"/>
      <stop offset="100%" stop-color="#09121f" stop-opacity="0.82"/>
    </linearGradient>
    <linearGradient id="t12Ring" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${pBright}"/>
      <stop offset="100%" stop-color="${s}"/>
    </linearGradient>
    ${av.clipDef}
  </defs>

  <rect width="1280" height="720" fill="#091322"/>
  ${bgUri ? `<image href="${bgUri}" x="0" y="0" width="1280" height="720" preserveAspectRatio="xMidYMid slice"/>` : ''}
  <rect width="1280" height="720" fill="url(#t12Overlay)"/>

  <text x="640" y="54" text-anchor="middle" font-family="Cairo" font-size="18" font-weight="900" fill="#f8fafc" fill-opacity="0.92" letter-spacing="1.2">${CARD_TITLE}</text>

  <!-- العمود 1 (اليسار): الهوية والمستوى -->
  <rect x="64" y="100" width="372" height="528" rx="30" fill="url(#t12Glass)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
  ${av.content}
  <rect x="106" y="150" width="128" height="128" rx="26" fill="none" stroke="${pBright}" stroke-opacity="0.45" stroke-width="2"/>

  <text x="106" y="336" font-family="${EMOJI_FONT_STACK}" font-size="34" font-weight="900" fill="#ffffff">${m.userName}</text>
  <text x="106" y="370" font-family="Cairo" font-size="16" font-weight="700" fill="${pBright}">${m.usernameLabel}</text>
  <rect x="106" y="392" width="236" height="34" rx="17" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.14)"/>
  <text x="224" y="415" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="13" font-weight="800" fill="#e2e8f0">${m.badgeTitle}</text>

  <line x1="106" y1="458" x2="394" y2="458" stroke="rgba(255,255,255,0.12)"/>
  <text x="106" y="492" font-family="Cairo" font-size="12" font-weight="800" fill="#94a3b8" letter-spacing="1.5">CURRENT LEVEL</text>
  <text x="106" y="556" font-family="Cairo" font-size="58" font-weight="900" fill="#ffffff">${m.level}</text>
  <text x="394" y="520" text-anchor="end" font-family="Cairo" font-size="13" font-weight="700" fill="#cbd5e1">${m.groupName}</text>
  <text x="394" y="546" text-anchor="end" font-family="Cairo" font-size="12" font-weight="700" fill="${sBright}">سلسلة ${m.streakDays} يوم</text>

  <!-- العمود 2 (الوسط): حلقة XP الدائرية الكبيرة -->
  <rect x="462" y="100" width="356" height="528" rx="30" fill="url(#t12Glass)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
  <text x="640" y="152" text-anchor="middle" font-family="Cairo" font-size="14" font-weight="800" fill="#cbd5e1" letter-spacing="2">XP PROGRESS</text>

  <g transform="translate(640, 358)">
    <circle r="${r}" fill="none" stroke="rgba(255,255,255,0.11)" stroke-width="18"/>
    <circle r="${r}" fill="none" stroke="url(#t12Ring)" stroke-width="18" stroke-linecap="round"
            stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"
            transform="rotate(-90)"/>
    <text y="6" text-anchor="middle" font-family="Cairo" font-size="52" font-weight="900" fill="#ffffff">${m.xpProgress}%</text>
    <text y="38" text-anchor="middle" font-family="Cairo" font-size="14" font-weight="700" fill="${pBright}">إلى المستوى ${m.level + 1}</text>
  </g>

  <rect x="524" y="532" width="232" height="44" rx="22" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.14)"/>
  <text x="640" y="560" text-anchor="middle" font-family="Cairo" font-size="16" font-weight="900" fill="#f8fafc">${m.currentXp} / ${m.stepXp} XP</text>

  <!-- العمود 3 (اليمين): بطاقتان مكدّستان للرتبة والرسائل -->
  <rect x="844" y="100" width="372" height="248" rx="30" fill="url(#t12Glass)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
  <text x="886" y="152" font-family="Cairo" font-size="13" font-weight="800" fill="#94a3b8" letter-spacing="1.5">SERVER RANK</text>
  <text x="886" y="252" font-family="Cairo" font-size="78" font-weight="900" fill="#ffffff">#${m.userRank}</text>
  <text x="886" y="294" font-family="Cairo" font-size="14" font-weight="700" fill="${pBright}">من أصل ${m.totalMembers} عضو نشط</text>

  <rect x="844" y="372" width="372" height="256" rx="30" fill="url(#t12Glass)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5"/>
  <g transform="translate(886, 422)">
    <g transform="translate(0, 2)">${SVG_ICONS.chat(pBright, 22)}</g>
    <text x="36" y="19" font-family="Cairo" font-size="16" font-weight="800" fill="#cbd5e1">رسائل القروب</text>
    <text x="290" y="21" text-anchor="end" font-family="Cairo" font-size="26" font-weight="900" fill="#ffffff">${formatCompactNumber(m.userCount)}</text>
  </g>
  <line x1="886" y1="472" x2="1174" y2="472" stroke="rgba(255,255,255,0.1)"/>
  <g transform="translate(886, 502)">
    <g transform="translate(0, 2)">${SVG_ICONS.globe(pBright, 22)}</g>
    <text x="36" y="19" font-family="Cairo" font-size="16" font-weight="800" fill="#cbd5e1">الرسائل الشاملة</text>
    <text x="290" y="21" text-anchor="end" font-family="Cairo" font-size="26" font-weight="900" fill="#ffffff">${formatCompactNumber(m.globalCount)}</text>
  </g>
  <line x1="886" y1="548" x2="1174" y2="548" stroke="rgba(255,255,255,0.1)"/>
  <g transform="translate(886, 568)">
    <g transform="translate(0, 4)">${SVG_ICONS.trendingUp(sBright, 20)}</g>
    <text x="36" y="21" font-family="Cairo" font-size="15" font-weight="800" fill="#cbd5e1">نسبة التفاعل</text>
    <text x="290" y="22" text-anchor="end" font-family="Cairo" font-size="22" font-weight="900" fill="${sBright}">${m.pct}%</text>
  </g>

  <!-- العلامة المائية (50%) -->
  <text x="640" y="684" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="2">${WATERMARK_TEXT}</text>
</svg>`;
  },
};
