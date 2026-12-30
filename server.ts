import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { RuleCheckResult, SafeBrowsingInfo, UrlAnalysisResult } from './src/types.ts';
import { analyzeUrl } from './src/utils/urlAnalyzer.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProduction = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT) || 3000;

const SAFE_BROWSING_ENDPOINT = 'https://safebrowsing.googleapis.com/v4/threatMatches:find';
const SAFE_BROWSING_TIMEOUT_MS = 4500;
const SAFE_BROWSING_THREAT_TYPES = [
  'MALWARE',
  'SOCIAL_ENGINEERING',
  'UNWANTED_SOFTWARE',
  'POTENTIALLY_HARMFUL_APPLICATION',
];

const THREAT_TYPE_LABELS: Record<string, string> = {
  MALWARE: 'Malware',
  SOCIAL_ENGINEERING: 'Social Engineering (Phishing)',
  UNWANTED_SOFTWARE: 'Unwanted Software',
  POTENTIALLY_HARMFUL_APPLICATION: 'Potentially Harmful Application',
  THREAT_TYPE_UNSPECIFIED: 'Unspecified Threat',
};

function formatThreatLabel(threatType: string): string {
  return THREAT_TYPE_LABELS[threatType] ?? threatType.replace(/_/g, ' ');
}

function buildLookupUrl(result: UrlAnalysisResult): string | null {
  const protocol = result.anatomy.protocol.toLowerCase();
  if (protocol !== 'http://' && protocol !== 'https://') {
    return null;
  }
  const candidate = result.isProtocolAssumed ? `https://${result.inputUrl}` : result.inputUrl;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

async function checkGoogleSafeBrowsing(targetUrl: string | null): Promise<SafeBrowsingInfo> {
  if (!targetUrl) {
    return {
      status: 'skipped',
      threatTypes: [],
      threatLabels: [],
      note: 'Google Safe Browsing lookup was skipped for this non-web link format.',
    };
  }

  const apiKey = (process.env.SAFE_BROWSING_API_KEY || '').trim();
  if (!apiKey) {
    return {
      status: 'not_configured',
      threatTypes: [],
      threatLabels: [],
      note: 'Google Safe Browsing check is not configured on this server; showing rule-based warning-sign checks.',
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), SAFE_BROWSING_TIMEOUT_MS);

  try {
    const endpointUrl = `${SAFE_BROWSING_ENDPOINT}?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client: {
          clientId: 'safeclick',
          clientVersion: '1.0.0',
        },
        threatInfo: {
          threatTypes: SAFE_BROWSING_THREAT_TYPES,
          platformTypes: ['ANY_PLATFORM'],
          threatEntryTypes: ['URL'],
          threatEntries: [{ url: targetUrl }],
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        status: 'unavailable',
        threatTypes: [],
        threatLabels: [],
        note: 'Google Safe Browsing could not complete this lookup right now; showing rule-based warning-sign checks.',
      };
    }

    const data = (await response.json()) as {
      matches?: Array<{ threatType?: string }>;
    };

    const matches = Array.isArray(data?.matches) ? data.matches : [];
    const threatTypes = Array.from(
      new Set(
        matches
          .map((match) => (typeof match?.threatType === 'string' ? match.threatType : ''))
          .filter(Boolean)
      )
    );

    if (threatTypes.length > 0) {
      const threatLabels = threatTypes.map(formatThreatLabel);
      return {
        status: 'flagged',
        threatTypes,
        threatLabels,
        note: `Listed by Google Safe Browsing for: ${threatLabels.join(', ')}.`,
      };
    }

    return {
      status: 'clear',
      threatTypes: [],
      threatLabels: [],
      note: 'Not listed in Google Safe Browsing threat lists at the time of this check.',
    };
  } catch {
    // Never propagate upstream URLs or errors that could contain credentials
    return {
      status: 'unavailable',
      threatTypes: [],
      threatLabels: [],
      note: 'Google Safe Browsing could not be reached right now; showing rule-based warning-sign checks.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

function mergeSafeBrowsingResult(
  base: UrlAnalysisResult,
  safeBrowsing: SafeBrowsingInfo
): UrlAnalysisResult {
  if (safeBrowsing.status === 'flagged') {
    const labelList = safeBrowsing.threatLabels.join(', ');
    const codeList = safeBrowsing.threatTypes.join(', ');

    const sbCheck: RuleCheckResult = {
      id: 'google-safe-browsing',
      title: `Listed by Google Safe Browsing (${labelList})`,
      severity: 'danger',
      points: 100,
      summary: `Google Safe Browsing flagged this link with threat type: ${codeList}.`,
      detail: 'Avoid opening this link, entering personal details, or downloading anything from it.',
    };

    const mergedChecks = [sbCheck, ...base.checks.filter((c) => c.id !== 'clean-structure')];
    const warningReasons = mergedChecks
      .filter((c) => c.severity !== 'pass')
      .map((c) => `${c.title}: ${c.summary}`);

    const highRiskTips = [
      'Do not click this link, sign in, or download anything from it right now.',
      'Verify the message directly by calling the person or organization using an official number you already trust.',
      'Open a new browser tab and type the official website address yourself instead of using the link.',
      'If you already opened it and shared a password or OTP, change your password right away and contact your bank or campus IT helpdesk.',
    ];

    return {
      ...base,
      riskLevel: 'high',
      riskLabel: 'High Risk',
      score: 100,
      headline: `High Risk — Listed for ${labelList}`,
      summary: `Google Safe Browsing listed this URL as a threat (${codeList}). Do not open it.`,
      reasons: warningReasons,
      checks: mergedChecks,
      recommendations: highRiskTips,
      safeBrowsing,
    };
  }

  if (safeBrowsing.status === 'clear') {
    const clearCheck: RuleCheckResult = {
      id: 'google-safe-browsing',
      title: 'Not listed in Google Safe Browsing',
      severity: 'pass',
      points: 0,
      summary: 'No threat match was returned at the time of this check.',
      detail: 'This does not guarantee a link is trustworthy—new or unlisted pages can still be misleading.',
    };

    return {
      ...base,
      checks: [...base.checks, clearCheck],
      safeBrowsing,
    };
  }

  return {
    ...base,
    safeBrowsing,
  };
}

async function startServer() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  // Handle malformed JSON request bodies cleanly
  app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.parse.failed') {
      res.status(400).json({
        error: {
          kind: 'invalid',
          title: 'Could not read that request',
          message: 'Send a valid JSON object containing a "url" string.',
          tip: 'Example body: { "url": "https://library.northbridge.edu/study-rooms" }',
        },
      });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Rule-based URL inspection + Google Safe Browsing Lookup API (never visits submitted links)
  app.post('/api/check-url', async (req, res) => {
    try {
      const body = req.body;
      if (!body || typeof body !== 'object' || typeof body.url !== 'string') {
        res.status(400).json({
          error: {
            kind: 'invalid',
            title: 'Missing web address',
            message: 'Enter or paste a web address as text to check it for warning signs.',
            tip: 'Example format: https://library.northbridge.edu/study-rooms',
          },
        });
        return;
      }

      const outcome = analyzeUrl(body.url);
      if (!outcome.ok) {
        res.status(400).json({ error: outcome.error });
        return;
      }

      const lookupUrl = buildLookupUrl(outcome.result);
      const safeBrowsing = await checkGoogleSafeBrowsing(lookupUrl);
      const combined = mergeSafeBrowsingResult(outcome.result, safeBrowsing);

      res.status(200).json(combined);
    } catch {
      res.status(500).json({
        error: {
          kind: 'server',
          title: 'Unable to complete the check right now',
          message: 'An unexpected server error occurred while inspecting that address.',
          tip: 'Please wait a moment and click Try Again.',
        },
      });
    }
  });

  // Handle unknown /api routes with JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({
      error: {
        kind: 'invalid',
        title: 'API route not found',
        message: 'Use POST /api/check-url to inspect a web address.',
        tip: 'Check the endpoint path and try again.',
      },
    });
  });

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (indexFile.startsWith(distDir + path.sep) && fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
        return;
      }
      res.status(404).send('Build output not found. Run npm run build first.');
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`SafeClick server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SafeClick server:', err);
  process.exit(1);
});
