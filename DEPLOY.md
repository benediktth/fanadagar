# Deployment Guide - Fanadagar

## Prerequisites

1. **Neon Postgres Account** - https://neon.tech (free tier)
2. **Resend Account** - https://resend.com (free tier: 3000 emails/month)
3. **Vercel Account** - https://vercel.com (free tier)
4. **GitHub Account** - Repository at https://github.com/benediktth/fanadagar

## Step 1: Create Neon Postgres Database

1. Go to https://neon.tech and create a new project
2. Create a database named `fanadagar`
3. Copy the connection string (looks like: `postgresql://user:pass@host.neon.tech/fanadagar`)
4. Save this for Step 4

## Step 2: Initialize Database

Connect to your Neon database and run the SQL schema:

```bash
# Option A: Using psql
psql "postgresql://user:pass@host.neon.tech/fanadagar" < scripts/init-db.sql

# Option B: Using Neon Console
# Copy contents of scripts/init-db.sql and run in Neon's SQL Editor
```

## Step 3: Seed 2026 Flag Days

```bash
export DATABASE_URL="postgresql://user:pass@host.neon.tech/fanadagar"
npx tsx scripts/seed-flag-days.ts
```

You should see output like:
```
Seeding 2026 flag days...
✓ 2026-01-01 — 1. janúar — Nýársdagurinn
✓ 2026-04-03 — Föstudagurinn langi
...
✅ Seeded 10 flag days for 2026
```

## Step 4: Get Resend API Key

1. Go to https://resend.com
2. Create a new API key
3. Copy the key (starts with `re_`)
4. Save this for Step 5

**Note:** You'll need to verify your domain (`fanadagar.is`) in Resend before sending emails. For testing, you can use Resend's test domain.

## Step 5: Deploy to Vercel

### Via Vercel Dashboard

1. Go to https://vercel.com/new
2. Import your GitHub repository: `https://github.com/benediktth/fanadagar`
3. Configure environment variables:

   **Required:**
   ```
   DATABASE_URL=postgresql://user:pass@host.neon.tech/fanadagar
   RESEND_API_KEY=re_your_key_here
   VAPID_PUBLIC_KEY=BGiy-QSaIMiZpfmMOQGAJ5wYAhVRiGGwUy60J6AW6b9zBa-ahXvXZa82upN2z18S7vzH5VLjTV5nGX3sOSgdRqg
   VAPID_PRIVATE_KEY=Ww_IRUv6OlY0sZN44SH_NebdMHmKcWtUcWnm3hCFzmQ
   VAPID_SUBJECT=mailto:noreply@fanadagar.is
   NEXT_PUBLIC_VAPID_KEY=BGiy-QSaIMiZpfmMOQGAJ5wYAhVRiGGwUy60J6AW6b9zBa-ahXvXZa82upN2z18S7vzH5VLjTV5nGX3sOSgdRqg
   NEXT_PUBLIC_BASE_URL=https://your-project-name.vercel.app
   ```

4. Click "Deploy"

## Step 6: Configure GitHub Actions (Cron Job)

**Why GitHub Actions?** Vercel's free tier only allows daily cron jobs. We need hourly checks for our 3 notification windows (19:00, sunrise, sunset). GitHub Actions provides 2000 free minutes/month.

The cron job is already configured in `.github/workflows/send-notifications.yml` and will run automatically once you add the secret.

### Add GitHub Secret

1. Go to your GitHub repo: **https://github.com/benediktth/fanadagar**
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Click **"New repository secret"**
4. Add:
   - **Name:** `VERCEL_URL`
   - **Value:** `https://your-project-name.vercel.app` (your Vercel deployment URL)
5. Click **"Add secret"**

### Test the Cron Job

1. Go to **Actions** tab in your GitHub repo
2. Click **"Send Flag Day Notifications"** workflow
3. Click **"Run workflow"** dropdown → **"Run workflow"** button
4. Wait ~10 seconds, refresh, and check the run logs

You should see:
```
Notification check completed
Cron job ran at [timestamp]
```

## Step 7: Generate PWA Icons (Optional but Recommended)

The app needs two icon files:
- `public/icon-192.png` (192×192px)
- `public/icon-512.png` (512×512px)

**Quick option:** Use Icelandic flag emoji 🇮🇸 on white background.

Tools:
- https://favicon.io/emoji-favicons/
- Or upload to https://realfavicongenerator.net/

Add icons and push:
```bash
# After adding icons to public/
git add public/icon-*.png
git commit -m "Add PWA icons"
git push
```

Vercel will auto-deploy the update.

## Step 8: Test the Deployment

