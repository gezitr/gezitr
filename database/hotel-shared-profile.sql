alter table public.hotel_content add column if not exists nearby jsonb check (nearby is null or (jsonb_typeof(nearby)='array' and jsonb_array_length(nearby)<=20)), add column if not exists feature_groups jsonb not null default '{}'::jsonb check (jsonb_typeof(feature_groups)='object');
grant update (nearby, feature_groups) on public.hotel_content to authenticated;
