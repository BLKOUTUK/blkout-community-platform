-- Newsletter opt-in on the drop form (standing rule: unticked, separate, synced to SendFox list 631882).
-- Applied to the live project 2 Dec 2026. Table-level INSERT grant to anon already covers new columns.
ALTER TABLE public.drop_interest ADD COLUMN IF NOT EXISTS newsletter_opt_in boolean NOT NULL DEFAULT false;
ALTER TABLE public.drop_interest ADD COLUMN IF NOT EXISTS newsletter_synced_at timestamptz;
ALTER TABLE public.drop_interest ADD COLUMN IF NOT EXISTS newsletter_sync_note text;   -- written by events-calendar api/newsletter-sync.ts
