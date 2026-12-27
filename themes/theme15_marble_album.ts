import type { CardTheme, UserCardRenderParams } from './types.ts';
import {
  CARD_TITLE,
  EMOJI_FONT_STACK,
  SVG_ICONS,
  WATERMARK_TEXT,
  computeCardMetrics,
  ensureReadableAccent,
  formatCompactNumber,
  lightenColor,
  mixColors,
} from './helpers.ts';
import { loadThemePhotoDataUri, renderPhotoAvatar } from './photo_loader.ts';

export const marbleGalleryAlbumTheme: CardTheme = {
  id: 'marble_gallery_album',
  number: 15,
  name: 'رخام الفن',
  shortName: 'رخام الفن',
  description: 'لوحة فنية مربعة من الرخام الأسود بعروق ذهبية حقيقية بتصميم غلاف ألبوم فاخر',
  aspectRatio: '1:1',
  category: 'enhanced',
  width: 1000,
  height: 1000,
  renderWidth: 2200,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);
    const pBright = lightenColor(p, 0.35);
    const sBright = lightenColor(s, 0.32);
    const bgUri = loadThemePhotoDataUri('obsidian_marble.jpg');

    const av = renderPhotoAvatar(
      params.avatarBase64,
      86,
      438,
      142,
      't15AvClip',
      'rounded',
      mixColors('#151310', s, 0.24),
      sBright,
      30
    );

    const barW = 828;
    const fillW = m.xpProgress > 0 ? Math.max(12, Math.round((barW * m.xpProgress) / 100)) : 0;

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">
  <defs>
    <clipPath id="t15ArtClip">
      <rect x="44" y="44" width="912" height="466" rx="34"/>
    </clipPath>
    <linearGradient id="t15ArtFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0a0a0c" stop-opacity="0.45"/>
      <stop offset="65%" stop-color="#0a0a0c" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#0a0a0c" stop-opacity="0.72"/>
    </linearGradient>
    <linearGradient id="t15Accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${s}"/>
      <stop offset="100%" stop-color="${pBright}"/>
    </linearGradient>
    ${av.clipDef}
  </defs>

  <rect width="1000" height="1000" fill="#0b0b0e"/>

  <!-- غلاف الرخام الفني في الجزء العلوي -->
  <g clip-path="url(#t15ArtClip)">
    ${bgUri ? `<image href="${bgUri}" x="44" y="44" width="912" height="466" preserveAspectRatio="xMidYMid slice"/>` : `<rect x="44" y="44" width="912" height="466" fill="#18161a"/>`}
    <rect x="44" y="44" width="912" height="466" fill="url(#t15ArtFade)"/>
  </g>
  <rect x="44" y="44" width="912" height="466" rx="34" fill="none" stroke="url(#t15Accent)" stroke-opacity="0.38" stroke-width="1.8"/>

  <!-- شريط أعلى الغلاف -->
  <text x="86" y="102" font-family="Cairo" font-size="19" font-weight="900" fill="#f8fafc" letter-spacing="1.2">${CARD_TITLE}</text>
  <rect x="760" y="74" width="154" height="42" rx="21" fill="rgba(10,10,12,0.72)" stroke="${s}" stroke-opacity="0.5"/>
  <text x="837" y="101" text-anchor="middle" font-family="Cairo" font-size="16" font-weight="900" fill="${sBright}">LEVEL ${m.level}</text>

  <!-- شارة الرتبة الضخمة فوق زاوية الغلاف اليمنى -->
  <text x="910" y="468" text-anchor="end" font-family="Cairo" font-size="88" font-weight="900" fill="#ffffff" fill-opacity="0.92">#${m.userRank}</text>
  <text x="910" y="492" text-anchor="end" font-family="Cairo" font-size="14" font-weight="800" fill="${sBright}" letter-spacing="1.5">OF ${m.totalMembers} MEMBERS</text>

  <!-- الصورة الرمزية المربعة المتداخلة مع حافة الغلاف -->
  <rect x="80" y="432" width="154" height="154" rx="34" fill="#0b0b0e"/>
  ${av.content}
  <rect x="86" y="438" width="142" height="142" rx="30" fill="none" stroke="url(#t15Accent)" stroke-width="3.2"/>

  <!-- قسم الهوية السفلي -->
  <text x="86" y="646" font-family="${EMOJI_FONT_STACK}" font-size="44" font-weight="900" fill="#ffffff">${m.userName}</text>
  <text x="86" y="684" font-family="${EMOJI_FONT_STACK}" font-size="18" font-weight="700" fill="${sBright}">${m.badgeTitle}  •  &#x200E;${m.usernameLabel}&#x200E;</text>
  <text x="914" y="646" text-anchor="end" font-family="Cairo" font-size="16" font-weight="700" fill="#94a3b8">${m.groupName}</text>
  <g transform="translate(806, 666)">
    ${SVG_ICONS.flame(sBright, 20)}
    <text x="28" y="16" font-family="Cairo" font-size="16" font-weight="900" fill="${sBright}">${m.streakDays} يوم</text>
  </g>

  <!-- شبكة البطاقات الثلاث المتوازنة -->
  <rect x="86" y="720" width="262" height="114" rx="22" fill="rgba(255,255,255,0.045)" stroke="rgba(255,255,255,0.12)"/>
  <text x="112" y="758" font-family="Cairo" font-size="13" font-weight="700" fill="#94a3b8">رسائل القروب</text>
  <text x="112" y="806" font-family="Cairo" font-size="38" font-weight="900" fill="#ffffff">${formatCompactNumber(m.userCount)}</text>

  <rect x="369" y="720" width="262" height="114" rx="22" fill="rgba(255,255,255,0.045)" stroke="rgba(255,255,255,0.12)"/>
  <text x="395" y="758" font-family="Cairo" font-size="13" font-weight="700" fill="#94a3b8">نسبة التفاعل</text>
  <text x="395" y="806" font-family="Cairo" font-size="38" font-weight="900" fill="${pBright}">${m.pct}%</text>

  <rect x="652" y="720" width="262" height="114" rx="22" fill="rgba(255,255,255,0.045)" stroke="rgba(255,255,255,0.12)"/>
  <text x="678" y="758" font-family="Cairo" font-size="13" font-weight="700" fill="#94a3b8">الشامل بكل القروبات</text>
  <text x="678" y="806" font-family="Cairo" font-size="38" font-weight="900" fill="${sBright}">${formatCompactNumber(m.globalCount)}</text>

  <!-- شريط XP -->
  <text x="86" y="878" font-family="Cairo" font-size="14" font-weight="800" fill="#cbd5e1">XP PROGRESS  •  ${m.currentXp} / ${m.stepXp}</text>
  <text x="914" y="878" text-anchor="end" font-family="Cairo" font-size="14" font-weight="800" fill="${pBright}">${m.xpProgress}%</text>
  <rect x="86" y="892" width="${barW}" height="12" rx="6" fill="rgba(255,255,255,0.1)"/>
  ${fillW > 0 ? `<rect x="86" y="892" width="${fillW}" height="12" rx="6" fill="url(#t15Accent)"/>` : ''}

  <!-- العلامة المائية (50%) -->
  <text x="500" y="958" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="2">${WATERMARK_TEXT}</text>
</svg>`;
  },
};
