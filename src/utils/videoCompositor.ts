import { SceneClip, SubtitleSettings, TextRegion, AppLanguage } from '../types';

/**
 * Procedurally draws a dynamic cinematic movie scene onto a canvas when no physical video file is attached
 */
export function drawProceduralCinemaFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  scene: SceneClip
) {
  const t = time;
  
  // Background gradient based on scene type
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  if (scene.type === 'intro') {
    // Cyberpunk night skyline
    bgGrad.addColorStop(0, '#090d16');
    bgGrad.addColorStop(0.6, '#0f172a');
    bgGrad.addColorStop(1, '#1e1b4b');
  } else if (scene.type === 'conflict') {
    // Intense dark red/amber emergency
    bgGrad.addColorStop(0, '#1c0707');
    bgGrad.addColorStop(0.5, '#2a0e14');
    bgGrad.addColorStop(1, '#110508');
  } else if (scene.type === 'turning_point') {
    // Mysterious neon cyan & purple
    bgGrad.addColorStop(0, '#042f2e');
    bgGrad.addColorStop(0.7, '#134e4a');
    bgGrad.addColorStop(1, '#022c22');
  } else if (scene.type === 'climax') {
    // High-contrast gold & electric blue
    bgGrad.addColorStop(0, '#172554');
    bgGrad.addColorStop(0.5, '#1e1b4b');
    bgGrad.addColorStop(1, '#451a03');
  } else {
    // Cinematic dark charcoal
    bgGrad.addColorStop(0, '#09090b');
    bgGrad.addColorStop(1, '#18181b');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Animated background elements (grid, stars, digital particle meshes)
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
  ctx.lineWidth = 1;
  const gridSize = 40;
  const offset = (t * 20) % gridSize;
  for (let x = 0; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = offset; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Cinematic glowing orb/star in the backdrop
  const sunX = width * 0.5 + Math.sin(t * 0.5) * 40;
  const sunY = height * 0.35 + Math.cos(t * 0.4) * 20;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, width * 0.35);
  sunGrad.addColorStop(0, 'rgba(245, 158, 11, 0.45)');
  sunGrad.addColorStop(0.5, 'rgba(236, 72, 153, 0.2)');
  sunGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, width * 0.35, 0, Math.PI * 2);
  ctx.fill();

  // Silhouette buildings or futuristic spires
  ctx.fillStyle = '#050508';
  const numBuildings = 8;
  for (let i = 0; i < numBuildings; i++) {
    const bWidth = width / (numBuildings - 2);
    const bHeight = height * (0.35 + (Math.sin(i * 3 + 1) * 0.5 + 0.5) * 0.3);
    const bX = (i - 1) * (bWidth * 0.85);
    ctx.fillRect(bX, height - bHeight, bWidth, bHeight);

    // Glowing windows
    ctx.fillStyle = (i % 2 === 0) ? 'rgba(251, 191, 36, 0.7)' : 'rgba(56, 189, 248, 0.7)';
    for (let wy = height - bHeight + 20; wy < height - 30; wy += 35) {
      if (Math.sin(wy * i + t) > -0.2) {
        ctx.fillRect(bX + 15, wy, 12, 18);
        ctx.fillRect(bX + 35, wy, 12, 18);
      }
    }
    ctx.fillStyle = '#050508';
  }

  // Simulated original foreign hardcoded subtitle to demonstrate AI Blurring
  ctx.font = '600 20px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.textAlign = 'center';
  ctx.fillText('[ORIGINAL FOREIGN SUBTITLE: "System breach confirmed..."]', width / 2, height * 0.89);

  // Original broadcast watermark to demonstrate AI logo blur
  ctx.font = '700 14px "Segoe UI", sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.textAlign = 'right';
  ctx.fillText('CINEMA HD 4K', width - 25, 30);

  ctx.restore();
}

/**
 * Apply color grading filter
 */
export function applyColorGrade(ctx: CanvasRenderingContext2D, width: number, height: number, grade: string) {
  if (grade === 'teal_orange') {
    ctx.fillStyle = 'rgba(12, 74, 110, 0.15)'; // Teal shadows
    ctx.globalCompositeOperation = 'color-dodge';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = 'rgba(249, 115, 22, 0.12)'; // Orange highlights
    ctx.globalCompositeOperation = 'screen';
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';
  } else if (grade === 'dark_suspense') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';
  } else if (grade === 'vintage') {
    ctx.fillStyle = 'rgba(180, 83, 9, 0.14)';
    ctx.globalCompositeOperation = 'overlay';
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';
  } else if (grade === 'cinematic') {
    // High contrast 2.35:1 letterbox simulation if requested
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, width, height);
  }
}

/**
 * Apply Text/Subtitle Blurring and Masking Boxes
 */
