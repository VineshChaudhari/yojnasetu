# 🚀 Deploying YojnaSetu to Vercel (5 minutes)

## Prerequisites
- GitHub account
- Vercel account (free at vercel.com)
- Anthropic API key (free credits at console.anthropic.com)

---

## Step 1 — Push to GitHub

```bash
cd yojnasetu
git init
git add .
git commit -m "Initial YojnaSetu build"
git remote add origin https://github.com/YOUR_USERNAME/yojnasetu.git
git push -u origin main
```

---

## Step 2 — Import in Vercel

1. Go to **vercel.com/new**
2. Click **Import Git Repository**
3. Select your `yojnasetu` repo
4. Vercel auto-detects Vite — leave defaults as-is
5. Click **Deploy** (first deploy will fail — that's OK, fix in Step 3)

---

## Step 3 — Add the API Key

1. Go to your project in Vercel dashboard
2. **Settings → Environment Variables**
3. Add:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** `sk-ant-xxxxxxxxxxxxxxxx` (your key from console.anthropic.com)
   - **Environments:** Production + Preview + Development
4. Click **Save**

---

## Step 4 — Redeploy

1. Go to **Deployments** tab
2. Click **⋯** on the latest deployment
3. Click **Redeploy**
4. Wait ~60 seconds
5. Your app is live at `https://yojnasetu.vercel.app` (or your custom URL)

---

## Step 5 — Verify it works

Open the URL and tap **Meena's demo** — if the matching runs and results appear,
the deployment is successful.

---

## Environment Variables Summary

| Variable             | Where set           | Used by         |
|----------------------|---------------------|-----------------|
| `VITE_ANTHROPIC_API_KEY` | `.env` file       | Local dev only  |
| `ANTHROPIC_API_KEY`  | Vercel dashboard    | Production only |

The app automatically routes API calls through `/api/claude` (serverless function)
in production, keeping your API key server-side and never exposed to the browser.

---

## Custom Domain (optional)

1. Vercel dashboard → **Settings → Domains**
2. Add your domain (e.g. `yojnasetu.in`)
3. Update DNS records as instructed
4. SSL is automatic

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| "API key not configured" error | Add `ANTHROPIC_API_KEY` in Vercel env vars and redeploy |
| Build fails | Check Node version is 18+ in Vercel settings |
| Matching takes too long | Normal — Claude takes 15-20s for the full matching call |
| Hindi text not rendering | Ensure Google Fonts are loading (check network tab) |

---

## Share your live URL

Once deployed, share it:
- Add the URL to your Devpost submission
- Use the WhatsApp share button in the app results
- Include a screen recording of the Meena demo in your video submission

**Your submission URL format:** `https://yojnasetu-[random].vercel.app`
