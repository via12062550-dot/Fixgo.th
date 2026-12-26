export interface StampOptions {
  jobId: string;
  statusLabel: string;
  area: string;
  timestamp: Date;
  timeSource?: 'server' | 'device';
  verificationCode: string;
}

export async function fetchAuthoritativeTime(): Promise<{
  date: Date;
  source: 'server' | 'device';
}> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3000);
    const res = await fetch('/api/time', { signal: controller.signal, cache: 'no-store' });
    window.clearTimeout(timer);
    if (!res.ok) throw new Error('time endpoint error');
    const data = await res.json();
    if (data && typeof data.iso === 'string') {
      const parsed = new Date(data.iso);
      if (!Number.isNaN(parsed.getTime())) {
        return { date: parsed, source: 'server' };
      }
    }
    throw new Error('invalid time payload');
  } catch {
    return { date: new Date(), source: 'device' };
  }
}

export function formatThaiTimestamp(date: Date): string {
  const datePart = date.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const timePart = date.toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  return `${datePart} · ${timePart} น.`;
}

export function generateVerificationCode(jobId: string, date: Date): string {
  const seed = `${jobId}-${date.getTime()}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 0xffffff;
  }
  return `FGV-${hash.toString(16).toUpperCase().padStart(6, '0')}`;
}

export function stampImageWithTimestamp(file: File, options: StampOptions): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('กรุณาเลือกไฟล์รูปภาพเท่านั้น (JPG, PNG, WebP)'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('ไฟล์รูปภาพไม่ถูกต้อง'));
      img.onload = () => {
        const maxWidth = 800;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.max(320, Math.round(img.width * scale));
        const height = Math.max(240, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('เบราว์เซอร์ไม่รองรับการประมวลผลรูปภาพ'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        // Draw dark scrim footer for readable FIXGO timestamp stamp
        const barHeight = Math.max(66, Math.round(height * 0.14));
        const grad = ctx.createLinearGradient(0, height - barHeight - 24, 0, height);
        grad.addColorStop(0, 'rgba(16, 20, 28, 0)');
        grad.addColorStop(0.35, 'rgba(16, 20, 28, 0.82)');
        grad.addColorStop(1, 'rgba(16, 20, 28, 0.94)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, height - barHeight - 24, width, barHeight + 24);

        const padX = Math.max(16, Math.round(width * 0.03));
        const fontBase = Math.max(12, Math.round(width * 0.02));
        const timestampText = formatThaiTimestamp(options.timestamp);

        ctx.textBaseline = 'bottom';
        ctx.fillStyle = '#c7f36b';
        ctx.font = `600 ${Math.round(fontBase * 0.95)}px "Outfit", "Noto Sans Thai", sans-serif`;
        ctx.fillText(
          `FIXGO VERIFIED · ${options.jobId} · ${options.statusLabel}`,
          padX,
          height - Math.round(barHeight * 0.5)
        );

        const sourceTag =
          options.timeSource === 'server' ? 'เวลาเซิร์ฟเวอร์' : 'เวลาอุปกรณ์';
        ctx.fillStyle = '#f4f7fa';
        ctx.font = `500 ${fontBase}px "JetBrains Mono", "Noto Sans Thai", monospace`;
        ctx.fillText(
          `${timestampText} (${sourceTag}) | ${options.area}`,
          padX,
          height - Math.round(barHeight * 0.18)
        );

        ctx.textAlign = 'right';
        ctx.fillStyle = '#98a6b8';
        ctx.font = `500 ${Math.round(fontBase * 0.82)}px "JetBrains Mono", monospace`;
        ctx.fillText(options.verificationCode, width - padX, height - Math.round(barHeight * 0.18));

        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
