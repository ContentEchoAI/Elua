export type VisualStyleId = 'minimal' | 'banner' | 'editorial';
export type VisualLayout = 'single' | 'split-side' | 'split-stack';
export type VisualSize = 'portrait' | 'square';

export type VisualOverlay = {
  photoOnly: boolean;
  showBusinessName: boolean;
  showLocation: boolean;
  showTrade: boolean;
  showHook: boolean;
  businessName: string;
  location: string;
  tradeLabel: string;
  hook: string;
};

export type VisualPostRequest = {
  photos: string[];
  style: VisualStyleId;
  layout: VisualLayout;
  size: VisualSize;
  overlay: VisualOverlay;
};

export const VISUAL_STYLES: { id: VisualStyleId; label: string; hint: string }[] = [
  { id: 'minimal', label: 'Clean Minimal', hint: 'Photo first, quiet type' },
  { id: 'banner', label: 'Bold Trade Banner', hint: 'Slim bar, full photo' },
  { id: 'editorial', label: 'Editorial Before/After', hint: 'Magazine crop and badges' },
];

export function canvasSize(size: VisualSize): { width: number; height: number } {
  return size === 'square' ? { width: 1080, height: 1080 } : { width: 1080, height: 1350 };
}

export function coverRect(
  srcW: number,
  srcH: number,
  destW: number,
  destH: number
): { sx: number; sy: number; sw: number; sh: number } {
  const srcRatio = srcW / srcH;
  const destRatio = destW / destH;
  if (srcRatio > destRatio) {
    const sw = srcH * destRatio;
    return { sx: (srcW - sw) / 2, sy: 0, sw, sh: srcH };
  }
  const sh = srcW / destRatio;
  return { sx: 0, sy: (srcH - sh) / 2, sw: srcW, sh };
}

export function wrapCanvasText(
  text: string,
  maxWidth: number,
  measure: (value: string) => number
): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (measure(next) <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not load photo'));
    image.src = src;
  });
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const rect = coverRect(image.naturalWidth || image.width, image.naturalHeight || image.height, w, h);
  ctx.drawImage(image, rect.sx, rect.sy, rect.sw, rect.sh, x, y, w, h);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawTracked(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  tracking: number
) {
  let cursor = x;
  for (const char of text) {
    ctx.fillText(char, cursor, y);
    cursor += ctx.measureText(char).width + tracking;
  }
}

function drawBadge(
  ctx: CanvasRenderingContext2D,
  label: string,
  x: number,
  y: number,
  fill: string
) {
  ctx.font = '700 22px "Helvetica Neue", Helvetica, Arial, sans-serif';
  const width = ctx.measureText(label).width + 28;
  roundRect(ctx, x, y, width, 40, 4);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, x + 14, y + 27);
}

function overlayLines(overlay: VisualOverlay): { kicker: string; title: string; hook: string } {
  if (overlay.photoOnly) return { kicker: '', title: '', hook: '' };
  const kicker = [
    overlay.showTrade ? overlay.tradeLabel.trim() : '',
    overlay.showLocation ? overlay.location.trim() : '',
  ]
    .filter(Boolean)
    .join('   ·   ');
  const title = overlay.showBusinessName ? overlay.businessName.trim() : '';
  const trade = overlay.tradeLabel.trim();
  return {
    kicker,
    title: title && title.toLowerCase() !== trade.toLowerCase() ? title : '',
    hook: overlay.showHook ? overlay.hook.trim() : '',
  };
}

