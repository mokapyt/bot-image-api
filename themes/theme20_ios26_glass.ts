import type { CardTheme, UserCardRenderParams } from './types.ts';
import {
  CARD_TITLE,
  EMOJI_FONT_STACK,
  SVG_ICONS_TL,
  WATERMARK_TEXT,
  computeCardMetrics,
  darkenColor,
  ensureReadableAccent,
  formatCompactNumber,
  lightenColor,
  mixColors,
} from './helpers.ts';
import { renderPhotoAvatar } from './photo_loader.ts';

export const ios26LiquidGlassTheme: CardTheme = {
  id: 'ios26_liquid_glass',
  number: 20,
  name: 'iOS 26 الزجاج السائل',
  shortName: 'iOS 26',
  description: 'تصميم Liquid Glass الشفاف المستوحى من iOS 26 مع خلفية ضبابية انسيابية وانعكاسات زجاجية ناعمة',
  aspectRatio: '16:9',
  category: 'classic',
  width: 1280,
  height: 720,
  renderWidth: 1600,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);
    const pLight = lightenColor(p, 0.42);
    const sLight = lightenColor(s, 0.42);
    const deepA = darkenColor(mixColors(p, '#0a1020', 0.78), 0.16);
    const deepB = darkenColor(mixColors(s, '#110d24', 0.76), 0.14);

    const av = renderPhotoAvatar(
      params.avatarBase64,
      118,
      198,
      154,
      't20AvatarClip',
      'circle',
      mixColors(p, '#122035', 0.45),
      pLight,
      77
    );

    const barW = 736;
    const fillW = Math.max(0, Math.round((barW * m.xpProgress) / 100));
    const knobX = 434 + Math.max(12, Math.min(barW - 12, fillW));

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <clipPath id="t20Outer"><rect width="1280" height="720" rx="48"/></clipPath>
    ${av.clipDef}
    <!-- خلفية iOS 26 الحريرية الضبابية (Liquid Mesh Wallpaper) -->
    <linearGradient id="t20Base" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${deepA}"/>
      <stop offset="50%" stop-color="${mixColors(p, s, 0.5)}" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="${deepB}"/>
    </linearGradient>
    <radialGradient id="t20Mesh1" cx="18%" cy="22%" r="55%">
      <stop offset="0%" stop-color="${pLight}" stop-opacity="0.88"/>
      <stop offset="50%" stop-color="${p}" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="${p}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="t20Mesh2" cx="84%" cy="26%" r="54%">
      <stop offset="0%" stop-color="${sLight}" stop-opacity="0.78"/>
      <stop offset="48%" stop-color="${s}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${s}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="t20Mesh3" cx="56%" cy="88%" r="56%">
      <stop offset="0%" stop-color="${lightenColor(mixColors(p, s, 0.45), 0.35)}" stop-opacity="0.75"/>
      <stop offset="50%" stop-color="${p}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${deepA}" stop-opacity="0"/>
    </radialGradient>

    <!-- أسطح الزجاج السائل الشفاف (Liquid Glass Surfaces + Specular Rims) -->
    <linearGradient id="t20GlassPane" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.24"/>
      <stop offset="45%" stop-color="#ffffff" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.15"/>
    </linearGradient>
    <linearGradient id="t20GlassSoft" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.06"/>
    </linearGradient>
    <linearGradient id="t20Rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.82"/>
      <stop offset="35%" stop-color="#ffffff" stop-opacity="0.28"/>
      <stop offset="70%" stop-color="${pLight}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.62"/>
    </linearGradient>
    <linearGradient id="t20FluidBar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.92"/>
      <stop offset="45%" stop-color="${pLight}"/>
      <stop offset="100%" stop-color="${sLight}"/>
    </linearGradient>
    <linearGradient id="t20Sheen" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/>
      <stop offset="45%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>

    <filter id="t20BlurBg" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="38"/>
    </filter>
    <filter id="t20Shadow" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="18" stdDeviation="24" flood-color="#050814" flood-opacity="0.34"/>
    </filter>
  </defs>

  <g clip-path="url(#t20Outer)">
    <!-- خلفية ضبابية غنية بألوان المستخدم -->
    <rect width="1280" height="720" rx="48" fill="${deepA}"/>
    <rect width="1280" height="720" fill="url(#t20Base)"/>
    <g filter="url(#t20BlurBg)">
      <ellipse cx="260" cy="180" rx="340" ry="260" fill="${p}" fill-opacity="0.72"/>
      <ellipse cx="1040" cy="210" rx="360" ry="250" fill="${s}" fill-opacity="0.64"/>
      <ellipse cx="640" cy="610" rx="420" ry="210" fill="${mixColors(pLight, sLight, 0.5)}" fill-opacity="0.58"/>
      <circle cx="620" cy="280" r="190" fill="#ffffff" fill-opacity="0.18"/>
    </g>
    <rect width="1280" height="720" fill="url(#t20Mesh1)"/>
    <rect width="1280" height="720" fill="url(#t20Mesh2)"/>
    <rect width="1280" height="720" fill="url(#t20Mesh3)"/>
    <!-- شريط تموّج زجاجي ناعم في العمق -->
    <path d="M-80 460 C240 310 520 560 880 390 C1080 296 1220 380 1360 320 L1360 740 L-80 740 Z" fill="#ffffff" fill-opacity="0.06"/>
    <path d="M-40 240 C280 110 580 300 940 160 C1120 90 1240 150 1340 120" stroke="#ffffff" stroke-opacity="0.18" stroke-width="2" fill="none"/>

    <!-- Dynamic Island / Floating Capsule أعلى الوسط -->
    <g filter="url(#t20Shadow)">
      <rect x="456" y="28" width="368" height="44" rx="22" fill="rgba(12,18,32,0.52)" stroke="url(#t20Rim)" stroke-width="1.4"/>
      <circle cx="486" cy="50" r="6" fill="${pLight}"/>
      <text x="640" y="56" text-anchor="middle" font-family="Cairo" font-size="16" font-weight="800" fill="#ffffff">${CARD_TITLE}</text>
      <circle cx="794" cy="50" r="6" fill="${sLight}"/>
    </g>

    <!-- طبقة ظل خفيفة لزيادة وضوح النص فوق الضبابية -->
    <rect x="64" y="100" width="1152" height="538" rx="44" fill="rgba(8,12,24,0.28)" filter="url(#t20Shadow)"/>

    <!-- اللوحة الرئيسية: Liquid Glass Sheet -->
    <rect x="64" y="100" width="1152" height="538" rx="44" fill="url(#t20GlassPane)" stroke="url(#t20Rim)" stroke-width="2"/>
    <!-- انعكاس ضوء زجاجي علوي -->
    <path d="M108 102 H1172 C1196 102 1214 120 1214 144 V260 C920 180 420 220 66 280 V144 C66 120 84 102 108 102 Z" fill="url(#t20Sheen)"/>

    <!-- عمود الهوية الأيسر داخل لوح زجاجي منفصل عائم -->
    <rect x="96" y="132" width="290" height="474" rx="34" fill="rgba(10,16,30,0.26)" stroke="url(#t20Rim)" stroke-width="1.3"/>
    <!-- كبسولة المجموعة -->
    <rect x="122" y="152" width="238" height="32" rx="16" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.26)" stroke-width="1"/>
    <text x="241" y="173" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="13" font-weight="700" fill="#ffffff">${m.groupName}</text>

    <!-- صورة المستخدم الدائرية بحلقة زجاجية لامعة -->
    <circle cx="195" cy="275" r="84" fill="rgba(255,255,255,0.12)" stroke="url(#t20Rim)" stroke-width="3.5" transform="translate(46, 0)"/>
    <g transform="translate(46, 0)">
      ${av.content}
    </g>

    <!-- شارة الترتيب الزجاجية العائمة -->
    <rect x="266" y="314" width="90" height="36" rx="18" fill="rgba(12,18,32,0.58)" stroke="url(#t20Rim)" stroke-width="1.4"/>
    <text x="311" y="338" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="900" fill="#ffffff">&#x200E;#${m.userRank}&#x200E;</text>

    <!-- اسم المستخدم والمعلومات -->
    <text x="241" y="406" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="30" font-weight="900" fill="#ffffff">${m.userName}</text>
    <text x="241" y="438" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="15" font-weight="700" fill="${pLight}">&#x200E;${m.usernameLabel}&#x200E;</text>
    <rect x="145" y="454" width="192" height="30" rx="15" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.28)" stroke-width="1"/>
    <text x="241" y="474" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="12" font-weight="800" fill="#ffffff">${m.badgeTitle}</text>

    <!-- مؤشر المستوى الكبير داخل الكبسولة اليسرى -->
    <rect x="122" y="502" width="238" height="80" rx="24" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.24)" stroke-width="1"/>
    <text x="150" y="534" font-family="Cairo" font-size="12" font-weight="800" fill="rgba(255,255,255,0.78)">CURRENT LEVEL</text>
    <text x="150" y="566" font-family="Cairo" font-size="30" font-weight="900" fill="#ffffff">LV ${m.level}</text>
    <text x="336" y="560" text-anchor="end" font-family="Cairo" font-size="15" font-weight="800" fill="${sLight}">&#x200E;${m.xpProgress}%&#x200E;</text>

    <!-- القسم الأيمن: 3 صفوف زجاجية بتوازن iOS Control Center -->
    <!-- الصف 1: كبسولة المستوى وشريط السائل المضيء -->
    <rect x="412" y="132" width="772" height="172" rx="34" fill="rgba(10,16,30,0.24)" stroke="url(#t20Rim)" stroke-width="1.3"/>
    <text x="444" y="182" font-family="Cairo" font-size="22" font-weight="900" fill="#ffffff">التقدم نحو المستوى ${m.nextLevel}</text>
    <text x="1152" y="182" text-anchor="end" font-family="Cairo" font-size="18" font-weight="900" fill="${pLight}">&#x200E;${m.currentXp} / ${m.stepXp} XP&#x200E;</text>

    <!-- شريط السائل الزجاجي -->
    <rect x="434" y="210" width="${barW}" height="24" rx="12" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.3)" stroke-width="1"/>
    ${fillW > 0 ? `<rect x="434" y="210" width="${Math.max(24, fillW)}" height="24" rx="12" fill="url(#t20FluidBar)"/>` : ''}
    <!-- مقبض قطرة الزجاج -->
    <circle cx="${knobX}" cy="222" r="15" fill="#ffffff" fill-opacity="0.96" stroke="${pLight}" stroke-width="3"/>

    <text x="444" y="274" font-family="Cairo" font-size="14" font-weight="700" fill="rgba(255,255,255,0.8)">متبقٍ ${m.remXp} نقطة خبرة</text>
    <text x="1152" y="274" text-anchor="end" font-family="Cairo" font-size="14" font-weight="800" fill="rgba(255,255,255,0.9)">حصة التفاعل: %${m.pct}</text>

    <!-- الصف 2: بطاقتان زجاجيتان متقابلتان -->
    <rect x="412" y="326" width="374" height="132" rx="32" fill="url(#t20GlassSoft)" stroke="url(#t20Rim)" stroke-width="1.3"/>
    <rect x="438" y="356" width="52" height="52" rx="18" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>
    <g transform="translate(451, 369)">${SVG_ICONS_TL.chat('#ffffff', 26)}</g>
    <text x="508" y="378" font-family="Cairo" font-size="15" font-weight="700" fill="rgba(255,255,255,0.84)">رسائل المجموعة</text>
    <text x="508" y="426" font-family="Cairo" font-size="38" font-weight="900" fill="#ffffff">${formatCompactNumber(m.userCount)}</text>

    <rect x="810" y="326" width="374" height="132" rx="32" fill="url(#t20GlassSoft)" stroke="url(#t20Rim)" stroke-width="1.3"/>
    <rect x="836" y="356" width="52" height="52" rx="18" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.35)" stroke-width="1"/>
    <g transform="translate(849, 369)">${SVG_ICONS_TL.globe('#ffffff', 26)}</g>
    <text x="906" y="378" font-family="Cairo" font-size="15" font-weight="700" fill="rgba(255,255,255,0.84)">الرسائل الشاملة</text>
    <text x="906" y="426" font-family="Cairo" font-size="38" font-weight="900" fill="#ffffff">${formatCompactNumber(m.globalCount)}</text>

    <!-- الصف 3: شريط Dock الزجاجي السفلي (3 أقراص متناسقة) -->
    <rect x="412" y="478" width="772" height="128" rx="34" fill="rgba(10,16,30,0.28)" stroke="url(#t20Rim)" stroke-width="1.3"/>

    <!-- عنصر 1: الترتيب -->
    <text x="540" y="518" text-anchor="middle" font-family="Cairo" font-size="13" font-weight="700" fill="rgba(255,255,255,0.78)">الترتيب</text>
    <text x="540" y="562" text-anchor="middle" font-family="Cairo" font-size="34" font-weight="900" fill="#ffffff">&#x200E;#${m.userRank}&#x200E;</text>
    <text x="540" y="586" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="700" fill="${pLight}">من ${m.totalMembers} عضو</text>
    <line x1="668" y1="508" x2="668" y2="578" stroke="rgba(255,255,255,0.2)"/>

    <!-- عنصر 2: السلسلة -->
    <g transform="translate(754, 499)">${SVG_ICONS_TL.flame(sLight, 20)}</g>
    <text x="781" y="516" font-family="Cairo" font-size="13" font-weight="700" fill="rgba(255,255,255,0.78)">السلسلة</text>
    <text x="798" y="562" text-anchor="middle" font-family="Cairo" font-size="34" font-weight="900" fill="${sLight}">${m.streakDays}</text>
    <text x="798" y="586" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="700" fill="rgba(255,255,255,0.78)">يوم متواصل</text>
    <line x1="926" y1="508" x2="926" y2="578" stroke="rgba(255,255,255,0.2)"/>

    <!-- عنصر 3: أفضل سلسلة -->
    <text x="1056" y="518" text-anchor="middle" font-family="Cairo" font-size="13" font-weight="700" fill="rgba(255,255,255,0.78)">أفضل رقم</text>
    <text x="1056" y="562" text-anchor="middle" font-family="Cairo" font-size="34" font-weight="900" fill="#ffffff">${m.bestStreak}</text>
    <text x="1056" y="586" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="700" fill="${pLight}">أعلى سلسلة</text>

    <!-- العلامة المائية -->
    <text x="640" y="684" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="1.5">${WATERMARK_TEXT}</text>
    <rect x="1.5" y="1.5" width="1277" height="717" rx="47" fill="none" stroke="url(#t20Rim)" stroke-width="2.5"/>
  </g>
</svg>
    `;
  },
};
