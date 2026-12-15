ALTER TABLE public.companies
  ADD COLUMN IF NOT EXISTS profile_settings jsonb NOT NULL DEFAULT
    '{"theme":"site","primaryColor":null,"accentColor":null,"sectionOrder":["social","businessHours","description","products","location","contact"],"hiddenSections":[]}'::jsonb;
