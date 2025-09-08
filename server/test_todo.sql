BEGIN;

TRUNCATE TABLE public.tasks RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.account RESTART IDENTITY CASCADE;
-- varmista että käytetään public-skeemaa
SET search_path TO public;

-- Taulut (luodaan vain jos puuttuvat)
CREATE TABLE IF NOT EXISTS tasks (
  id SERIAL PRIMARY KEY,
  description VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS account (
  id SERIAL PRIMARY KEY,
  email VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL
);

-- Poista mahdolliset duplikaatit (pidä uudemmista vain yksi)
DELETE FROM tasks t
USING tasks d
WHERE t.ctid > d.ctid
  AND t.description = d.description;

-- Uniikki-rajoite estämään tulevat duplikaatit
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'tasks_description_uniq'
      AND conrelid = 'public.tasks'::regclass
  ) THEN
    ALTER TABLE public.tasks
      ADD CONSTRAINT tasks_description_uniq UNIQUE (description);
  END IF;
END$$;

-- Siemendata (turvallinen: ei tee duplikaatteja vaikka ajat skriptin monta kertaa)
INSERT INTO tasks (description) VALUES
  ('Complete the project documentation'),
  ('Review the code changes'),
  ('Prepare for the team meeting'),
  ('Update the project timeline'),
  ('Test the new features'),
  ('Fix the reported bugs'),
  ('Deploy the application to production'),
  ('Conduct a code review with peers')
ON CONFLICT (description) DO NOTHING;

COMMIT;
