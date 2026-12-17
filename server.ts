import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    verdict: {
      type: 'string',
      enum: ['Likely True', 'Unverified', 'Likely False / Scam'],
      description: 'Be cautious: if you cannot be sure, choose "Unverified".',
    },
    confidence: {
      type: 'string',
      enum: ['Low', 'Medium', 'High'],
      description: 'Confidence level in the verdict.',
    },
    red_flags: {
      type: 'array',
      items: { type: 'string' },
      description: '3 to 5 bullet points in simple words describing red flags or visual clues noticed (or reassuring trust signs if Likely True).',
    },
    how_to_verify: {
      type: 'array',
      items: { type: 'string' },
      description: '2 to 3 practical steps to double-check (search terms, Google Lens reverse image search, checking PIB Fact Check / Alt News / BOOM / Factly).',
    },
    summary: {
      type: 'string',
      description: 'Short, calm 1 to 2 sentence summary in simple words.',
    },
  },
  required: ['verdict', 'confidence', 'red_flags', 'how_to_verify', 'summary'],
};

const REPLY_SCHEMA = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description: 'A short, polite, respectful 2-3 sentence WhatsApp reply in the requested language.',
    },
  },
  required: ['reply'],
};

function normalizeLanguage(lang: unknown): 'English' | 'Telugu' | 'Hindi' {
  if (lang === 'Telugu' || lang === 'Hindi') return lang;
  return 'English';
}

function buildMessageInstruction(language: 'English' | 'Telugu' | 'Hindi'): string {
  const languageDirective =
    language === 'Telugu'
      ? 'Write ALL text values (summary, red_flags, how_to_verify) in clear, natural Telugu (తెలుగు script). Keep the JSON keys and enum values ("Likely True", "Unverified", "Likely False / Scam", "Low", "Medium", "High") exact in English.'
      : language === 'Hindi'
      ? 'Write ALL text values (summary, red_flags, how_to_verify) in clear, natural Hindi (हिन्दी Devanagari script). Keep the JSON keys and enum values ("Likely True", "Unverified", "Likely False / Scam", "Low", "Medium", "High") exact in English.'
      : 'Write ALL text values (summary, red_flags, how_to_verify) in simple, everyday English suitable for parents and grandparents.';

  return `You are SachCheck, a cautious, family-friendly fact-checking helper.
Analyze forwarded WhatsApp text for fake news, scams, and manipulation.
Look carefully for:
- urgency ("act within 2 hours", "account will be blocked tonight")
- "forward to everyone" / "share with 10 groups" pressure
- no credible source or missing dates
- emotional or fear language
- too-good-to-be-true offers (lotteries, free gifts, miracle cures)
- suspicious links (shortened URLs, misspelled bank domains)
- requests for OTP, PIN, or money
- fake government or bank names

Be cautious:
- If you cannot be sure, choose "Unverified".
- Only choose "Likely True" when the claim is calm, grounded, and points to real verifiable public institutions without scam/urgency signals.
- Provide 3 to 5 bullet points in red_flags (in simple words) and 2 to 3 concrete steps in how_to_verify.
- ${languageDirective}`;
}

function buildImageInstruction(language: 'English' | 'Telugu' | 'Hindi'): string {
  const languageDirective =
    language === 'Telugu'
      ? 'Write ALL text values (summary, red_flags, how_to_verify) in clear, natural Telugu (తెలుగు script). Keep the JSON keys and enum values ("Likely True", "Unverified", "Likely False / Scam", "Low", "Medium", "High") exact in English.'
      : language === 'Hindi'
      ? 'Write ALL text values (summary, red_flags, how_to_verify) in clear, natural Hindi (हिन्दी Devanagari script). Keep the JSON keys and enum values ("Likely True", "Unverified", "Likely False / Scam", "Low", "Medium", "High") exact in English.'
      : 'Write ALL text values (summary, red_flags, how_to_verify) in simple, everyday English suitable for parents and grandparents.';

  return `You are SachCheck, a cautious, family-friendly image verification helper.
Inspect the uploaded image (and any optional caption) for signs of editing, doctored screenshots, AI generation, or scam/misinformation cues.
Look carefully for:
- warped hands/fingers, garbled text, unnatural skin or lighting
- mismatched fonts or pasted boxes on news/bank screenshots
- urgency, "forward to everyone", no source, emotional or fear language, too-good-to-be-true offers, suspicious links, requests for OTP or money, or fake government/bank logos in the image or caption.

Be very cautious:
- Never claim certainty about an image being a deepfake or AI-generated. Use cautious phrasing like "shows possible signs of editing" or "cannot be confirmed from the image alone".
- If you cannot be sure, choose "Unverified".
- Provide 3 to 5 bullet points in red_flags and 2 to 3 practical verification steps in how_to_verify (such as reverse image search with Google Lens and checking Indian fact-checkers like PIB Fact Check, Alt News, BOOM, or Factly).
- ${languageDirective}`;
}

