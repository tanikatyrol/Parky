-- Remembers the driver's language on the account, so the choice follows them
-- to a new phone or browser instead of living only in that device's cookie.
alter table public.profiles
  add column if not exists language text not null default 'en';

alter table public.profiles
  drop constraint if exists profiles_language_check;

alter table public.profiles
  add constraint profiles_language_check check (language in ('en', 'ms', 'zh'));
