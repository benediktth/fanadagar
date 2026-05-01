# Fanadagar — Icelandic Flag Day Notification App

PWA + Email app that sends notifications for Icelandic national flag days (fanadagar).

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Copy `.env.example` to `.env.local` and fill in:
   - `DATABASE_URL`: Neon Postgres connection string
   - `RESEND_API_KEY`: Resend API key for email notifications
   - VAPID keys are already generated (or run: `npx web-push generate-vapid-keys`)

3. **Initialize database:**
   Run the SQL schema against your Neon database:
   ```bash
   # Connect to Neon via psql or their web console and run:
   cat scripts/init-db.sql | psql $DATABASE_URL
   ```

4. **Seed flag days:**
   ```bash
   export NVM_DIR="$HOME/.nvm"
   [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
   nvm use 20
   npx tsx scripts/seed-flag-days.ts
   ```

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Build

```bash
npm run build
npm start
```

## Deploy

Deploy to Vercel:

1. Connect GitHub repo to Vercel
2. Add environment variables in Vercel dashboard
3. Set up Vercel Cron (add `vercel.json` with cron config)
4. Deploy

## Testing

```bash
npm test          # Unit tests
npm run test:e2e  # E2E tests
```

## Architecture

- **Frontend:** Next.js 14 (App Router), React, Tailwind CSS
- **Backend:** Next.js API routes, Vercel Cron
- **Database:** Neon Postgres (serverless)
- **Notifications:** Web Push API (PWA) + Resend (email)
- **PWA:** Service Worker for push notifications

## Project Structure

```
app/
  ├── page.tsx              # Main screen (flag day list)
  ├── notifications/        # Notifications settings screen
  ├── verify/               # Email verification pages
  ├── api/
      ├── flag-days/        # GET flag days
      ├── subscriptions/    # POST/GET/PATCH subscriptions
      ├── verify/           # GET email verification
      ├── unsubscribe/      # POST unsubscribe
      └── cron/
          └── send-notifications/  # Vercel Cron job
lib/
  ├── db.ts                 # Database connection + types
  └── notifications.ts      # sendNotification() helper
public/
  ├── manifest.json         # PWA manifest
  ├── sw.js                 # Service worker
  └── icon-*.png            # PWA icons
scripts/
  ├── init-db.sql           # Database schema
  └── seed-flag-days.ts     # Seed 2026 flag days
```

## License

ISC
# fanadagar