export function applyTextBlurRegions(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  regions: TextRegion[]
) {
  regions.forEach((region) => {
    if (region.mode === 'keep') return;

    const [ymin, xmin, ymax, xmax] = region.box;
    const rx = (xmin / 100) * width;
    const ry = (ymin / 100) * height;
    const rw = ((xmax - xmin) / 100) * width;
    const rh = ((ymax - ymin) / 100) * height;

    if (rw <= 0 || rh <= 0) return;

    ctx.save();

    if (region.mode === 'mask') {
      // Solid matte mask (black letterbox strip or customized color)
      ctx.fillStyle = region.color || '#000000';
      ctx.fillRect(rx, ry, rw, rh);
    } else if (region.mode === 'pixelate') {
      // Pixelation effect
      const pixelSize = Math.max(8, region.blurStrength * 2);
      ctx.fillStyle = '#09090b';
      for (let px = rx; px < rx + rw; px += pixelSize) {
        for (let py = ry; py < ry + rh; py += pixelSize) {
          ctx.fillStyle = `rgba(15, 23, 42, ${0.7 + (Math.random() * 0.2)})`;
          ctx.fillRect(px, py, Math.min(pixelSize, rx + rw - px), Math.min(pixelSize, ry + rh - py));
        }
      }
    } else {
      // Blur mode: Frosted glass box with dark gradient
      ctx.fillStyle = 'rgba(9, 9, 11, 0.88)';
      ctx.fillRect(rx, ry, rw, rh);

      // Subtle blur border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx, ry, rw, rh);
    }

    ctx.restore();
  });
}

/**
 * Render synced Burmese Unicode / English Subtitle
 */
export function renderSubtitle(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  text: string,
  settings: SubtitleSettings,
  language: AppLanguage
) {
  if (!settings.enabled || !text || !text.trim()) return;

  ctx.save();

  const fontSize = Math.max(16, Math.round((settings.fontSize / 720) * height));
  const isBurmese = language === 'my' || /[\u1000-\u109F]/.test(text);

  ctx.font = `${settings.isBold ? '700' : '500'} ${fontSize}px ${
    isBurmese ? '"Noto Sans Myanmar", "Padauk", "Pyidaungsu", sans-serif' : '"Plus Jakarta Sans", sans-serif'
  }`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Calculate position
  let posY = (settings.positionYPercent / 100) * height;
  if (settings.position === 'top') {
    posY = height * 0.12;
  } else if (settings.position === 'lower_third') {
    posY = height * 0.75;
  } else if (settings.position === 'above_mask') {
    posY = height * 0.78;
  }

  // Word wrap text if too wide
  const maxTextWidth = width * 0.88;
  const lines: string[] = [];
  const words = isBurmese ? text.split(/(?<=[ ၊။])/) : text.split(' ');
  let currentLine = '';

  for (const part of words) {
    const testLine = currentLine ? `${currentLine}${isBurmese ? '' : ' '}${part}` : part;
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxTextWidth && currentLine) {
      lines.push(currentLine);
      currentLine = part;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);

  const lineHeight = fontSize * (isBurmese ? 1.6 : 1.35);
  const totalBoxHeight = lines.length * lineHeight + (fontSize * 0.8);

  // Draw background badge / pill / box
  lines.forEach((line, index) => {
    const lineY = posY + (index - (lines.length - 1) / 2) * lineHeight;
    const metrics = ctx.measureText(line);
    const boxW = metrics.width + fontSize * 1.4;
    const boxH = lineHeight * 0.95;
    const boxX = (width - boxW) / 2;
    const boxY = lineY - boxH / 2;

    if (settings.bgStyle === 'pill' || settings.bgStyle === 'box') {
      ctx.fillStyle = settings.bgColor || 'rgba(0, 0, 0, 0.85)';
      const radius = settings.bgStyle === 'pill' ? boxH / 2 : 6;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, radius);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (settings.bgStyle === 'cinematic_bar') {
      ctx.fillStyle = settings.bgColor || 'rgba(0, 0, 0, 0.75)';
      ctx.fillRect(0, boxY - 4, width, boxH + 8);
    } else if (settings.bgStyle === 'shadow') {
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
    }

    // Text stroke / outline
    if (settings.bgStyle === 'outline' || settings.bgStyle === 'shadow') {
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = Math.max(3, fontSize * 0.15);
      ctx.strokeText(line, width / 2, lineY);
    }

    // Main text
    ctx.fillStyle = settings.fontColor || '#ffffff';
    ctx.fillText(line, width / 2, lineY);
  });

  ctx.restore();
}

/**
 * Generate SRT format subtitle file
 */
export function generateSrtContent(scenes: SceneClip[], lang: AppLanguage): string {
  let srt = '';
  let index = 1;

  scenes.forEach((sc) => {
    const start = formatSrtTimestamp(sc.startTime);
    const end = formatSrtTimestamp(sc.endTime);
    const text = lang === 'my' ? sc.narrationMy : sc.narrationEn;

    srt += `${index}\n`;
    srt += `${start} --> ${end}\n`;
    srt += `${text}\n\n`;
    index++;
  });

  return srt;
}

function formatSrtTimestamp(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);

  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}
