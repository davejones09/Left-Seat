-- Left Seat – hochgeladene Logos in eigene Spalte, damit die Airline-Liste schlank bleibt
alter table public.directory add column logo_img text check (logo_img is null or length(logo_img) <= 90000);
update public.directory set logo_img = logo, logo = 'C' where logo like 'data:%';
alter table public.directory drop constraint if exists directory_logo_check;
alter table public.directory add constraint directory_logo_short check (logo is null or length(logo) <= 8);
