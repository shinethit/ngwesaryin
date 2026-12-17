-- 006: shop_name + source on journal_entries.
-- shop_name is plain TEXT: shop names already live unencrypted in
-- public.shops.name / public.public_shops.name (public directory),
-- so encrypting the copy on the entry adds no protection.
-- source ("received from", who/where income came from) is personal
-- free text like note, so it is envelope-encrypted like note_enc.
ALTER TABLE public.journal_entries ADD COLUMN IF NOT EXISTS shop_name TEXT;
ALTER TABLE public.journal_entries ADD COLUMN IF NOT EXISTS source_enc BYTEA;
ALTER TABLE public.journal_entries ADD COLUMN IF NOT EXISTS source_iv_tag BYTEA;
