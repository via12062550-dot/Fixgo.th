import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const VALID_SERVICES = [
  { id: 'svc-aircon', nameTh: 'ช่างแอร์', category: 'แอร์', baseLabor: 550 },
  { id: 'svc-electric', nameTh: 'ช่างไฟฟ้า', category: 'ไฟฟ้า', baseLabor: 450 },
  { id: 'svc-plumbing', nameTh: 'ช่างประปา', category: 'ประปา', baseLabor: 500 },
  { id: 'svc-appliance', nameTh: 'ซ่อมเครื่องใช้ไฟฟ้า', category: 'เครื่องใช้ไฟฟ้า', baseLabor: 490 },
  { id: 'svc-lock', nameTh: 'ช่างกุญแจ', category: 'กุญแจ', baseLabor: 450 },
  { id: 'svc-computer', nameTh: 'ช่างคอมพิวเตอร์', category: 'คอมพิวเตอร์', baseLabor: 500 },
  { id: 'svc-paint', nameTh: 'ช่างทาสีและรีโนเวต', category: 'ทาสีและรีโนเวต', baseLabor: 900 },
  { id: 'svc-clean', nameTh: 'แม่บ้านและทำความสะอาด', category: 'ทำความสะอาด', baseLabor: 650 },
  { id: 'svc-car-battery', nameTh: 'เปลี่ยนแบตเตอรี่รถยนต์', category: 'รถยนต์', baseLabor: 350 },
  { id: 'svc-car-tire', nameTh: 'บริการยางรถยนต์', category: 'รถยนต์', baseLabor: 400 },
  { id: 'svc-car-engine', nameTh: 'ตรวจเช็กเครื่องยนต์รถยนต์', category: 'รถยนต์', baseLabor: 650 },
  { id: 'svc-car-roadside', nameTh: 'ช่วยเหลือรถยนต์ฉุกเฉิน', category: 'รถยนต์', baseLabor: 600 },
  { id: 'svc-moto-battery', nameTh: 'เปลี่ยนแบตเตอรี่มอเตอร์ไซค์', category: 'มอเตอร์ไซค์', baseLabor: 250 },
  { id: 'svc-moto-tire', nameTh: 'ปะยาง / เปลี่ยนยางมอเตอร์ไซค์', category: 'มอเตอร์ไซค์', baseLabor: 250 },
  { id: 'svc-moto-engine', nameTh: 'ตรวจเช็กเครื่องยนต์มอเตอร์ไซค์', category: 'มอเตอร์ไซค์', baseLabor: 350 },
  { id: 'svc-moto-roadside', nameTh: 'ช่วยเหลือมอเตอร์ไซค์ฉุกเฉิน', category: 'มอเตอร์ไซค์', baseLabor: 350 },
] as const;

const VALID_SERVICE_IDS = new Set<string>(VALID_SERVICES.map((s) => s.id));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function callGeminiWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      const isRetryable = status === 429 || status === 503 || status === 500;
      if (!isRetryable || attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
  throw lastError;
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('401')) {
    return {
      status: 400,
      message: 'คีย์ API ไม่ถูกต้อง กรุณาตรวจสอบค่าใน Settings > Secrets',
    };
  }
  if (rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('403')) {
    return {
      status: 403,
      message: 'ไม่มีสิทธิ์เข้าถึงบริการ AI กรุณาตรวจสอบการตั้งค่าคีย์ใน Settings > Secrets',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
    return {
      status: 429,
      message: 'ระบบวิเคราะห์ถูกใช้งานหนาแน่นชั่วคราว กรุณารอสักครู่แล้วลองใหม่',
    };
  }
  return {
    status: 500,
    message: 'ไม่สามารถเชื่อมต่อระบบวิเคราะห์ AI ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
  };
}

function sanitizeNumber(val: unknown, fallback = 0, min = 0, max = 500000): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '50kb' }));

// Baseline security headers (iframe-compatible for preview environments)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), geolocation=(self)');
  next();
});

// Lightweight per-IP sliding-window rate limiter to protect AI API quota
const aiRateBuckets = new Map<string, number[]>();
const AI_RATE_WINDOW_MS = 60_000;
const AI_RATE_MAX_REQUESTS = 15;

