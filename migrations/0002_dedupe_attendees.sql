-- 1. Remove older duplicate attendee rows, keeping each person's latest submission
DELETE FROM attendees
WHERE id NOT IN (
  SELECT id FROM (
    SELECT
      id,
      ROW_NUMBER() OVER (
        PARTITION BY LOWER(TRIM(name))
        ORDER BY created_at DESC, id DESC
      ) AS rn
    FROM attendees
  )
  WHERE rn = 1
);

-- 2. Enforce unique attendee names (case-insensitive, trimmed)
CREATE UNIQUE INDEX IF NOT EXISTS idx_attendees_unique_name
ON attendees(LOWER(TRIM(name)));

-- 3. Track whether each attendee wants to appear publicly on the Who's Coming list (1 = visible, 0 = counted only)
ALTER TABLE attendees ADD COLUMN show_on_wall INTEGER NOT NULL DEFAULT 1;
