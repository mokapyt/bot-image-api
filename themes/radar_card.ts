import {
  WATERMARK_TEXT,
  cleanText,
  darkenColor,
  ensureReadableAccent,
  escapeXml,
  formatCompactNumber,
  lightenColor,
  mixColors,
  sanitizeHex,
} from './helpers.ts';

export interface RadarRenderParams {
  groupName?: string;
  hourlyData?: Record<string, number> | number[];
  primaryColor?: string;
  secondaryColor?: string;
  dateLabel?: string;
}

interface RadarPeriodDef {
  id: string;
  label: string;
  range: string;
  hours: number[];
  icon: (color: string, size?: number) => string;
}

// توحيد فترات اليوم الستة بين الصورة والكابشن تماماً (24 ساعة كاملة بدون فجوات أو تكرار)
export const RADAR_PERIOD_DEFS: RadarPeriodDef[] = [
  {
    id: 'dawn',
    label: 'الفجر',
    range: '02–05',
    hours: [2, 3, 4, 5],
    icon: (c, s = 22) => `
      <svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 3v3M5.6 7.6l2.1 2.1M18.4 7.6l-2.1 2.1M3 17h18M7 17a5 5 0 0 1 10 0"/>
      </svg>`,
  },
  {
    id: 'morning',
    label: 'الصباح',
    range: '06–11',
    hours: [6, 7, 8, 9, 10, 11],
    icon: (c, s = 22) => `
      <svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round">
        <circle cx="12" cy="12" r="4" fill="${c}" fill-opacity="0.25"/>
        <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>
      </svg>`,
  },
  {
    id: 'noon',
    label: 'الظهر',
    range: '12–14',
    hours: [12, 13, 14],
    icon: (c, s = 22) => `
      <svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round">
        <circle cx="12" cy="12" r="5" fill="${c}" fill-opacity="0.35"/>
        <path d="M12 1v2M12 21v2M1 12h2M21 12h2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/>
      </svg>`,
  },
  {
    id: 'afternoon',
    label: 'العصر',
    range: '15–17',
    hours: [15, 16, 17],
    icon: (c, s = 22) => `
      <svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 16h18M7 16a5 5 0 0 1 10 0M12 4v3M6 9l1.5 1.5M18 9l-1.5 1.5M8 20h8"/>
      </svg>`,
  },
  {
    id: 'evening',
    label: 'المساء',
    range: '18–20',
    hours: [18, 19, 20],
    icon: (c, s = 22) => `
      <svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.8 6.8 0 0 0 9.8 9.8Z" fill="${c}" fill-opacity="0.22"/>
      </svg>`,
  },
  {
    id: 'night',
    label: 'الليل',
    range: '21–01',
    hours: [21, 22, 23, 0, 1],
    icon: (c, s = 22) => `
      <svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17.5 14.5A6.5 6.5 0 1 1 9.5 6.5a5 5 0 0 0 8 8Z" fill="${c}" fill-opacity="0.2"/>
        <circle cx="18" cy="5.5" r="1.2" fill="${c}" stroke="none"/>
        <circle cx="20.5" cy="9" r="0.9" fill="${c}" stroke="none"/>
      </svg>`,
  },
];

function normalizeHourlyArray(raw?: Record<string, number> | number[]): number[] {
  const arr = Array(24).fill(0);
  if (!raw) return arr;
  if (Array.isArray(raw)) {
    for (let i = 0; i < 24; i++) {
      arr[i] = Math.max(0, Number(raw[i] || 0) || 0);
    }
  } else if (typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) {
      const idx = parseInt(k, 10);
      if (idx >= 0 && idx < 24) {
        arr[idx] = Math.max(0, Number(v || 0) || 0);
      }
    }
  }
  return arr;
}

