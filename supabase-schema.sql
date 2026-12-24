create table if not exists public.bike_installments (
  id integer primary key check (id between 1 and 27),
  due_date date not null,
  paid boolean not null default false,
  paid_at timestamptz,
  receipt_path text,
  receipt_type text,
  receipt_name text
);

alter table public.bike_installments add column if not exists receipt_path text;
alter table public.bike_installments add column if not exists receipt_type text;
alter table public.bike_installments add column if not exists receipt_name text;
alter table public.bike_installments enable row level security;

drop policy if exists "Public can read bike installments" on public.bike_installments;
drop policy if exists "Public can update bike installments" on public.bike_installments;
create policy "Public can read bike installments" on public.bike_installments for select to anon using (true);
create policy "Public can update bike installments" on public.bike_installments for update to anon using (true) with check (true);

insert into public.bike_installments (id, due_date) values
  (1, '2026-11-30'), (2, '2026-12-30'), (3, '2027-01-30'), (4, '2027-02-28'),
  (5, '2027-03-30'), (6, '2027-04-30'), (7, '2027-05-30'), (8, '2027-06-30'),
  (9, '2027-07-30'), (10, '2027-08-30'), (11, '2027-09-30'), (12, '2027-10-30'),
  (13, '2027-11-30'), (14, '2027-12-30'), (15, '2028-01-30'), (16, '2028-02-29'),
  (17, '2028-03-30'), (18, '2028-04-30'), (19, '2028-05-30'), (20, '2028-06-30'),
  (21, '2028-07-30'), (22, '2028-08-30'), (23, '2028-09-30'), (24, '2028-10-30'),
  (25, '2028-11-30'), (26, '2028-12-30'), (27, '2029-01-30')
on conflict (id) do nothing;

grant select on public.bike_installments to anon;
revoke update on public.bike_installments from anon;
grant update (paid, paid_at, receipt_path, receipt_type, receipt_name) on public.bike_installments to anon;
grant select, insert on storage.objects to anon;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pix-receipts', 'pix-receipts', false, 5242880, array['application/octet-stream'])
on conflict (id) do update set public = false, file_size_limit = 5242880, allowed_mime_types = array['application/octet-stream'];

drop policy if exists "Public can upload encrypted Pix receipts" on storage.objects;
drop policy if exists "Public can read encrypted Pix receipts" on storage.objects;
create policy "Public can upload encrypted Pix receipts" on storage.objects for insert to anon with check (bucket_id = 'pix-receipts');
create policy "Public can read encrypted Pix receipts" on storage.objects for select to anon using (bucket_id = 'pix-receipts');

