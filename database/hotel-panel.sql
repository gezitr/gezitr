-- GeziTR hotel content: use existing memberships, keep publication in admin control.
alter table public.businesses add column if not exists tourism_certificate text;
alter table public.businesses add constraint hotel_certificate_required
  check (category_id is distinct from 1 or status <> 'published' or nullif(btrim(tourism_certificate),'') is not null);

create table public.hotel_content (
  business_id uuid primary key references public.businesses(id) on delete cascade,
  description text not null default '' check (char_length(description)<=6000),
  phone text not null default '' check (char_length(phone)<=80),
  whatsapp text not null default '' check (char_length(whatsapp)<=80),
  email text not null default '' check (char_length(email)<=200),
  website text not null default '' check (char_length(website)<=400),
  address text not null default '' check (char_length(address)<=600),
  hotel_type text not null default 'Otel' check (hotel_type in ('Otel','Butik otel','Pansiyon','Apart','Bungalov','Kamping','Tatil köyü')),
  features text[] not null default '{}' check (cardinality(features)<=30),
  photos text[] not null default '{}' check (cardinality(photos)<=15),
  rooms jsonb not null default '[]' check (jsonb_typeof(rooms)='array' and jsonb_array_length(rooms)<=20 and octet_length(rooms::text)<=40000),
  campaigns jsonb not null default '[]' check (jsonb_typeof(campaigns)='array' and jsonb_array_length(campaigns)<=15 and octet_length(campaigns::text)<=30000),
  check_in text not null default '14:00' check (char_length(check_in)<=10),
  check_out text not null default '12:00' check (char_length(check_out)<=10),
  rules text not null default '' check (char_length(rules)<=4000),
  updated_at timestamptz not null default now()
);
alter table public.hotel_content enable row level security;
revoke all on public.hotel_content from public, anon, authenticated;
grant select on public.hotel_content to anon, authenticated;
grant insert on public.hotel_content to authenticated;
grant update(description,phone,whatsapp,email,website,address,hotel_type,features,photos,rooms,campaigns,check_in,check_out,rules,updated_at) on public.hotel_content to authenticated;
grant delete on public.hotel_content to authenticated;
create policy hotel_content_read on public.hotel_content for select to anon, authenticated using (
  exists (select 1 from public.businesses b where b.id=business_id and b.category_id=1 and b.status='published' and nullif(btrim(b.tourism_certificate),'') is not null)
  or (select public.is_admin()) or public.is_business_member(business_id)
);
create policy hotel_content_insert on public.hotel_content for insert to authenticated with check (
  exists (select 1 from public.businesses b where b.id=business_id and b.category_id=1)
  and ((select public.is_admin()) or public.is_business_member(business_id))
);
create policy hotel_content_update on public.hotel_content for update to authenticated using (
  (select public.is_admin()) or public.is_business_member(business_id)
) with check (
  exists (select 1 from public.businesses b where b.id=business_id and b.category_id=1)
  and ((select public.is_admin()) or public.is_business_member(business_id))
);
create policy hotel_content_admin_delete on public.hotel_content for delete to authenticated using ((select public.is_admin()));

-- Only intentionally public marketing images; members write only within their own hotel.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('gezitr-hotel-photos','gezitr-hotel-photos',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
create policy hotel_photos_insert on storage.objects for insert to authenticated with check (
  bucket_id='gezitr-hotel-photos' and exists (
  select 1 from public.businesses b where b.id::text=(storage.foldername(name))[1] and b.category_id=1
    and ((select public.is_admin()) or public.is_business_member(b.id)))
);
create policy hotel_photos_delete on storage.objects for delete to authenticated using (
  bucket_id='gezitr-hotel-photos' and exists (
  select 1 from public.businesses b where b.id::text=(storage.foldername(name))[1] and b.category_id=1
    and ((select public.is_admin()) or public.is_business_member(b.id)))
);