export function renderRadarSvg(params: RadarRenderParams): string {
  const W = 1280;
  const H = 900;
  const pRaw = sanitizeHex(params.primaryColor, '#38bdf8');
  const sRaw = sanitizeHex(params.secondaryColor, '#f59e0b');
  const p = ensureReadableAccent(pRaw, true);
  const s = ensureReadableAccent(sRaw, true);
  const pBright = lightenColor(p, 0.35);
  const sBright = lightenColor(s, 0.35);
  const bgBase = mixColors('#070b14', pRaw, 0.08);
  const panelBg = mixColors('#0e1525', pRaw, 0.08);

  const safeGroup = escapeXml(cleanText(params.groupName || 'المجموعة') || 'المجموعة');
  const safeDate = escapeXml(cleanText(params.dateLabel || 'توزيع نشاط 24 ساعة'));

  const hourly = normalizeHourlyArray(params.hourlyData);
  const totalMessages = hourly.reduce((acc, v) => acc + v, 0);

  const periodStats = RADAR_PERIOD_DEFS.map((def) => {
    const count = def.hours.reduce((acc, h) => acc + (hourly[h] || 0), 0);
    return {
      ...def,
      count,
      pct: totalMessages > 0 ? Math.round((count / totalMessages) * 1000) / 10 : 0,
    };
  });

  const maxPeriodCount = Math.max(1, ...periodStats.map((x) => x.count));
  const peakIdx =
    totalMessages > 0
      ? periodStats.reduce((best, cur, idx, arr) => (cur.count > arr[best].count ? idx : best), 0)
      : 0;
  const peak = periodStats[peakIdx];

  const quietIdx =
    totalMessages > 0
      ? periodStats.reduce((best, cur, idx, arr) => (cur.count < arr[best].count ? idx : best), 0)
      : 0;
  const quiet = periodStats[quietIdx];

  const peakHourVal = Math.max(...hourly);
  const peakHourIdx = peakHourVal > 0 ? hourly.indexOf(peakHourVal) : -1;
  const peakHourLabel =
    peakHourIdx >= 0 ? `${String(peakHourIdx).padStart(2, '0')}:00` : '--:--';

  // هندسة الرادار السداسي في القسم الأيسر
  const cx = 415;
  const cy = 412;
  const maxR = 182;
  const levels = [0.25, 0.5, 0.75, 1.0];

  const getPoint = (idx: number, radius: number) => {
    const angle = -Math.PI / 2 + (idx * Math.PI * 2) / 6;
    return {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
      angle,
    };
  };

  // حلقات الشبكة (سداسية ناعمة + دائرة خارجية)
  const ringsSvg = levels
    .map((lvl, i) => {
      const r = maxR * lvl;
      const pts = periodStats
        .map((_, idx) => {
          const pt = getPoint(idx, r);
          return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
        })
        .join(' ');
      const tickVal = totalMessages > 0 ? Math.round(maxPeriodCount * lvl) : Math.round(lvl * 100);
      const tickLabel = totalMessages > 0 ? formatCompactNumber(tickVal) : `${tickVal}%`;
      return `
        <polygon points="${pts}" fill="${i === levels.length - 1 ? 'rgba(255,255,255,0.02)' : 'none'}"
                 stroke="rgba(255,255,255,${i === levels.length - 1 ? '0.18' : '0.09'})" stroke-width="${i === levels.length - 1 ? 1.8 : 1.2}"/>
        <text x="${cx + 8}" y="${(cy - r + 14).toFixed(1)}" font-family="Cairo" font-size="11" font-weight="700" fill="rgba(226,232,240,0.42)">${tickLabel}</text>
      `;
    })
    .join('');

  // محاور الزوايا الـ 6
  const spokesSvg = periodStats
    .map((_, idx) => {
      const outer = getPoint(idx, maxR);
      return `<line x1="${cx}" y1="${cy}" x2="${outer.x.toFixed(1)}" y2="${outer.y.toFixed(1)}" stroke="rgba(255,255,255,0.11)" stroke-width="1.3"/>`;
    })
    .join('');

  // مضلع البيانات الفعلي
  const dataPoints = periodStats.map((st, idx) => {
    const ratio = totalMessages > 0 ? Math.max(0.08, st.count / maxPeriodCount) : 0.08;
    const pt = getPoint(idx, maxR * ratio);
    return { ...pt, st, idx };
  });
  const polygonStr = dataPoints.map((d) => `${d.x.toFixed(1)},${d.y.toFixed(1)}`).join(' ');

  // نقاط القمم + توهج الذروة
  const dotsSvg = dataPoints
    .map((d) => {
      const isPeak = totalMessages > 0 && d.idx === peakIdx;
      return `
        ${isPeak ? `<circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="20" fill="${s}" fill-opacity="0.24"/>` : ''}
        <circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="${isPeak ? 9 : 6.5}"
                fill="${isPeak ? sBright : '#ffffff'}" stroke="${isPeak ? s : p}" stroke-width="${isPeak ? 3.5 : 3}"/>
      `;
    })
    .join('');

  // تسميات الفترات الست حول الرادار مع أيقونات SVG حقيقية (صفر إيموجي)
  const labelsSvg = periodStats
    .map((st, idx) => {
      const isPeak = totalMessages > 0 && idx === peakIdx;
      const dist = idx === 0 || idx === 3 ? maxR + 56 : maxR + 62;
      const pt = getPoint(idx, dist);
      let anchor: 'middle' | 'start' | 'end' = 'middle';
      let dx = 0;
      let dy = 0;
      if (idx === 0) {
        dy = -4;
      } else if (idx === 3) {
        dy = 4;
      } else if (idx === 1 || idx === 2) {
        anchor = 'start';
        dx = 12;
      } else {
        anchor = 'end';
        dx = -12;
      }
      const boxW = 136;
      const boxH = 64;
      let bx = pt.x - boxW / 2;
      if (anchor === 'start') bx = pt.x - 16 + dx;
      if (anchor === 'end') bx = pt.x - boxW + 16 + dx;
      const by = pt.y - boxH / 2 + dy;

      const accent = isPeak ? sBright : pBright;
      return `
        <g transform="translate(${bx.toFixed(1)}, ${by.toFixed(1)})">
          <rect width="${boxW}" height="${boxH}" rx="14"
                fill="${isPeak ? mixColors('#1b1a29', s, 0.25) : 'rgba(15,23,42,0.88)'}"
                stroke="${isPeak ? s : 'rgba(255,255,255,0.14)'}" stroke-width="${isPeak ? 1.8 : 1}"/>
          <g transform="translate(14, 11)">${st.icon(accent, 22)}</g>
          <text x="${boxW - 14}" y="27" text-anchor="end" font-family="Cairo" font-size="16" font-weight="900" fill="#f8fafc">${st.label}</text>
          <text x="14" y="52" font-family="Cairo" font-size="12" font-weight="700" fill="rgba(148,163,184,0.92)">${st.range}</text>
          <text x="${boxW - 14}" y="52" text-anchor="end" font-family="Cairo" font-size="15" font-weight="900" fill="${accent}">${formatCompactNumber(st.count)}</text>
        </g>
      `;
    })
    .join('');

  // اللوحة الجانبية اليمنى: تفصيل الفترات الـ 6 + ملخص الذروة
  const panelX = 812;
  const panelY = 128;
  const panelW = 418;
  const panelH = 562;

  const breakdownRowsSvg = periodStats
    .map((st, idx) => {
      const y = panelY + 278 + idx * 44;
      const isPeak = totalMessages > 0 && idx === peakIdx;
      const barMaxW = 148;
      const barW = totalMessages > 0 ? Math.max(6, Math.round((st.count / maxPeriodCount) * barMaxW)) : 0;
      const barColor = isPeak ? s : p;
      return `
        <g transform="translate(${panelX + 24}, ${y})">
          <g transform="translate(0, 2)">${st.icon(isPeak ? sBright : pBright, 18)}</g>
          <text x="28" y="16" font-family="Cairo" font-size="14" font-weight="800" fill="${isPeak ? '#ffffff' : '#cbd5e1'}">${st.label}</text>
          <rect x="96" y="6" width="${barMaxW}" height="10" rx="5" fill="rgba(255,255,255,0.08)"/>
          ${barW > 0 ? `<rect x="96" y="6" width="${barW}" height="10" rx="5" fill="${barColor}"/>` : ''}
          <text x="370" y="16" text-anchor="end" font-family="Cairo" font-size="13" font-weight="800" fill="${isPeak ? sBright : '#e2e8f0'}">${formatCompactNumber(st.count)} (${st.pct}%)</text>
        </g>
      `;
    })
    .join('');

  // شريط توزيع الـ 24 ساعة في الأسفل
  const stripX = 56;
  const stripY = 720;
  const stripW = 1174;
  const stripH = 112;
  const maxHVal = Math.max(1, ...hourly);
  const slotW = (stripW - 60) / 24;
  const bars24Svg = hourly
    .map((val, h) => {
      const isPeakH = val > 0 && h === peakHourIdx;
      const barH = val > 0 ? Math.max(8, Math.round((val / maxHVal) * 44)) : 4;
      const x = stripX + 30 + h * slotW + 3;
      const bw = Math.max(10, slotW - 6);
      const y = stripY + 76 - barH;
      const showLabel = h % 3 === 0 || h === 23 || isPeakH;
      return `
        <rect x="${x.toFixed(1)}" y="${y}" width="${bw.toFixed(1)}" height="${barH}" rx="4"
              fill="${isPeakH ? s : val > 0 ? p : 'rgba(255,255,255,0.08)'}" fill-opacity="${val > 0 ? (isPeakH ? 1 : 0.72) : 1}"/>
        ${
          showLabel
            ? `<text x="${(x + bw / 2).toFixed(1)}" y="${stripY + 97}" text-anchor="middle" font-family="Cairo" font-size="11" font-weight="${isPeakH ? 900 : 700}" fill="${isPeakH ? sBright : 'rgba(148,163,184,0.85)'}">${String(h).padStart(2, '0')}</text>`
            : ''
        }
      `;
    })
    .join('');

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="rBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${mixColors(bgBase, pRaw, 0.14)}"/>
      <stop offset="55%" stop-color="${bgBase}"/>
      <stop offset="100%" stop-color="#04070d"/>
    </linearGradient>

    <radialGradient id="rGlowA" cx="34%" cy="46%" r="42%">
      <stop offset="0%" stop-color="${p}" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="${p}" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="rGlowB" cx="84%" cy="22%" r="36%">
      <stop offset="0%" stop-color="${s}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="${s}" stop-opacity="0"/>
    </radialGradient>

    <linearGradient id="rPolyFill" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p}" stop-opacity="0.48"/>
      <stop offset="100%" stop-color="${s}" stop-opacity="0.28"/>
    </linearGradient>

    <linearGradient id="rAccent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${p}"/>
      <stop offset="100%" stop-color="${s}"/>
    </linearGradient>

    <filter id="rPolyGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="7" result="b"/>
      <feMerge>
        <feMergeNode in="b"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <!-- الخلفية والإضاءة المحيطية -->
  <rect width="${W}" height="${H}" fill="url(#rBg)"/>
  <rect width="${W}" height="${H}" fill="url(#rGlowA)"/>
  <rect width="${W}" height="${H}" fill="url(#rGlowB)"/>

  <!-- إطار علوي رفيع متدرج -->
  <rect x="0" y="0" width="${W}" height="5" fill="url(#rAccent)"/>

  <!-- الترويسة -->
  <g transform="translate(56, 36)">
    <rect x="0" y="4" width="44" height="44" rx="12" fill="rgba(255,255,255,0.06)" stroke="${p}" stroke-opacity="0.45"/>
    <g transform="translate(10, 14)">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${pBright}" stroke-width="2" stroke-linecap="round">
        <circle cx="12" cy="12" r="9" stroke-opacity="0.5"/>
        <circle cx="12" cy="12" r="5" stroke-opacity="0.75"/>
        <line x1="12" y1="12" x2="18.5" y2="6.5"/>
        <circle cx="12" cy="12" r="1.8" fill="${sBright}" stroke="none"/>
      </svg>
    </g>
    <text x="60" y="28" font-family="Cairo" font-size="28" font-weight="900" fill="#f8fafc">رادار النشاط اليومي</text>
    <text x="60" y="52" font-family="Cairo" font-size="14" font-weight="700" fill="rgba(148,163,184,0.92)">${safeGroup}  •  ${safeDate}</text>
  </g>

  <g transform="translate(1020, 42)">
    <rect width="210" height="44" rx="22" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)"/>
    <text x="105" y="28" text-anchor="middle" font-family="Cairo" font-size="14" font-weight="800" fill="${pBright}">24H: ${formatCompactNumber(totalMessages)} رسالة</text>
  </g>

  <!-- دائرة خلفية للرادار -->
  <circle cx="${cx}" cy="${cy}" r="${maxR + 18}" fill="none" stroke="rgba(255,255,255,0.05)" stroke-dasharray="6 8" stroke-width="1.5"/>

  <!-- الشبكة والمحاور -->
  ${ringsSvg}
  ${spokesSvg}

  <!-- المضلع الفعلي المتوهج -->
  <g filter="url(#rPolyGlow)">
    <polygon points="${polygonStr}" fill="url(#rPolyFill)" stroke="url(#rAccent)" stroke-width="3.2" stroke-linejoin="round"/>
  </g>
  ${dotsSvg}

  <!-- نقطة المركز -->
  <circle cx="${cx}" cy="${cy}" r="18" fill="${darkenColor(panelBg, 0.3)}" stroke="${p}" stroke-opacity="0.55" stroke-width="1.5"/>
  <circle cx="${cx}" cy="${cy}" r="5" fill="${sBright}"/>

  <!-- تسميات الفترات الست حول الرادار -->
  ${labelsSvg}

  <!-- اللوحة الجانبية للإحصائيات والتفصيل -->
  <rect x="${panelX}" y="${panelY}" width="${panelW}" height="${panelH}" rx="22" fill="${panelBg}" fill-opacity="0.88" stroke="rgba(255,255,255,0.1)"/>

  <!-- بطاقة الذروة داخل اللوحة -->
  <rect x="${panelX + 20}" y="${panelY + 20}" width="${panelW - 40}" height="106" rx="16"
        fill="${mixColors('#162033', s, 0.2)}" stroke="${s}" stroke-opacity="0.5"/>
  <text x="${panelX + 40}" y="${panelY + 48}" font-family="Cairo" font-size="13" font-weight="800" fill="${sBright}">فترة الذروة الأعلى نشاطاً</text>
  <text x="${panelX + 40}" y="${panelY + 86}" font-family="Cairo" font-size="30" font-weight="900" fill="#ffffff">${totalMessages > 0 ? peak.label : 'لا توجد بيانات'}</text>
  <text x="${panelX + 40}" y="${panelY + 110}" font-family="Cairo" font-size="13" font-weight="700" fill="rgba(226,232,240,0.8)">${totalMessages > 0 ? `${peak.range}  •  ${formatCompactNumber(peak.count)} رسالة (${peak.pct}%)` : 'سيظهر التحليل مع أول تفاعل'}</text>

  <!-- سطر ملخص مزدوج (ساعة الذروة + أهدأ فترة) -->
  <rect x="${panelX + 20}" y="${panelY + 140}" width="182" height="72" rx="14" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.08)"/>
  <text x="${panelX + 111}" y="${panelY + 165}" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">ساعة الذروة</text>
  <text x="${panelX + 111}" y="${panelY + 197}" text-anchor="middle" font-family="Cairo" font-size="22" font-weight="900" fill="${pBright}">${peakHourLabel}</text>

  <rect x="${panelX + 216}" y="${panelY + 140}" width="182" height="72" rx="14" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.08)"/>
  <text x="${panelX + 307}" y="${panelY + 165}" text-anchor="middle" font-family="Cairo" font-size="12" font-weight="700" fill="#94a3b8">أهدأ فترة</text>
  <text x="${panelX + 307}" y="${panelY + 197}" text-anchor="middle" font-family="Cairo" font-size="20" font-weight="900" fill="#cbd5e1">${totalMessages > 0 ? quiet.label : '--'}</text>

  <!-- عنوان التفصيل -->
  <text x="${panelX + 24}" y="${panelY + 246}" font-family="Cairo" font-size="14" font-weight="900" fill="#e2e8f0">توزيع الفترات الست</text>
  <line x1="${panelX + 24}" y1="${panelY + 256}" x2="${panelX + panelW - 24}" y2="${panelY + 256}" stroke="rgba(255,255,255,0.08)"/>

  ${breakdownRowsSvg}

  <!-- شريط 24 ساعة في الأسفل -->
  <rect x="${stripX}" y="${stripY}" width="${stripW}" height="${stripH}" rx="20" fill="${panelBg}" fill-opacity="0.88" stroke="rgba(255,255,255,0.09)"/>
  <text x="${stripX + 30}" y="${stripY + 24}" font-family="Cairo" font-size="13" font-weight="800" fill="#cbd5e1">نبض الساعات (00 — 23)</text>
  <text x="${stripX + stripW - 30}" y="${stripY + 24}" text-anchor="end" font-family="Cairo" font-size="12" font-weight="700" fill="${sBright}">${peakHourIdx >= 0 ? `أعلى ساعة: ${peakHourLabel} (${formatCompactNumber(peakHourVal)})` : 'لا توجد رسائل'}</text>
  ${bars24Svg}

  <!-- العلامة المائية (50%) -->
  <text x="${W / 2}" y="${H - 22}" text-anchor="middle" font-family="Cairo" font-size="15" font-weight="800" fill="#ffffff" fill-opacity="0.5" letter-spacing="2">${WATERMARK_TEXT}</text>
</svg>
  `;
}