function aiRateLimiter(req: Request, res: Response, next: () => void): void {
  const clientKey = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const recent = (aiRateBuckets.get(clientKey) || []).filter((ts) => now - ts < AI_RATE_WINDOW_MS);

  if (recent.length >= AI_RATE_MAX_REQUESTS) {
    const retryAfterSec = Math.max(1, Math.ceil((AI_RATE_WINDOW_MS - (now - recent[0])) / 1000));
    res.setHeader('Retry-After', String(retryAfterSec));
    res.status(429).json({
      error: `คุณเรียกใช้ระบบวิเคราะห์ AI ถี่เกินไป กรุณารอประมาณ ${retryAfterSec} วินาทีแล้วลองใหม่อีกครั้ง`,
    });
    return;
  }

  recent.push(now);
  aiRateBuckets.set(clientKey, recent);

  // Prevent unbounded Map growth
  if (aiRateBuckets.size > 2000) {
    for (const [k, list] of aiRateBuckets) {
      const alive = list.filter((ts) => now - ts < AI_RATE_WINDOW_MS);
      if (alive.length === 0) aiRateBuckets.delete(k);
      else aiRateBuckets.set(k, alive);
    }
  }
  next();
}

// Authoritative server time for anti-tamper FIXGO Timestamp photo proofs
app.get('/api/time', (_req: Request, res: Response) => {
  const now = new Date();
  res.json({
    iso: now.toISOString(),
    epochMs: now.getTime(),
    source: 'server',
  });
});

