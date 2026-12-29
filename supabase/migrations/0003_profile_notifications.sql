-- PARKY · profile notification preference
-- The Profile screen exposes a Notifications switch, so the preference lives on
-- the profile row instead of only in the browser.

alter table public.profiles
  add column if not exists notifications_enabled boolean not null default true;
