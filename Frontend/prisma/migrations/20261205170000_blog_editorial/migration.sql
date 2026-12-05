-- Optional blog sidebar / editorial JSON (upcoming tour card, engagement toggles)
ALTER TABLE "Blog" ADD COLUMN IF NOT EXISTS "editorial" JSONB;