app.post('/api/ai/analyze-problem', aiRateLimiter, async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY บนเซิร์ฟเวอร์ กรุณาตรวจสอบใน Settings > Secrets',
    });
    return;
  }

  const rawDescription = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
  const rawAsset = typeof req.body?.assetName === 'string' ? req.body.assetName.trim().slice(0, 120) : '';
  const rawArea = typeof req.body?.area === 'string' ? req.body.area.trim().slice(0, 100) : 'กรุงเทพมหานคร';

  if (rawDescription.length < 5 || rawDescription.length > 1000) {
    res.status(400).json({
      error: 'กรุณาอธิบายอาการหรือปัญหาอย่างน้อย 5 ตัวอักษร (ไม่เกิน 1,000 ตัวอักษร)',
    });
    return;
  }

  const catalogText = VALID_SERVICES.map(
    (s) => `- ${s.id}: ${s.nameTh} (หมวด ${s.category}, ค่าแรงเริ่มต้น ${s.baseLabor} บาท)`
  ).join('\n');

  try {
    const interaction = await callGeminiWithRetry(() =>
      ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'คุณคือวิศวกรประเมินงานซ่อมและช่างเทคนิคอาวุโสของ FIXGO Thailand ในกรุงเทพมหานคร ตอบเป็นภาษาไทยที่กระชับ ชัดเจน สมเหตุสมผลตามราคาตลาดจริงในประเทศไทย เลือก recommendedServiceId จากรายการที่กำหนดเท่านั้น และคำนวณ totalMin = laborMin + partsMin + travelEstimate และ totalMax = laborMax + partsMax + travelEstimate ให้ตรงกันเสมอ',
        input: `วิเคราะห์อาการและประเมินค่าใช้จ่ายงานซ่อมจากข้อมูลนี้:
- อาการ/ปัญหา: ${rawDescription}
- อุปกรณ์หรือรถ: ${rawAsset || 'ไม่ได้ระบุ'}
- พื้นที่: ${rawArea}

รายการบริการ FIXGO ที่เลือกได้:
${catalogText}`,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              recommendedServiceId: { type: 'string' },
              urgencyLevel: { type: 'string', enum: ['urgent', 'soon', 'normal'] },
              urgencyLabel: { type: 'string' },
              summary: { type: 'string' },
              possibleCauses: {
                type: 'array',
                items: { type: 'string' },
              },
              laborMin: { type: 'number' },
              laborMax: { type: 'number' },
              partsMin: { type: 'number' },
              partsMax: { type: 'number' },
              travelEstimate: { type: 'number' },
              estimatedDurationMinutes: { type: 'number' },
              recommendedIntervalMonths: { type: 'number' },
              diySafetyTips: {
                type: 'array',
                items: { type: 'string' },
              },
              costExplanation: { type: 'string' },
            },
            required: [
              'recommendedServiceId',
              'urgencyLevel',
              'urgencyLabel',
              'summary',
              'possibleCauses',
              'laborMin',
              'laborMax',
              'partsMin',
              'partsMax',
              'travelEstimate',
              'estimatedDurationMinutes',
              'recommendedIntervalMonths',
              'diySafetyTips',
              'costExplanation',
            ],
          },
        },
      })
    );

    const text = interaction.output_text?.trim();
    if (!text) {
      res.status(502).json({ error: 'ระบบ AI ไม่ส่งผลลัพธ์กลับมา กรุณาลองใหม่อีกครั้ง' });
      return;
    }

    const parsed = JSON.parse(text);
    const serviceId = VALID_SERVICE_IDS.has(parsed.recommendedServiceId)
      ? parsed.recommendedServiceId
      : 'svc-electric';
    const matchedService = VALID_SERVICES.find((s) => s.id === serviceId) || VALID_SERVICES[1];

    const laborMin = sanitizeNumber(parsed.laborMin, matchedService.baseLabor);
    const laborMax = Math.max(laborMin, sanitizeNumber(parsed.laborMax, laborMin + 300));
    const partsMin = sanitizeNumber(parsed.partsMin, 0);
    const partsMax = Math.max(partsMin, sanitizeNumber(parsed.partsMax, partsMin));
    const travelEstimate = sanitizeNumber(parsed.travelEstimate, 100, 0, 2000);
    const totalMin = laborMin + partsMin + travelEstimate;
    const totalMax = laborMax + partsMax + travelEstimate;

    const urgencyLevel =
      parsed.urgencyLevel === 'urgent' || parsed.urgencyLevel === 'soon' || parsed.urgencyLevel === 'normal'
        ? parsed.urgencyLevel
        : 'normal';

    res.json({
      recommendedServiceId: matchedService.id,
      recommendedServiceName: matchedService.nameTh,
      recommendedCategory: matchedService.category,
      urgencyLevel,
      urgencyLabel: String(parsed.urgencyLabel || 'ปกติ').slice(0, 60),
      summary: String(parsed.summary || '').slice(0, 500),
      possibleCauses: Array.isArray(parsed.possibleCauses)
        ? parsed.possibleCauses.map((c: unknown) => String(c).slice(0, 200)).slice(0, 4)
        : [],
      laborMin,
      laborMax,
      partsMin,
      partsMax,
      travelEstimate,
      totalMin,
      totalMax,
      estimatedDurationMinutes: sanitizeNumber(parsed.estimatedDurationMinutes, 60, 15, 480),
      recommendedIntervalMonths: sanitizeNumber(parsed.recommendedIntervalMonths, 6, 1, 36),
      diySafetyTips: Array.isArray(parsed.diySafetyTips)
        ? parsed.diySafetyTips.map((t: unknown) => String(t).slice(0, 200)).slice(0, 4)
        : [],
      costExplanation: String(parsed.costExplanation || '').slice(0, 400),
    });
  } catch (err) {
    console.error('Error in /api/ai/analyze-problem:', err);
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/ai/analyze-reminders', aiRateLimiter, async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY บนเซิร์ฟเวอร์ กรุณาตรวจสอบใน Settings > Secrets',
    });
    return;
  }

  const rawReminders = Array.isArray(req.body?.reminders) ? req.body.reminders : [];
  if (rawReminders.length === 0) {
    res.status(400).json({
      error: 'กรุณาเพิ่มรายการแจ้งเตือนอย่างน้อย 1 รายการก่อนให้ AI วิเคราะห์',
    });
    return;
  }

  const monthlyBudget = sanitizeNumber(req.body?.monthlyBudget, 5000, 0, 500000);
  interface SafeReminderItem {
    title: string;
    assetName: string;
    nextDueDate: string;
    daysUntilDue: number;
    intervalMonths: number;
    estimatedCost: number;
  }

  const safeReminders: SafeReminderItem[] = rawReminders
    .slice(0, 30)
    .map((item: unknown): SafeReminderItem => {
      const rec = typeof item === 'object' && item !== null ? (item as Record<string, unknown>) : {};
      return {
        title: String(rec.title ?? '').slice(0, 80),
        assetName: String(rec.assetName ?? '').slice(0, 100),
        nextDueDate: String(rec.nextDueDate ?? '').slice(0, 20),
        daysUntilDue: sanitizeNumber(rec.daysUntilDue, 0, -3650, 3650),
        intervalMonths: sanitizeNumber(rec.intervalMonths, 6, 1, 60),
        estimatedCost: sanitizeNumber(rec.estimatedCost, 500, 0, 200000),
      };
    });

  // Compute deterministic ground-truth totals on the server so math is exact
  const exactAnnualCost = Math.round(
    safeReminders.reduce(
      (sum: number, r: SafeReminderItem) =>
        sum + r.estimatedCost * (12 / Math.max(1, r.intervalMonths)),
      0
    )
  );
  const exactNext30DaysCost = Math.round(
    safeReminders
      .filter((r: SafeReminderItem) => r.daysUntilDue <= 30)
      .reduce((sum: number, r: SafeReminderItem) => sum + r.estimatedCost, 0)
  );
  const exactMonthlyReserve = Math.ceil(exactAnnualCost / 12);
  const exactBudgetGap = monthlyBudget - exactMonthlyReserve;

  try {
    const interaction = await callGeminiWithRetry(() =>
      ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'คุณคือผู้เชี่ยวชาญด้านการวางแผนบำรุงรักษาบ้านและยานยนต์ของ FIXGO Thailand วิเคราะห์รายการรอบซ่อมและงบประมาณที่คำนวณไว้ให้แล้ว ตอบเป็นภาษาไทยที่ชัดเจน กระชับ ใช้งานได้จริง ห้ามแต่งตัวเลขที่ขัดกับค่าคำนวณหลักที่ให้ไป',
        input: `วิเคราะห์แผนบำรุงรักษาและงบประมาณนี้:
- งบซ่อมบำรุงต่อเดือนที่ผู้ใช้ตั้งไว้: ${monthlyBudget} บาท
- ยอดประเมินรวมทั้งปี (คำนวณจริง): ${exactAnnualCost} บาท
- ยอดที่ควรกันสำรองต่อเดือน (คำนวณจริง): ${exactMonthlyReserve} บาท
- ยอดที่ต้องจ่ายใน 30 วันข้างหน้า / เลยกำหนด (คำนวณจริง): ${exactNext30DaysCost} บาท
- ส่วนต่างงบต่อเดือน (งบที่มี - ที่ควรสำรอง): ${exactBudgetGap} บาท

รายการรอบซ่อมของผู้ใช้:
${JSON.stringify(safeReminders, null, 2)}`,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              headline: { type: 'string' },
              riskLevel: { type: 'string', enum: ['high', 'medium', 'low'] },
              budgetAssessment: { type: 'string' },
              priorityItems: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    assetName: { type: 'string' },
                    action: { type: 'string' },
                    reason: { type: 'string' },
                  },
                  required: ['assetName', 'action', 'reason'],
                },
              },
              bundleSuggestions: {
                type: 'array',
                items: { type: 'string' },
              },
              savingTips: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: [
              'headline',
              'riskLevel',
              'budgetAssessment',
              'priorityItems',
              'bundleSuggestions',
              'savingTips',
            ],
          },
        },
      })
    );

    const text = interaction.output_text?.trim();
    if (!text) {
      res.status(502).json({ error: 'ระบบ AI ไม่ส่งผลลัพธ์กลับมา กรุณาลองใหม่อีกครั้ง' });
      return;
    }

    const parsed = JSON.parse(text);
    const riskLevel =
      parsed.riskLevel === 'high' || parsed.riskLevel === 'medium' || parsed.riskLevel === 'low'
        ? parsed.riskLevel
        : 'medium';

    res.json({
      headline: String(parsed.headline || '').slice(0, 240),
      riskLevel,
      totalProjectedAnnualCost: exactAnnualCost,
      recommendedMonthlyReserve: exactMonthlyReserve,
      next30DaysCost: exactNext30DaysCost,
      budgetGap: exactBudgetGap,
      budgetAssessment: String(parsed.budgetAssessment || '').slice(0, 400),
      priorityItems: Array.isArray(parsed.priorityItems)
        ? parsed.priorityItems.slice(0, 5).map((p: Record<string, unknown>) => ({
            assetName: String(p?.assetName ?? '').slice(0, 120),
            action: String(p?.action ?? '').slice(0, 140),
            reason: String(p?.reason ?? '').slice(0, 220),
          }))
        : [],
      bundleSuggestions: Array.isArray(parsed.bundleSuggestions)
        ? parsed.bundleSuggestions.map((b: unknown) => String(b).slice(0, 220)).slice(0, 4)
        : [],
      savingTips: Array.isArray(parsed.savingTips)
        ? parsed.savingTips.map((t: unknown) => String(t).slice(0, 220)).slice(0, 4)
        : [],
    });
  } catch (err) {
    console.error('Error in /api/ai/analyze-reminders:', err);
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'ไม่พบ API endpoint ที่ร้องขอ' });
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FIXGO server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FIXGO server:', err);
  process.exit(1);
});
