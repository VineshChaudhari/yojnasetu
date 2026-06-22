/**
 * api/claude.js — Vercel Serverless Function
 *
 * This is the secure API proxy for production.
 * The Anthropic API key lives in Vercel's environment variables (server-side),
 * never exposed to the browser.
 *
 * To deploy:
 *   1. Push to GitHub
 *   2. Import repo in vercel.com
 *   3. Add environment variable: ANTHROPIC_API_KEY = sk-ant-xxxx
 *   4. Deploy — the /api/claude route is created automatically
 *
 * Local dev: uses VITE_ANTHROPIC_API_KEY directly (see claudeApi.js)
 */

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';

export default async function handler(req, res) {
  // Only accept POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // CORS — allow your Vercel domain + localhost
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'Server configuration error: ANTHROPIC_API_KEY not set in Vercel environment variables.',
    });
  }

  try {
    const response = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'Content-Type':      'application/json',
        'x-api-key':         apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message ?? `Anthropic API error ${response.status}`,
      });
    }

    return res.status(200).json(data);

  } catch (err) {
    console.error('Proxy error:', err);
    return res.status(500).json({ error: err.message });
  }
}
