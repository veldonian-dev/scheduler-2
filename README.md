# Scheduler

## Setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
3. Run the SQL migration in `supabase/migrations/001_initial.sql` in a Supabase project.
4. Start the app: `npm start`

The public Supabase anon key is safe for client use; never commit service-role keys.
