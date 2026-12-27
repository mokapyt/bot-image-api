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

export const androidMaterialYouTheme: CardTheme = {
  id: 'android_material_you',
  number: 18,
  name: 'أندرويد ماتيريال',
  shortName: 'أندرويد',
  description: 'تصميم Material You الناعم بحواف دائرية مرنة وطبقات لونية متناغمة تتغير حسب ألوان حسابك',
  aspectRatio: '16:9',
  category: 'classic',
  width: 1280,
  height: 720,
  renderWidth: 1600,
  renderSvg(params: UserCardRenderParams): string {
    const m = computeCardMetrics(params);
    const p = ensureReadableAccent(m.primaryColor, true);
    const s = ensureReadableAccent(m.secondaryColor, true);
    const pSoft = lightenColor(p, 0.35);
    const sSoft = lightenColor(s, 0.35);

    // لوحة ألوان Material You التوافقية (Tonal Surfaces)
    const bgDeep = darkenColor(mixColors(p, '#0f1318', 0.88), 0.1);
    const surface1 = mixColors(p, '#1b2028', 0.84);
    const surface2 = mixColors(p, '#232a34', 0.78);
    const surfaceAccent = mixColors(s, '#24222c', 0.78);
    const pillContainer = mixColors(p, '#151921', 0.64);

    // مسار موجة/قوس ناعم أعلى الخلفية بطابع Material 3 Expressive
    const barW = 696;
    const fillW = Math.max(0, Math.round((barW * m.xpProgress) / 100));
    const thumbX = 492 + Math.max(14, Math.min(barW - 14, fillW));

    const av = renderPhotoAvatar(
      params.avatarBase64,
      160,
      172,
      172,
      't18AvatarClip',
      'rounded',
      mixColors(p, '#171d24', 0.6),
      pSoft,
      58
    );

    // نقاط تفاعل آخر 14 يوم على شكل حبوب Material ناعمة
    const recent14 = m.dailyActivity.slice(-14);
    const maxAct = Math.max(1, ...recent14);
    const miniBarsSvg = recent14
      .map((val, idx) => {
        const ratio = val / maxAct;
        const h = Math.max(12, Math.round(ratio * 46));
        const x = 109 + idx * 20;
        const y = 558 - h;
        const barColor = ratio > 0.65 ? p : ratio > 0.3 ? mixColors(p, s, 0.45) : surface2;
        return `<rect x="${x}" y="${y}" width="14" height="${h}" rx="7" fill="${barColor}" fill-opacity="${val > 0 ? 0.92 : 0.45}"/>`;
      })
      .join('\n');

    return `
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <clipPath id="t18Outer"><rect width="1280" height="720" rx="46"/></clipPath>
    ${av.clipDef}
    <linearGradient id="t18Bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${mixColors(p, '#141922', 0.84)}"/>
      <stop offset="55%" stop-color="${bgDeep}"/>
      <stop offset="100%" stop-color="${mixColors(s, '#121319', 0.86)}"/>
    </linearGradient>
    <radialGradient id="t18Orb1" cx="15%" cy="18%" r="48%">
      <stop offset="0%" stop-color="${p}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${p}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="t18Orb2" cx="88%" cy="84%" r="52%">
      <stop offset="0%" stop-color="${s}" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="${s}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="t18Bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${p}"/>
      <stop offset="100%" stop-color="${sSoft}"/>
    </linearGradient>
    <filter id="t18Shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="16" flood-color="#000000" flood-opacity="0.3"/>
    </filter>
  </defs>

  <g clip-path="url(#t18Outer)">
    <!-- خلفية Material You ناعمة -->
    <rect width="1280" height="720" rx="46" fill="url(#t18Bg)"/>
    <rect width="1280" height="720" fill="url(#t18Orb1)"/>
    <rect width="1280" height="720" fill="url(#t18Orb2)"/>

    <!-- زخرفة أشكال Material التعبيرية الناعمة بالخلفية -->
    <circle cx="1170" cy="110" r="140" fill="${p}" fill-opacity="0.06"/>
    <rect x="980" y="-40" width="210" height="210" rx="74" transform="rotate(18 1085 65)" fill="${s}" fill-opacity="0.05"/>
    <rect x="-50" y="540" width="220" height="220" rx="82" transform="rotate(-14 60 650)" fill="${p}" fill-opacity="0.05"/>

    <!-- شريط الحالة العلوي بنمط أندرويد -->
    <g opacity="0.88">
      <!-- أيقونة إشارة وواي فاي وبطارية متجهة -->
      <g transform="translate(1152, 34)">
        <rect x="0" y="10" width="4" height="6" rx="1.5" fill="#e2e8f0"/>
        <rect x="6" y="6" width="4" height="10" rx="1.5" fill="#e2e8f0"/>
        <rect x="12" y="2" width="4" height="14" rx="1.5" fill="#e2e8f0"/>
        <path d="M26 11 C31 6 39 6 44 11 M29 14 C32.5 11 37.5 11 41 14" stroke="#e2e8f0" stroke-width="2" fill="none" stroke-linecap="round"/>
        <circle cx="35" cy="16.5" r="1.4" fill="#e2e8f0"/>
        <rect x="54" y="4" width="24" height="12" rx="4" fill="none" stroke="#e2e8f0" stroke-width="1.8"/>
        <rect x="57" y="7" width="14" height="6" rx="2" fill="${pSoft}"/>
        <rect x="79" y="8" width="2.5" height="4" rx="1" fill="#e2e8f0"/>
      </g>
      <text x="64" y="50" font-family="Cairo" font-size="18" font-weight="800" fill="#e2e8f0" fill-opacity="0.92">${CARD_TITLE}</text>
      <!-- حبة المجموعة أعلى المنتصف -->
      <rect x="500" y="26" width="280" height="36" rx="18" fill="${surface1}" fill-opacity="0.85" stroke="${p}" stroke-opacity="0.24" stroke-width="1.2"/>
      <circle cx="524" cy="44" r="5" fill="${p}"/>
      <text x="646" y="50" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="14" font-weight="700" fill="#e2e8f0">${m.groupName}</text>
    </g>

    <!-- البطاقة اليسرى: هوية المستخدم بأسلوب Pixel / Material You -->
    <g filter="url(#t18Shadow)">
      <rect x="56" y="92" width="380" height="538" rx="42" fill="${surface1}" fill-opacity="0.92" stroke="${p}" stroke-opacity="0.18" stroke-width="1.5"/>
    </g>

    <!-- شارة الترتيب العلوية داخل البطاقة اليسرى -->
    <rect x="86" y="118" width="116" height="34" rx="17" fill="${pillContainer}" stroke="${p}" stroke-opacity="0.32" stroke-width="1"/>
    <text x="144" y="141" text-anchor="middle" font-family="Cairo" font-size="14" font-weight="900" fill="${pSoft}">&#x200E;RANK #${m.userRank}&#x200E;</text>
    <text x="406" y="141" text-anchor="end" font-family="Cairo" font-size="13" font-weight="700" fill="#94a3b8">من ${m.totalMembers} عضو</text>

    <!-- الصورة الرمزية بحواف Squircle ناعمة + هالة خافتة -->
    <rect x="152" y="164" width="188" height="188" rx="64" fill="none" stroke="url(#t18Bar)" stroke-width="4" stroke-opacity="0.85"/>
    ${av.content}
    <!-- شارة المستوى المتداخلة -->
    <rect x="292" y="302" width="78" height="42" rx="21" fill="${p}" stroke="${bgDeep}" stroke-width="5"/>
    <text x="331" y="329" text-anchor="middle" font-family="Cairo" font-size="17" font-weight="900" fill="#071018">LV ${m.level}</text>

    <!-- الاسم واليوزر -->
    <text x="246" y="408" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="34" font-weight="900" fill="#f8fafc">${m.userName}</text>
    <text x="246" y="442" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="16" font-weight="700" fill="${pSoft}">&#x200E;${m.usernameLabel}&#x200E;</text>
    <rect x="148" y="458" width="196" height="32" rx="16" fill="${surfaceAccent}"/>
    <text x="246" y="479" text-anchor="middle" font-family="${EMOJI_FONT_STACK}" font-size="13" font-weight="800" fill="${sSoft}">${m.badgeTitle}</text>

    <!-- رسم مصغّر لآخر 14 يوماً بحبوب Material -->
    <rect x="86" y="504" width="320" height="96" rx="28" fill="${bgDeep}" fill-opacity="0.58"/>
    ${miniBarsSvg}
    <text x="246" y="586" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">إيقاع التفاعل — آخر 14 يوماً</text>

    <!-- اللوحة اليمنى العلوية: شريط التقدم السميك المميز لـ Material You -->
    <g filter="url(#t18Shadow)">
      <rect x="460" y="92" width="764" height="202" rx="42" fill="${surface1}" fill-opacity="0.92" stroke="${p}" stroke-opacity="0.16" stroke-width="1.5"/>
    </g>
    <text x="496" y="142" font-family="Cairo" font-size="22" font-weight="900" fill="#f8fafc">المستوى ${m.level}</text>
    <text x="616" y="142" font-family="Cairo" font-size="15" font-weight="700" fill="#94a3b8">إلى المستوى ${m.nextLevel}</text>
    <rect x="1064" y="114" width="124" height="44" rx="22" fill="${p}" fill-opacity="0.2" stroke="${p}" stroke-opacity="0.45" stroke-width="1.2"/>
    <text x="1126" y="143" text-anchor="middle" font-family="Cairo" font-size="18" font-weight="900" fill="${pSoft}">&#x200E;${m.xpProgress}%&#x200E;</text>

    <!-- مسار التقدم المقطوع (Material 3 Active/Inactive Track with Handle) -->
    <rect x="492" y="182" width="${barW}" height="32" rx="16" fill="${bgDeep}" fill-opacity="0.72"/>
    ${fillW > 0 ? `<rect x="492" y="182" width="${Math.max(32, fillW)}" height="32" rx="16" fill="url(#t18Bar)"/>` : ''}
    <rect x="${thumbX - 4}" y="172" width="8" height="52" rx="4" fill="#ffffff"/>

    <text x="496" y="256" font-family="Cairo" font-size="15" font-weight="800" fill="${pSoft}">&#x200E;${m.currentXp} / ${m.stepXp} XP&#x200E;</text>
    <text x="1186" y="256" text-anchor="end" font-family="Cairo" font-size="14" font-weight="700" fill="#cbd5e1">متبقٍ ${m.remXp} نقطة للمستوى التالي</text>

    <!-- شبكة الويدجت السفلية (4 بطاقات Material 3 Expressive ناعمة) -->
    <!-- ويدجت 1: رسائل القروب -->
    <g filter="url(#t18Shadow)">
      <rect x="460" y="318" width="370" height="146" rx="38" fill="${surface2}" stroke="${p}" stroke-opacity="0.16" stroke-width="1.4"/>
    </g>
    <rect x="488" y="348" width="58" height="58" rx="20" fill="${p}" fill-opacity="0.22"/>
    <g transform="translate(503, 363)">${SVG_ICONS_TL.chat(pSoft, 28)}</g>
    <text x="564" y="368" font-family="Cairo" font-size="15" font-weight="700" fill="#cbd5e1">رسائل المجموعة</text>
    <text x="564" y="416" font-family="Cairo" font-size="40" font-weight="900" fill="#ffffff">${formatCompactNumber(m.userCount)}</text>
    <rect x="706" y="344" width="96" height="30" rx="15" fill="${bgDeep}" fill-opacity="0.55"/>
    <text x="754" y="364" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="800" fill="${pSoft}">حصة: %${m.pct}</text>

    <!-- ويدجت 2: الرسائل الشاملة -->
    <g filter="url(#t18Shadow)">
      <rect x="854" y="318" width="370" height="146" rx="38" fill="${surface2}" stroke="${s}" stroke-opacity="0.18" stroke-width="1.4"/>
    </g>
    <rect x="882" y="348" width="58" height="58" rx="20" fill="${s}" fill-opacity="0.22"/>
    <g transform="translate(897, 363)">${SVG_ICONS_TL.globe(sSoft, 28)}</g>
    <text x="958" y="368" font-family="Cairo" font-size="15" font-weight="700" fill="#cbd5e1">الرسائل الشاملة</text>
    <text x="958" y="416" font-family="Cairo" font-size="40" font-weight="900" fill="#ffffff">${formatCompactNumber(m.globalCount)}</text>
    <text x="1194" y="364" text-anchor="end" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">كل المجموعات</text>

    <!-- ويدجت 3: السلسلة اليومية -->
    <g filter="url(#t18Shadow)">
      <rect x="460" y="484" width="370" height="146" rx="38" fill="${surfaceAccent}" stroke="${s}" stroke-opacity="0.24" stroke-width="1.4"/>
    </g>
    <rect x="488" y="514" width="58" height="58" rx="20" fill="${s}" fill-opacity="0.24"/>
    <g transform="translate(503, 529)">${SVG_ICONS_TL.flame(sSoft, 28)}</g>
    <text x="564" y="534" font-family="Cairo" font-size="15" font-weight="700" fill="#cbd5e1">سلسلة التفاعل</text>
    <text x="564" y="582" font-family="Cairo" font-size="40" font-weight="900" fill="${sSoft}">${m.streakDays}</text>
    <text x="640" y="582" font-family="Cairo" font-size="16" font-weight="700" fill="#cbd5e1">يوم</text>
    <text x="802" y="534" text-anchor="end" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">أعلى: ${m.bestStreak}</text>

    <!-- ويدجت 4: المركز والنمو -->
    <g filter="url(#t18Shadow)">
      <rect x="854" y="484" width="370" height="146" rx="38" fill="${surface1}" stroke="${p}" stroke-opacity="0.2" stroke-width="1.4"/>
    </g>
    <rect x="882" y="514" width="58" height="58" rx="20" fill="${p}" fill-opacity="0.22"/>
    <g transform="translate(897, 529)">${SVG_ICONS_TL.trendingUp(pSoft, 28)}</g>
    <text x="958" y="534" font-family="Cairo" font-size="15" font-weight="700" fill="#cbd5e1">الترتيب بالمجموعة</text>
    <text x="958" y="582" font-family="Cairo" font-size="40" font-weight="900" fill="#ffffff">&#x200E;#${m.userRank}&#x200E;</text>
    <text x="1194" y="582" text-anchor="end" font-family="Cairo" font-size="14" font-weight="700" fill="${pSoft}">من ${m.totalMembers}</text>

    <!-- العلامة المائية -->
    <text x="640" y="684" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="1.4">${WATERMARK_TEXT}</text>
    <!-- حد خارجي ناعم جداً -->
    <rect x="1.5" y="1.5" width="1277" height="717" rx="45" fill="none" stroke="${p}" stroke-opacity="0.28" stroke-width="3"/>
  </g>
</svg>
    `;
  },
};
