import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import { retrieveRelevantRegulations } from './src/utils/ragRetriever.ts';
import { evaluateComplianceAssessment } from './src/utils/complianceEngine.ts';
import { OFFICIAL_KNOWLEDGE_BASE } from './src/data/knowledgeBase.ts';
import type { ApplicabilityStatus, BusinessProfile } from './src/types/compliance.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.use(express.json({ limit: '512kb' }));

// Security headers
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=()');
  next();
});

// Simple sliding-window rate limiter per IP for AI routes (with bounded pruning)
const rateBuckets = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 25;
const RATE_LIMIT_PRUNE_THRESHOLD = 200;

function pruneExpiredBuckets(now: number): void {
  for (const [key, timestamps] of rateBuckets.entries()) {
    const active = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
    if (active.length === 0) {
      rateBuckets.delete(key);
    } else {
      rateBuckets.set(key, active);
    }
  }
}

function aiRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  if (rateBuckets.size > RATE_LIMIT_PRUNE_THRESHOLD) {
    pruneExpiredBuckets(now);
  }
  const history = (rateBuckets.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (history.length >= RATE_LIMIT_MAX_REQUESTS) {
    res.status(429).json({
      error: 'Too many AI requests. Please wait a minute before trying again or continue in Demo Mode.',
    });
    return;
  }
  history.push(now);
  rateBuckets.set(ip, history);
  next();
}

function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

const businessProfileSchema = z.object({
  id: z.string().min(1).max(120),
  businessName: z.string().min(1).max(160),
  applicantName: z.string().max(160).optional().default(''),
  applicantEmail: z.string().max(200).optional().default(''),
  applicantPhone: z.string().max(40).optional().default(''),
  description: z.string().min(1).max(2000),
  category: z.enum([
    'cloud_kitchen',
    'restaurant_food',
    'food_manufacturing',
    'retail_clothing',
    'it_software',
    'beauty_salon',
    'general_manufacturing',
    'ecommerce_trading',
    'professional_services',
  ]),
  categoryLabel: z.string().min(1).max(120),
  state: z.string().max(100),
  city: z.string().max(100),
  activities: z.array(z.string().max(200)).max(15).default([]),
  ownershipType: z.enum([
    'Sole Proprietorship',
    'Partnership',
    'LLP',
    'Private Limited Company',
    'One Person Company',
    'Undecided',
  ]),
  employeeCount: z.number().int().min(0).max(100000).nullable(),
  turnoverRange: z.enum([
    'Below ₹12 lakh',
    '₹12 lakh – ₹20 lakh',
    '₹20 lakh – ₹40 lakh',
    '₹40 lakh – ₹1.5 crore',
    '₹1.5 crore – ₹20 crore',
    'Above ₹20 crore',
    'Unsure',
  ]),
  premisesType: z.enum([
    'Home-based',
    'Rented commercial space',
    'Owned commercial space',
    'Co-working / Shared kitchen',
    'Online / No fixed premises',
  ]),
  involvesFood: z.boolean(),
  foodPreparationType: z
    .enum([
      'Cloud kitchen / Delivery only',
      'Dine-in restaurant',
      'Packaged food manufacturing',
      'Bakery / Catering',
      'Retail food sales',
      'Not applicable',
    ])
    .optional(),
  involvesManufacturing: z.boolean(),
  involvesImportExport: z.boolean(),
  interstateSupply: z.boolean(),
  sellsViaPlatforms: z.boolean(),
  usesCommercialGasOrPower: z.boolean().optional(),
  isDemo: z.boolean().optional(),
  updatedAt: z.string().optional().default(() => new Date().toISOString()),
});

const ALLOWED_STATUSES: ApplicabilityStatus[] = [
  'Applicable',
  'Potentially applicable',
  'Additional information required',
  'Verification required',
  'Not applicable',
];

function extractGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return {
      status: 403,
      message: 'The Gemini API key appears invalid or lacks permission. Please verify it in Settings > Secrets, or switch to Demo Mode.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API quota limit reached. Please retry shortly or continue in Demo Mode.',
    };
  }
  return {
    status: 502,
    message: 'Unable to reach Gemini AI right now. You can retry or switch to the Official-Source Rule Engine (Demo Mode).',
  };
}

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    aiConfigured: getGeminiClient() !== null,
  });
});

