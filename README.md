# Immersive Subs Lite

Creator-published interactive subtitle learning pages where learners can watch a short clip, save phrases, and review them with a lightweight spaced-repetition loop—no signup required to try.

## Setup

### Prerequisites

- Node.js 18+
- npm
- Supabase project (for auth, database, storage)
- Stripe account (optional, for payments)

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env.local` file with the following variables:

```bash
# Supabase (required for full functionality)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Stripe (optional - hide upgrade UI if not set)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_webhook_secret
NEXT_PUBLIC_STRIPE_PRO_PRICE_ID=your_pro_price_id

# App URL
NEXT_PUBLIC_APP_URL=https://immersive-subs-lite.vercel.app

# Optional: ASR transcription
OPENAI_API_KEY=your_openai_key
```

### Supabase Migration

1. Create a new Supabase project
2. Run the SQL migrations in order:
   ```bash
   # In Supabase SQL Editor, run:
   # 1. supabase/schema.sql
   # 2. supabase/rls.sql
   ```
3. Create a storage bucket named `clips` for video uploads (optional)

### Stripe Setup

1. Create a Stripe product and price for Pro subscription
2. Set up webhook endpoint: `https://your-domain/api/stripe/webhook`
3. Listen for events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`

### Development

```bash
npm run dev
```

### Production Build

```bash
npm run build
npm start
```

## How Anonymous Mode Works

The app uses localStorage to store user data when not signed in:

1. **Phrase Saves**: Saved to `immersive-subs-lite-data` in localStorage
2. **Review Items**: SRS data stored locally with due dates and intervals
3. **Engagement Tracking**: Tracks saves, reviews, and time spent
4. **Migration**: On signup, local data can be migrated to Supabase via `/api/supabase/migrate-anon`

Limits for anonymous users:
- Max 10 phrase saves
- Max 20 daily reviews

## File Structure

```
src/
├── app/
│   ├── page.tsx              # Landing page with "Try it now"
│   ├── try/page.tsx          # Demo learning page (works without auth)
│   ├── review/page.tsx       # Review session for saved phrases
│   ├── library/page.tsx      # Saved phrases list
│   ├── auth/page.tsx         # Email/password auth
│   ├── account/page.tsx      # Account management, subscription
│   ├── creator/
│   │   ├── page.tsx          # Creator dashboard
│   │   ├── new/page.tsx      # Create new clip
│   │   └── [clipId]/edit/page.tsx  # Subtitle editor
│   ├── c/[creatorSlug]/[clipSlug]/page.tsx  # Public learning page
│   └── api/
│       ├── health/route.ts
│       ├── supabase/
│       │   ├── migrate-anon/route.ts
│       │   └── subscription/route.ts
│       ├── stripe/
│       │   ├── create-checkout-session/route.ts
│       │   ├── create-portal-session/route.ts
│       │   └── webhook/route.ts
│       └── asr/transcribe/route.ts
├── components/
│   ├── Header.tsx
│   ├── VideoPlayer.tsx
│   ├── SubtitleModeSelector.tsx
│   ├── ReviewCard.tsx
│   └── SignupPrompt.tsx
├── lib/
│   ├── supabase-client.ts
│   ├── supabase-server.ts
│   ├── local-storage.ts
│   ├── entitlements.ts
│   ├── stripe.ts
│   └── demo-data.ts
└── types/index.ts

supabase/
├── schema.sql
└── rls.sql
```

## Database Schema

### Tables

| Table | Description |
|-------|-------------|
| `profiles` | User metadata (role: learner/creator) |
| `creators` | Creator profiles with slugs |
| `clips` | Video clips with metadata |
| `caption_segments` | Timed subtitle segments |
| `phrase_saves` | Saved phrases (authenticated users) |
| `review_items` | SRS review data |
| `subscriptions` | Stripe subscription data |
| `events` | Lightweight analytics |

### Key Relationships

- `clips` → `auth.users` (creator_id)
- `caption_segments` → `clips` (clip_id)
- `phrase_saves` → `auth.users` (user_id)
- `review_items` → `auth.users` (user_id)
- `subscriptions` → `auth.users` (user_id)

### RLS Policies

- Public can read published clips and their segments
- Only clip creator can write/edit their clips
- Users can only access their own saves, reviews, subscription

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/health` | GET | Health check with env status |
| `/api/supabase/migrate-anon` | POST | Migrate localStorage to Supabase |
| `/api/supabase/subscription` | GET | Get user subscription status |
| `/api/stripe/create-checkout-session` | POST | Create Stripe checkout |
| `/api/stripe/create-portal-session` | POST | Create Stripe customer portal |
| `/api/stripe/webhook` | POST | Handle Stripe webhooks |
| `/api/asr/transcribe` | POST | Transcribe audio (requires OPENAI_API_KEY) |

## UI Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page with "Try it now" CTA |
| `/try` | Demo learning page (works without auth) |
| `/c/[creator]/[clip]` | Public learning page for published clips |
| `/review` | Review session for due cards |
| `/library` | View all saved phrases |
| `/auth` | Sign in / Sign up |
| `/account` | Account settings, subscription management |
| `/creator` | Creator dashboard |
| `/creator/new` | Create new clip |
| `/creator/[clipId]/edit` | Edit clip and subtitles |

## Environment Variables Used

### From Available List

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role (server-only) |
| `STRIPE_SECRET_KEY` | Stripe API key (server-only) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe public key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook verification |

### Project-Specific (New)

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_APP_URL` | App base URL for redirects |
| `NEXT_PUBLIC_STRIPE_PRO_PRICE_ID` | Stripe price ID for Pro tier |
| `OPENAI_API_KEY` | Optional: ASR transcription |

## Services

### ACTIVE
- Supabase (Auth, Database, Storage)
- Stripe (Payments)

### INACTIVE (needs setup)
| Service | Feature Dependency |
|---------|-------------------|
| OpenAI | ASR transcription (`/api/asr/transcribe`) |

## License

MIT
