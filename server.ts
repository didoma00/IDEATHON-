import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'smartshield-ide' });
  });

  app.post('/api/copilot', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Add your key in Settings > Secrets to enable SmartShield Copilot.',
      });
      return;
    }

    const { prompt, view, context } = req.body ?? {};
    if (typeof prompt !== 'string' || !prompt.trim()) {
      res.status(400).json({ error: 'Prompt must be a non-empty string.' });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = [
        'You are SmartShield Copilot inside SmartShield IDE, a closed-loop Red & Blue Team security orchestration workbench.',
        'Target scope: staging.el-bahdja-erp.dz (El-Bahdja ERP SME, Auth #DZ-2026-089, Active-Limited tier).',
        'Active stack: StackStorm (st2) Orquesta 7-step closed loop, Wazuh rules (#100420 on SID 31100 for /api/v1/orders T1190 SQLi), SQLMap, Nmap, Nuclei, Suricata, OSQuery, OWASP ZAP.',
        'Keep replies concise (2-5 short sentences or a compact code snippet), technically accurate, and directly actionable for the operator.',
        'If asked to translate executive summaries into French (FR) or Arabic (AR), provide accurate, natural executive prose.',
        `Current IDE view: ${String(view || 'audit-workbench')}.`,
        context ? `Live workspace context: ${JSON.stringify(context)}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt.trim(),
        config: {
          systemInstruction,
        },
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        res.status(502).json({ error: 'SmartShield Copilot returned an empty response.' });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected Copilot service error.';
      console.error('[SmartShield Copilot Error]', message);
      res.status(502).json({ error: `Copilot request failed: ${message}` });
    }
  });

  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SmartShield IDE server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SmartShield IDE server:', err);
  process.exit(1);
});