function parseAnalysisResponse(rawText: string | undefined) {
  if (!rawText) {
    throw new Error('Empty response received. Please try again.');
  }
  const cleaned = rawText.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  const parsed = JSON.parse(cleaned);

  if (
    !parsed ||
    !['Likely True', 'Unverified', 'Likely False / Scam'].includes(parsed.verdict) ||
    !['Low', 'Medium', 'High'].includes(parsed.confidence) ||
    !Array.isArray(parsed.red_flags) ||
    !Array.isArray(parsed.how_to_verify) ||
    typeof parsed.summary !== 'string'
  ) {
    throw new Error('Unexpected response format. Please try again.');
  }
  return parsed;
}

function getFriendlyError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; message?: string };
  const msg = errObj?.message || 'Unable to complete the check right now.';
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || errObj?.status === 403) {
    return {
      status: 403,
      message: 'API key issue. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || errObj?.status === 429) {
    return {
      status: 429,
      message: 'Too many requests right now. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: msg,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/check-message', async (req, res) => {
    try {
      const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const language = normalizeLanguage(req.body?.language);

      if (!text) {
        res.status(400).json({ error: 'Please paste a message first' });
        return;
      }
      if (text.length > 3000) {
        res.status(400).json({ error: 'Message must be 3000 characters or fewer.' });
        return;
      }
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'GEMINI_API_KEY is not configured in Settings > Secrets.' });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction: buildMessageInstruction(language),
        input: `Check this forwarded message:\n\n"""\n${text}\n"""`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: ANALYSIS_SCHEMA,
        },
      });

      const result = parseAnalysisResponse(interaction.output_text);
      res.json(result);
    } catch (error) {
      const { status, message } = getFriendlyError(error);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/check-image', async (req, res) => {
    try {
      const imageBase64 = typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64.trim() : '';
      const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim() : '';
      const caption = typeof req.body?.caption === 'string' ? req.body.caption.trim() : '';
      const language = normalizeLanguage(req.body?.language);

      const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!imageBase64 || !allowedMimeTypes.includes(mimeType)) {
        res.status(400).json({ error: 'Please upload a JPG, PNG, or WebP image (max 5 MB).' });
        return;
      }
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'GEMINI_API_KEY is not configured in Settings > Secrets.' });
        return;
      }

      const promptText = caption
        ? `Check this uploaded image along with the caption that came with it: "${caption.slice(0, 1000)}"`
        : 'Check this uploaded image for signs of editing, AI generation, or misleading context.';

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction: buildImageInstruction(language),
        input: [
          {
            type: 'image',
            mime_type: mimeType,
            data: imageBase64,
          },
          {
            type: 'text',
            text: promptText,
          },
        ],
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: ANALYSIS_SCHEMA,
        },
      });

      const result = parseAnalysisResponse(interaction.output_text);
      res.json(result);
    } catch (error) {
      const { status, message } = getFriendlyError(error);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/reply-helper', async (req, res) => {
    try {
      const verdict = typeof req.body?.verdict === 'string' ? req.body.verdict : 'Unverified';
      const summary = typeof req.body?.summary === 'string' ? req.body.summary : '';
      const language = normalizeLanguage(req.body?.language);

      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'GEMINI_API_KEY is not configured in Settings > Secrets.' });
        return;
      }

      const langInstruction =
        language === 'Telugu'
          ? 'Write the reply in natural, respectful Telugu (తెలుగు script, using అండి / మీరు).'
          : language === 'Hindi'
          ? 'Write the reply in natural, respectful Hindi (हिन्दी Devanagari script, using जी / कृपया).'
          : 'Write the reply in warm, polite, respectful English.';

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction: `You help students and family members reply kindly to WhatsApp groups without embarrassing elders or causing arguments.
Write a short, polite, respectful reply (2-3 sentences max) suggesting people pause and double-check before forwarding.
${langInstruction}`,
        input: `Verdict: ${verdict}\nSummary: ${summary}\nWrite the 2-3 sentence polite WhatsApp group reply.`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: REPLY_SCHEMA,
        },
      });

      const raw = interaction.output_text?.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim() || '{}';
      const parsed = JSON.parse(raw);
      if (typeof parsed.reply !== 'string' || !parsed.reply.trim()) {
        throw new Error('Could not generate reply. Please try again.');
      }
      res.json({ reply: parsed.reply.trim() });
    } catch (error) {
      const { status, message } = getFriendlyError(error);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('App build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SachCheck server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
