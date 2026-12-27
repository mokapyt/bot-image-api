import fs from 'fs';
import path from 'path';

const ASSETS_DIR = path.join(process.cwd(), 'themes', 'assets');
const _cache = new Map<string, string>();

/**
 * تحميل صورة الخلفية الفوتوغرافية من مجلد themes/assets/ كـ data URI مرة واحدة وتخزينها بالكاش
 * حتى تعمل جميع الثيمات المحسّنة بسرعة فائقة وبدون الحاجة للاتصال بالإنترنت أثناء التصيير.
 */
export function loadThemePhotoDataUri(filename: string): string | null {
  const cached = _cache.get(filename);
  if (cached) return cached;

  const fullPath = path.join(ASSETS_DIR, filename);
  if (!fs.existsSync(fullPath)) {
    return null;
  }

  try {
    const ext = path.extname(filename).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    const b64 = fs.readFileSync(fullPath).toString('base64');
    const dataUri = `data:${mime};base64,${b64}`;
    _cache.set(filename, dataUri);
    return dataUri;
  } catch {
    return null;
  }
}

/**
 * رسم عنصر الصورة الرمزية الموحّد داخل أي قالب مع Fallback احترافي باستخدام أيقونة SVG نظيفة
 */
export function renderPhotoAvatar(
  avatarBase64: string | null | undefined,
  x: number,
  y: number,
  size: number,
  clipId: string,
  shape: 'circle' | 'rounded',
  bgColor: string,
  silhouetteColor: string,
  radius = 22
): { clipDef: string; content: string } {
  const cx = x + size / 2;
  const cy = y + size / 2;
  const clipDef =
    shape === 'circle'
      ? `<clipPath id="${clipId}"><circle cx="${cx}" cy="${cy}" r="${size / 2}"/></clipPath>`
      : `<clipPath id="${clipId}"><rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${radius}"/></clipPath>`;

  const content = avatarBase64
    ? `<image href="${avatarBase64}" x="${x}" y="${y}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})"/>`
    : `<g clip-path="url(#${clipId})">
        <rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${bgColor}"/>
        <circle cx="${cx}" cy="${y + size * 0.37}" r="${size * 0.19}" fill="${silhouetteColor}"/>
        <path d="M${x + size * 0.14} ${y + size * 1.02} Q${x + size * 0.18} ${y + size * 0.62} ${cx} ${y + size * 0.62} Q${x + size * 0.82} ${y + size * 0.62} ${x + size * 0.86} ${y + size * 1.02} Z" fill="${silhouetteColor}"/>
      </g>`;

  return { clipDef, content };
}
