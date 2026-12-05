-- Optional header/menu visibility for Live trips (independent of published)
ALTER TABLE "Trip" ADD COLUMN IF NOT EXISTS "showInMenu" BOOLEAN NOT NULL DEFAULT true;
