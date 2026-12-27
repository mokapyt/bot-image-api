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

export const oceanWavePlayerTheme: CardTheme = {
  id: 'ocean_wave_player',
  number: 10,
  name: 'موجات المحيط',
  shortName: 'موجات المحيط',
  description: 'خلفية أمواج محيطية حقيقية مع بطاقة زجاجية عائمة وموجة نشاط صوتية بألوان حسابك',
  aspectRatio: '16:9',
  category: 'enhanced',
  width: 1280,
  height: 720,
  renderWidth: 2560,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);
    const pBright = lightenColor(p, 0.38);
    const bgUri = loadThemePhotoDataUri('ocean_aerial.jpg');

    const av = renderPhotoAvatar(
      params.avatarBase64,
      198,
      166,
      148,
      't10AvClip',
      'rounded',
      mixColors('#07222c', p, 0.25),
      pBright,
      28
    );

    // موجة نشاط صوتية متوازنة (30 يوماً أو موجة تفاعلية مبنية من بيانات المستخدم)
    const barsCount = 54;
    const waveStartX = 200;
    const waveW = 880;
    const waveCenterY = 408;
    const activeBars = Math.round((m.xpProgress / 100) * barsCount);
    const slot = waveW / barsCount;
    const seedArr = m.dailyActivity;
    const waveSvg = Array.from({ length: barsCount }, (_, i) => {
      const sample = seedArr[i % seedArr.length] || 10;
      const harmonic = Math.abs(Math.sin(i * 0.42 + m.level) * 0.65 + Math.cos(i * 0.19) * 0.35);
      const h = Math.round(14 + (sample / Math.max(1, ...seedArr)) * 28 + harmonic * 32);
      const x = waveStartX + i * slot + 3;
      const active = i <= activeBars;
      return `<rect x="${x.toFixed(1)}" y="${(waveCenterY - h / 2).toFixed(1)}" width="${Math.max(4, slot - 7).toFixed(1)}" height="${h}" rx="3" fill="${active ? (i === activeBars ? '#ffffff' : pBright) : 'rgba(255,255,255,0.24)'}"/>`;
    }).join('');

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="t10Tint" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${mixColors('#04151c', p, 0.16)}" stop-opacity="0.58"/>
      <stop offset="50%" stop-color="#051318" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${mixColors('#041118', s, 0.12)}" stop-opacity="0.62"/>
    </linearGradient>
    <linearGradient id="t10Glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0c2630" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#06131a" stop-opacity="0.80"/>
    </linearGradient>
    <linearGradient id="t10Border" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${pBright}" stop-opacity="0.55"/>
      <stop offset="50%" stop-color="#ffffff" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="${s}" stop-opacity="0.45"/>
    </linearGradient>
    <filter id="t10Shadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="22" stdDeviation="26" flood-color="#000000" flood-opacity="0.52"/>
    </filter>
    ${av.clipDef}
  </defs>

  <rect width="1280" height="720" fill="#061a22"/>
  ${bgUri ? `<image href="${bgUri}" x="0" y="0" width="1280" height="720" preserveAspectRatio="xMidYMid slice"/>` : ''}
  <rect width="1280" height="720" fill="url(#t10Tint)"/>

  <!-- عنوان البطاقة العلوي -->
  <text x="640" y="54" text-anchor="middle" font-family="Cairo" font-size="18" font-weight="900" fill="#f8fafc" fill-opacity="0.92" letter-spacing="1.2">${CARD_TITLE}</text>

  <!-- البطاقة الزجاجية العائمة بأسلوب المشغّل -->
  <g filter="url(#t10Shadow)">
    <rect x="136" y="106" width="1008" height="498" rx="34" fill="url(#t10Glass)" stroke="url(#t10Border)" stroke-width="1.8"/>
  </g>
  <rect x="138" y="108" width="1004" height="2" rx="1" fill="#ffffff" fill-opacity="0.22"/>

  <!-- الصورة والهوية -->
  ${av.content}
  <rect x="198" y="166" width="148" height="148" rx="28" fill="none" stroke="${pBright}" stroke-opacity="0.45" stroke-width="2"/>

  <text x="382" y="218" font-family="${EMOJI_FONT_STACK}" font-size="42" font-weight="900" fill="#ffffff">${m.userName}</text>
  <text x="382" y="256" font-family="Cairo" font-size="19" font-weight="700" fill="${pBright}">${m.usernameLabel}  •  LEVEL ${m.level}</text>
  <rect x="382" y="274" width="230" height="34" rx="17" fill="rgba(255,255,255,0.09)" stroke="rgba(255,255,255,0.16)"/>
  <text x="497" y="297" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="14" font-weight="800" fill="#f1f5f9">${m.badgeTitle}</text>

  <!-- شارة الترتيب العلوية اليمنى -->
  <rect x="944" y="168" width="138" height="84" rx="22" fill="rgba(255,255,255,0.08)" stroke="${p}" stroke-opacity="0.45"/>
  <text x="1013" y="198" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="800" fill="#cbd5e1">GROUP RANK</text>
  <text x="1013" y="236" text-anchor="middle" font-family="Cairo" font-size="34" font-weight="900" fill="#ffffff">#${m.userRank}</text>
  <text x="1013" y="280" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="700" fill="rgba(226,232,240,0.72)">من ${m.totalMembers} عضو</text>

  <!-- موجة التفاعل الصوتية -->
  ${waveSvg}
  <text x="200" y="476" font-family="Cairo" font-size="14" font-weight="800" fill="rgba(226,232,240,0.85)">${m.currentXp} XP</text>
  <text x="640" y="476" text-anchor="middle" font-family="Cairo" font-size="13" font-weight="700" fill="${pBright}">&#x200E;LVL ${m.level}  •  ${m.xpProgress}%&#x200E;</text>
  <text x="1080" y="476" text-anchor="end" font-family="Cairo" font-size="14" font-weight="800" fill="rgba(226,232,240,0.85)">${m.stepXp} XP</text>

  <!-- شريط الإحصائيات السفلية المدمج بأيقونات SVG حقيقية -->
  <line x1="200" y1="504" x2="1080" y2="504" stroke="rgba(255,255,255,0.12)"/>
  <g transform="translate(212, 532)">
    <g transform="translate(0, 2)">${SVG_ICONS.chat(pBright, 20)}</g>
    <text x="32" y="18" font-family="Cairo" font-size="19" font-weight="900" fill="#ffffff">${formatCompactNumber(m.userCount)}</text>
    <text x="96" y="17" font-family="Cairo" font-size="13" font-weight="700" fill="rgba(226,232,240,0.75)">رسائل القروب</text>
  </g>
  <g transform="translate(510, 532)">
    <g transform="translate(0, 2)">${SVG_ICONS.globe(pBright, 20)}</g>
    <text x="32" y="18" font-family="Cairo" font-size="19" font-weight="900" fill="#ffffff">${formatCompactNumber(m.globalCount)}</text>
    <text x="96" y="17" font-family="Cairo" font-size="13" font-weight="700" fill="rgba(226,232,240,0.75)">الكلّي الشامل</text>
  </g>
  <g transform="translate(808, 532)">
    <g transform="translate(0, 2)">${SVG_ICONS.flame(lightenColor(s, 0.25), 20)}</g>
    <text x="32" y="18" font-family="Cairo" font-size="19" font-weight="900" fill="#ffffff">${m.streakDays}</text>
    <text x="72" y="17" font-family="Cairo" font-size="13" font-weight="700" fill="rgba(226,232,240,0.75)">يوم سلسلة • ${m.groupName}</text>
  </g>

  <!-- العلامة المائية (50%) -->
  <text x="640" y="676" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="2">${WATERMARK_TEXT}</text>
</svg>`;
  },
};
