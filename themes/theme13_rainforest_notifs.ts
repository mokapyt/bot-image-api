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

export const rainforestNotifsTheme: CardTheme = {
  id: 'rainforest_notifs',
  number: 13,
  name: 'أدغال المطر',
  shortName: 'أدغال المطر',
  description: 'خلفية غابات ضبابية زمردية مع رقم مستوى ضخم وبطاقات إشعارات زجاجية متراصة',
  aspectRatio: '16:9',
  category: 'enhanced',
  width: 1280,
  height: 720,
  renderWidth: 2560,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);
    const pBright = lightenColor(p, 0.36);
    const sBright = lightenColor(s, 0.34);
    const bgUri = loadThemePhotoDataUri('misty_forest.jpg');

    const av = renderPhotoAvatar(
      params.avatarBase64,
      686,
      152,
      78,
      't13AvClip',
      'circle',
      mixColors('#091c18', p, 0.28),
      pBright
    );

    const barW = 472;
    const fillW = m.xpProgress > 0 ? Math.max(10, Math.round((barW * m.xpProgress) / 100)) : 0;

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="t13Shade" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0%" stop-color="#05110d" stop-opacity="0.82"/>
      <stop offset="50%" stop-color="#071510" stop-opacity="0.54"/>
      <stop offset="100%" stop-color="#040d0b" stop-opacity="0.68"/>
    </linearGradient>
    <linearGradient id="t13Notif" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0d221c" stop-opacity="0.78"/>
      <stop offset="100%" stop-color="#06120e" stop-opacity="0.86"/>
    </linearGradient>
    ${av.clipDef}
  </defs>

  <rect width="1280" height="720" fill="#06130f"/>
  ${bgUri ? `<image href="${bgUri}" x="0" y="0" width="1280" height="720" preserveAspectRatio="xMidYMid slice"/>` : ''}
  <rect width="1280" height="720" fill="url(#t13Shade)"/>

  <!-- الترويسة -->
  <text x="78" y="60" font-family="Cairo" font-size="18" font-weight="900" fill="#f8fafc" fill-opacity="0.92" letter-spacing="1">${CARD_TITLE}</text>
  <text x="1202" y="60" text-anchor="end" font-family="Cairo" font-size="15" font-weight="700" fill="${pBright}">${m.groupName}</text>

  <!-- اليسار: مستوى عملاق + الاسم + شريط التقدم -->
  <text x="78" y="168" font-family="Cairo" font-size="16" font-weight="800" fill="${pBright}" letter-spacing="1">${m.usernameLabel}  •  RANK #${m.userRank}</text>
  <text x="68" y="380" font-family="Cairo" font-size="228" font-weight="900" fill="#ffffff" letter-spacing="-8">${m.level}</text>
  <text x="78" y="422" font-family="Cairo" font-size="18" font-weight="800" fill="#cbd5e1" letter-spacing="3">LEVEL</text>

  <text x="78" y="502" font-family="${EMOJI_FONT_STACK}" font-size="38" font-weight="900" fill="#ffffff">${m.userName}</text>
  <text x="78" y="538" font-family="${EMOJI_FONT_STACK}" font-size="16" font-weight="700" fill="${sBright}">${m.badgeTitle}</text>

  <rect x="78" y="568" width="${barW}" height="10" rx="5" fill="rgba(255,255,255,0.16)"/>
  ${fillW > 0 ? `<rect x="78" y="568" width="${fillW}" height="10" rx="5" fill="${pBright}"/>` : ''}
  <text x="78" y="604" font-family="Cairo" font-size="14" font-weight="800" fill="rgba(226,232,240,0.88)">${m.currentXp} / ${m.stepXp} XP</text>
  <text x="${78 + barW}" y="604" text-anchor="end" font-family="Cairo" font-size="14" font-weight="800" fill="${pBright}">${m.xpProgress}% إلى المستوى ${m.level + 1}</text>

  <!-- اليمين: 3 بطاقات إشعارات متراصة -->
  <!-- إشعار 1: البطاقة الشخصية -->
  <rect x="656" y="122" width="548" height="142" rx="26" fill="url(#t13Notif)" stroke="rgba(255,255,255,0.16)" stroke-width="1.4"/>
  ${av.content}
  <circle cx="725" cy="191" r="39" fill="none" stroke="${pBright}" stroke-opacity="0.55" stroke-width="2"/>
  <text x="790" y="182" font-family="${EMOJI_FONT_STACK}" font-size="24" font-weight="900" fill="#ffffff">${m.userName}</text>
  <text x="790" y="216" font-family="Cairo" font-size="15" font-weight="700" fill="${pBright}">المركز #${m.userRank} من ${m.totalMembers} عضو</text>
  <text x="1168" y="162" text-anchor="end" font-family="Cairo" font-size="13" font-weight="700" fill="#94a3b8">الآن</text>

  <!-- إشعار 2: رسائل القروب -->
  <rect x="656" y="290" width="548" height="142" rx="26" fill="url(#t13Notif)" stroke="rgba(255,255,255,0.16)" stroke-width="1.4"/>
  <rect x="686" y="322" width="78" height="78" rx="20" fill="${mixColors('#0d2b24', p, 0.35)}" stroke="${p}" stroke-opacity="0.45"/>
  <g transform="translate(709, 345)">${SVG_ICONS.chat(pBright, 32)}</g>
  <text x="790" y="352" font-family="Cairo" font-size="15" font-weight="800" fill="#cbd5e1">رسائل المجموعة</text>
  <text x="790" y="394" font-family="Cairo" font-size="36" font-weight="900" fill="#ffffff">${formatCompactNumber(m.userCount)}</text>
  <text x="1168" y="330" text-anchor="end" font-family="Cairo" font-size="13" font-weight="700" fill="#94a3b8">حصة: %${m.pct}</text>

  <!-- إشعار 3: الشامل + السلسلة -->
  <rect x="656" y="458" width="548" height="142" rx="26" fill="url(#t13Notif)" stroke="rgba(255,255,255,0.16)" stroke-width="1.4"/>
  <rect x="686" y="490" width="78" height="78" rx="20" fill="${mixColors('#1c1f14', s, 0.32)}" stroke="${s}" stroke-opacity="0.45"/>
  <g transform="translate(709, 513)">${SVG_ICONS.globe(sBright, 32)}</g>
  <text x="790" y="520" font-family="Cairo" font-size="15" font-weight="800" fill="#cbd5e1">إجمالي كل المجموعات</text>
  <text x="790" y="562" font-family="Cairo" font-size="36" font-weight="900" fill="#ffffff">${formatCompactNumber(m.globalCount)}</text>
  <g transform="translate(1078, 516)">
    ${SVG_ICONS.flame(sBright, 20)}
    <text x="26" y="16" font-family="Cairo" font-size="15" font-weight="900" fill="${sBright}">${m.streakDays} يوم</text>
  </g>

  <!-- العلامة المائية (50%) -->
  <text x="640" y="684" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="2">${WATERMARK_TEXT}</text>
</svg>`;
  },
};