1. **Visit your site:** `https://your-project-name.vercel.app`
2. **Test flag days display:** Should show list of upcoming 2026 flag days
3. **Test email subscription:**
   - Click "Ég vil fá tilkynningar um fanadaga"
   - Choose "Tölvupóstur"
   - Enter your email
   - Check inbox for verification email
4. **Test PWA subscription:**
   - Choose "App tilkynningar (PWA)"
   - Grant notification permission
   - Install PWA to home screen (iOS Safari or Android Chrome)
5. **Test cron job manually:**
   - Visit `https://your-project-name.vercel.app/api/cron/send-notifications`
   - Should return JSON: `{"message": "No notifications due at this time", ...}`

## Step 9: Verify Email Domain (Production)

For production use with `noreply@fanadagar.is`:

1. Go to Resend Dashboard → Domains
2. Add your domain: `fanadagar.is`
3. Add DNS records (SPF, DKIM, DMARC) to your domain registrar
4. Wait for verification (5-30 minutes)

## Troubleshooting

### Issue: "Failed to fetch flag days"
- **Cause:** DATABASE_URL not set or invalid
- **Fix:** Check Vercel environment variables, re-deploy

### Issue: "Email not sending"
- **Cause:** RESEND_API_KEY invalid or domain not verified
- **Fix:** Check Resend dashboard, verify domain, check API key

### Issue: "PWA notifications not working"
- **Cause:** VAPID keys not set or service worker not registering
- **Fix:** Check browser console for errors, verify NEXT_PUBLIC_VAPID_KEY is set

### Issue: "GitHub Actions cron not running"
- **Cause:** VERCEL_URL secret not set or workflow syntax error
- **Fix:** Check GitHub repo Settings → Secrets, verify workflow file syntax

### Issue: "No notifications sent even though cron runs"
- **Cause:** UTC times may not match current time ±15 min window
- **Fix:** Check logs, wait for next window, or manually trigger test

## Monitoring

- **Vercel Logs:** Vercel Dashboard → Project → Functions
- **Failed Notifications:** Query `failed_notifications` table in Neon
- **Cron Job Status:** GitHub repo → Actions tab

## Post-Deployment Checklist

- [ ] Database seeded with 2026 flag days
- [ ] Email domain verified in Resend
- [ ] PWA icons added (icon-192.png, icon-512.png)
- [ ] GitHub Actions secret (VERCEL_URL) configured
- [ ] Test email subscription flow end-to-end
- [ ] Test PWA subscription flow end-to-end
- [ ] Verify cron job runs every hour
- [ ] Check first notification sends at correct time
- [ ] Set up monitoring/alerting for failed notifications

## Costs (Free Tier Limits)

- **Vercel:** 100 GB-hours function execution/month (sufficient)
- **Neon Postgres:** 500MB storage (sufficient for ~10,000 subscriptions)
- **Resend:** 3000 emails/month, 100/day (= ~100 users with 3 notifications each)
- **GitHub Actions:** 2000 minutes/month (sufficient for hourly cron = ~1 min/month)

**All free tiers are sufficient for initial launch!**

**Upgrade triggers:**
- \>3000 emails/month → Upgrade Resend ($20/month for 50k emails)
- \>10,000 subscriptions → Upgrade Neon ($19/month for 10GB)

---

## Environment Variables Summary

Copy this to your Vercel project settings:

```bash
# Database
DATABASE_URL=postgresql://user:pass@host.neon.tech/fanadagar

# Email
RESEND_API_KEY=re_your_key_here

# PWA Push Notifications (already generated, use these values)
VAPID_PUBLIC_KEY=BGiy-QSaIMiZpfmMOQGAJ5wYAhVRiGGwUy60J6AW6b9zBa-ahXvXZa82upN2z18S7vzH5VLjTV5nGX3sOSgdRqg
VAPID_PRIVATE_KEY=Ww_IRUv6OlY0sZN44SH_NebdMHmKcWtUcWnm3hCFzmQ
VAPID_SUBJECT=mailto:noreply@fanadagar.is

# Public (exposed to browser)
NEXT_PUBLIC_VAPID_KEY=BGiy-QSaIMiZpfmMOQGAJ5wYAhVRiGGwUy60J6AW6b9zBa-ahXvXZa82upN2z18S7vzH5VLjTV5nGX3sOSgdRqg
NEXT_PUBLIC_BASE_URL=https://your-project-name.vercel.app
```

**GitHub Actions Secret:**
```bash
# Add to GitHub repo Settings → Secrets and variables → Actions
VERCEL_URL=https://your-project-name.vercel.app
```
