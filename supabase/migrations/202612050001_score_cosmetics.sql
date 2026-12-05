alter table public.scores
  add column if not exists cosmetic_title text,
  add column if not exists cosmetic_rank_effect text;

notify pgrst, 'reload schema';