// Official-source RAG retrieval route
app.post('/api/rag/search', (req: Request, res: Response) => {
  const schema = z.object({
    query: z.string().min(1).max(1000),
    profile: businessProfileSchema.partial().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid search query.' });
    return;
  }
  const sources = retrieveRelevantRegulations(parsed.data.query, parsed.data.profile, 6);
  res.json({ sources });
});

// AI Compliance Assessment (RAG + Gemini structured JSON)
app.post('/api/ai/assess', aiRateLimiter, async (req: Request, res: Response) => {
  const parsed = z.object({ profile: businessProfileSchema }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid business profile payload.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Live Gemini AI is not configured on this server (missing GEMINI_API_KEY in Settings > Secrets). Use Official-Source Rule Engine (Demo Mode) to continue immediately.',
    });
    return;
  }

  const profile = parsed.data.profile as BusinessProfile;
  const baseline = evaluateComplianceAssessment(profile, 'gemini-rag');
  const retrievedContext = baseline.retrievedSources
    .map(
      (s, i) =>
        `[Source ${i + 1}] id=${s.entryId} | ${s.name} | Authority: ${s.authority} | URL: ${s.officialPortalUrl} | Verified: ${s.lastVerifiedDate}\n${s.snippet}`
    )
    .join('\n\n');

  const validIds = OFFICIAL_KNOWLEDGE_BASE.map((e) => e.id).join(', ');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'You are DocuPilot, an Indian business compliance intelligence assistant. ' +
        'Ground EVERY regulatory claim strictly in the provided official-source context. ' +
        'NEVER fabricate government fees, deadlines, URLs, or legal rules. ' +
        'If a fee cannot be verified in the context, state "Verification required — consult the relevant government authority." ' +
        'Do not automatically mark every registration mandatory; determine applicability from business type, location, ownership, turnover, employees, and activities.',
      input:
        `Business Profile:\n${JSON.stringify({
          businessName: profile.businessName,
          categoryLabel: profile.categoryLabel,
          state: profile.state,
          city: profile.city,
          ownershipType: profile.ownershipType,
          turnoverRange: profile.turnoverRange,
          employeeCount: profile.employeeCount,
          premisesType: profile.premisesType,
          involvesFood: profile.involvesFood,
          foodPreparationType: profile.foodPreparationType,
          involvesManufacturing: profile.involvesManufacturing,
          involvesImportExport: profile.involvesImportExport,
          interstateSupply: profile.interstateSupply,
          sellsViaPlatforms: profile.sellsViaPlatforms,
          description: profile.description,
        })}\n\nRetrieved Official Sources:\n${retrievedContext}\n\n` +
        `Allowed knowledgeId values: ${validIds}.\n` +
        'Return a crisp executive summary and concise applicability refinements for the relevant knowledgeIds.',
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            refinements: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  knowledgeId: { type: 'string' },
                  status: {
                    type: 'string',
                    enum: ALLOWED_STATUSES,
                  },
                  reasonForApplicability: { type: 'string' },
                  plainLanguageExplanation: { type: 'string' },
                },
                required: ['knowledgeId', 'status', 'reasonForApplicability', 'plainLanguageExplanation'],
              },
            },
          },
          required: ['summary', 'refinements'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      throw new Error('Empty structured response from Gemini AI.');
    }

    const aiOutput = JSON.parse(rawText) as {
      summary?: string;
      refinements?: Array<{
        knowledgeId: string;
        status: ApplicabilityStatus;
        reasonForApplicability: string;
        plainLanguageExplanation: string;
      }>;
    };

    const refinementMap = new Map(
      (aiOutput.refinements ?? []).map((r) => [r.knowledgeId, r])
    );

    const mergedRequirements = baseline.requirements.map((req) => {
      const ref = refinementMap.get(req.knowledgeId);
      if (!ref || !ALLOWED_STATUSES.includes(ref.status)) {
        return { ...req, isSimulatedNotice: undefined };
      }
      return {
        ...req,
        status: ref.status,
        reasonForApplicability: ref.reasonForApplicability,
        plainLanguageExplanation: ref.plainLanguageExplanation,
        isSimulatedNotice: undefined,
      };
    });

    const applicableOnly = mergedRequirements.filter((r) => r.status === 'Applicable');
    const verifiedTotalFeeMin = applicableOnly.reduce(
      (sum, item) =>
        item.statutoryFeeVerified && typeof item.statutoryFeeNumeric === 'number'
          ? sum + item.statutoryFeeNumeric
          : sum,
      0
    );

    res.json({
      assessment: {
        ...baseline,
        engineMode: 'gemini-rag',
        engineLabel: 'Gemini AI + Official-Source RAG',
        summary: aiOutput.summary || baseline.summary,
        requirements: mergedRequirements,
        verifiedTotalFeeMin,
      },
    });
  } catch (err) {
    const mapped = extractGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// Contextual Multilingual AI Chat (RAG + Gemini)
app.post('/api/ai/chat', aiRateLimiter, async (req: Request, res: Response) => {
  const schema = z.object({
    question: z.string().min(1).max(1500),
    language: z.enum(['en-IN', 'hi-IN', 'bn-IN']).default('en-IN'),
    profile: businessProfileSchema,
    assessment: z.object({
      summary: z.string().max(2000),
      pendingInformation: z.array(z.string().max(200)).max(20),
      requirements: z
        .array(
          z.object({
            name: z.string().max(200),
            shortName: z.string().max(100),
            status: z.string().max(80),
            officialSourceUrl: z.string().max(300),
            statutoryFeeText: z.string().max(400),
          })
        )
        .max(30),
    }),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid chat request.' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Live Gemini AI is not configured (missing GEMINI_API_KEY). Switch to Demo Mode to receive grounded answers from the official-source knowledge base.',
    });
    return;
  }

  const { question, language, profile, assessment } = parsed.data;
  const retrieved = retrieveRelevantRegulations(question, profile as BusinessProfile, 4);
  const citations = retrieved.map((r) => ({
    title: r.name,
    url: r.officialPortalUrl,
    authority: r.authority,
  }));

  const languageDirective =
    language === 'bn-IN'
      ? 'Respond clearly and naturally in Bengali (বাংলা), keeping official acronyms/portal URLs like FSSAI, GST, foscos.fssai.gov.in in English script.'
      : language === 'hi-IN'
        ? 'Respond clearly and naturally in Hindi (हिन्दी), keeping official acronyms/portal URLs like FSSAI, GST, foscos.fssai.gov.in in English script.'
        : 'Respond clearly and concisely in plain English suitable for Indian MSME founders.';

  const contextBlock = retrieved
    .map(
      (r, i) =>
        `[${i + 1}] ${r.name} (${r.authority}) — ${r.officialPortalUrl}\n${r.snippet}`
    )
    .join('\n\n');

  const pathwayBlock = assessment.requirements
    .map((r) => `- ${r.shortName}: ${r.status} | Fee: ${r.statutoryFeeText} | Portal: ${r.officialSourceUrl}`)
    .join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      store: false,
      system_instruction:
        'You are DocuPilot, an authoritative, calm Indian business compliance navigator. ' +
        'Answer strictly using the business profile, current assessment, and retrieved official government materials provided. ' +
        'NEVER fabricate fees, URLs, deadlines, or legal mandates. If something is unverified, explicitly say: "Verification required — consult the relevant government authority." ' +
        'Include official portal URLs in your reply and keep answers concise (max 180 words). ' +
        languageDirective,
      input:
        `Business: ${profile.businessName} (${profile.categoryLabel}, ${profile.ownershipType}) in ${profile.city}, ${profile.state}. ` +
        `Turnover: ${profile.turnoverRange}. Employees: ${profile.employeeCount ?? 'unspecified'}. Premises: ${profile.premisesType}.\n` +
        `Pending info: ${assessment.pendingInformation.join(', ') || 'None'}.\n\n` +
        `Current Compliance Pathway:\n${pathwayBlock}\n\n` +
        `Retrieved Official Sources:\n${contextBlock}\n\n` +
        `User Question: ${question}`,
    });

    const content = interaction.output_text?.trim();
    if (!content) {
      throw new Error('Empty response from Gemini AI.');
    }

    res.json({
      content,
      citations,
      engineMode: 'gemini-rag',
    });
  } catch (err) {
    const mapped = extractGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

async function startServer(): Promise<void> {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DocuPilot running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