function drawLegibilityGradient(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  strength: number
) {
  const gradient = ctx.createLinearGradient(0, height * 0.52, 0, height);
  gradient.addColorStop(0, 'rgba(8, 14, 16, 0)');
  gradient.addColorStop(0.55, `rgba(8, 14, 16, ${strength * 0.45})`);
  gradient.addColorStop(1, `rgba(8, 14, 16, ${strength})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, height * 0.52, width, height * 0.48);
}

function drawFooter(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  style: VisualStyleId,
  overlay: VisualOverlay
) {
  const lines = overlayLines(overlay);
  if (!lines.kicker && !lines.title && !lines.hook) return;

  if (style === 'banner') {
    drawLegibilityGradient(ctx, width, height, 0.84);
    ctx.fillStyle = 'rgba(9, 28, 33, 0.55)';
    ctx.fillRect(0, height - 196, width, 196);
    ctx.fillStyle = '#F2705B';
    ctx.fillRect(0, height - 196, width, 5);
  } else if (style === 'editorial') {
    drawLegibilityGradient(ctx, width, height, 0.8);
  } else {
    drawLegibilityGradient(ctx, width, height, 0.62);
  }

  let y = height - 168;
  if (lines.kicker) {
    ctx.fillStyle = '#F6C2B6';
    ctx.font = '600 20px "Helvetica Neue", Helvetica, Arial, sans-serif';
    drawTracked(ctx, lines.kicker.toUpperCase(), 56, y, 1.6);
    y += 42;
  }
  if (lines.title) {
    ctx.fillStyle = '#ffffff';
    ctx.font =
      style === 'editorial'
        ? '600 48px Georgia, "Times New Roman", serif'
        : '600 42px "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.fillText(lines.title, 56, y);
    y += 46;
  }
  if (lines.hook) {
    ctx.font = '400 28px "Helvetica Neue", Helvetica, Arial, sans-serif';
    ctx.fillStyle = 'rgba(246, 241, 231, 0.94)';
    const wrapped = wrapCanvasText(lines.hook, width - 112, (value) => ctx.measureText(value).width);
    for (const line of wrapped) {
      ctx.fillText(line, 56, y);
      y += 36;
    }
  }
}

export async function renderVisualPost(request: VisualPostRequest): Promise<HTMLCanvasElement> {
  const { width, height } = canvasSize(request.size);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.fillStyle = '#101618';
  ctx.fillRect(0, 0, width, height);

  const photos = request.photos.filter(Boolean);
  const images = await Promise.all(photos.slice(0, 2).map(loadImage));
  const split = images.length >= 2 && request.layout !== 'single';

  if (!split) {
    if (images[0]) drawCover(ctx, images[0], 0, 0, width, height);
    drawFooter(ctx, width, height, request.style, request.overlay);
    return canvas;
  }

  const stacked = request.layout !== 'split-side';
  if (stacked) {
    const gap = request.style === 'editorial' ? 8 : 6;
    const paneH = (height - gap) / 2;
    drawCover(ctx, images[0], 0, 0, width, paneH);
    drawCover(ctx, images[1], 0, paneH + gap, width, paneH);
    drawBadge(ctx, 'BEFORE', 32, 32, 'rgba(12, 22, 26, 0.78)');
    drawBadge(ctx, 'AFTER', 32, paneH + gap + 32, 'rgba(242, 112, 91, 0.94)');
  } else {
    const gap = request.style === 'editorial' ? 8 : 6;
    const paneW = (width - gap) / 2;
    drawCover(ctx, images[0], 0, 0, paneW, height);
    drawCover(ctx, images[1], paneW + gap, 0, paneW, height);
    drawBadge(ctx, 'BEFORE', 28, 28, 'rgba(12, 22, 26, 0.78)');
    drawBadge(ctx, 'AFTER', paneW + gap + 28, 28, 'rgba(242, 112, 91, 0.94)');
  }

  if (request.style === 'editorial') {
    ctx.fillStyle = '#F6F1E7';
    if (stacked) ctx.fillRect(0, height / 2 - 2, width, 4);
    else ctx.fillRect(width / 2 - 2, 0, 4, height);
  }

  drawFooter(ctx, width, height, request.style, request.overlay);
  return canvas;
}

export async function downloadVisualPost(request: VisualPostRequest, filename: string) {
  const canvas = await renderVisualPost(request);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not build the PNG');
  const file = new File([blob], filename, { type: 'image/png' });
  const shareData = { files: [file], title: filename };
  if (typeof navigator !== 'undefined' && navigator.canShare?.(shareData)) {
    try {
      await navigator.share(shareData);
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  const isAppleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent);
  if (isAppleMobile) {
    window.open(url, '_blank', 'noopener');
  }
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function canvasToDataUrl(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL('image/png');
}
