-- Server-side plan limits for brand kits and tracking pages.
--
-- Saved presets and saved images already check the plan on the server
-- (see 20261118123000_spark_forge_plans_presets_and_history.sql). Brand kits
-- and tracking pages only checked the plan on the screen, so a determined
-- Free or Spark account could create them directly.
--
-- brand_kits:  Free 0, Spark 1, Forge 5. Admins are treated as Forge, the
--              same way the preset and image limits treat them.
-- track_pages: only Forge (and admins). Free and Spark cannot create one.
--
-- Only new rows are checked. Existing kits and pages stay as they are, and
-- reading, editing and deleting your own rows still works on every plan.
-- The app saves a brand kit with an upsert, which runs this insert check
-- even when the kit already exists, so a kit that already exists is let
-- through and the save becomes the normal update.
-- This file does not change profiles, plans, or admin flags.

create or replace function private.brand_kit_cap(plan text)
returns integer
language sql
immutable
security invoker
set search_path = ''
as $$
  select case plan
    when 'forge' then 5
    when 'spark' then 1
    else 0
  end;
$$;

revoke all on function private.brand_kit_cap(text) from public, anon;
grant execute on function private.brand_kit_cap(text) to authenticated, service_role, postgres;

create or replace function private.protect_brand_kit_row()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  trusted boolean := current_user in ('service_role', 'postgres', 'supabase_admin');
  plan text;
  owner_tier text;
  owner_admin boolean;
  cap integer;
  existing_count integer;
begin
  if trusted then
    return new;
  end if;

  if tg_op = 'UPDATE' then
    -- A kit cannot be handed to another account or re-dated.
    new.id := old.id;
    new.user_id := old.user_id;
    new.created_at := old.created_at;
    return new;
  end if;

  new.user_id := (select auth.uid());
  if new.user_id is null then
    raise exception 'Sign in to save a brand kit.'
      using errcode = '42501';
  end if;

  -- An upsert of a kit that already exists turns into an update.
  if exists (
    select 1 from public.brand_kits as kit
    where kit.id = new.id and kit.user_id = new.user_id
  ) then
    return new;
  end if;

  select p.tier, p.is_admin
  into owner_tier, owner_admin
  from public.profiles as p
  where p.id = new.user_id;

  plan := private.effective_plan(owner_tier, owner_admin);
  cap := private.brand_kit_cap(plan);

  if cap = 0 then
    raise exception 'Brand kits are included with Spark (1 kit) and Forge (up to 5 kits).';
  end if;

  perform pg_advisory_xact_lock(hashtext('forgestamp-brand-kits:' || new.user_id::text)::bigint);
  select count(*)
  into existing_count
  from public.brand_kits
  where user_id = new.user_id;

  if existing_count >= cap then
    if plan = 'spark' then
      raise exception 'Spark keeps 1 brand kit.';
    else
      raise exception 'Forge keeps up to 5 brand kits.';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function private.protect_brand_kit_row() from public, anon, authenticated, service_role;
grant execute on function private.protect_brand_kit_row() to authenticated, service_role, postgres;

drop trigger if exists protect_brand_kit_row on public.brand_kits;
create trigger protect_brand_kit_row
  before insert or update on public.brand_kits
  for each row
  execute function private.protect_brand_kit_row();

create or replace function private.protect_track_page_row()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  trusted boolean := current_user in ('service_role', 'postgres', 'supabase_admin');
  plan text;
  owner_tier text;
  owner_admin boolean;
begin
  if trusted then
    return new;
  end if;

  if tg_op = 'UPDATE' then
    new.id := old.id;
    new.user_id := old.user_id;
    new.created_at := old.created_at;
    return new;
  end if;

  new.user_id := (select auth.uid());
  if new.user_id is null then
    raise exception 'Sign in to create a tracking page.'
      using errcode = '42501';
  end if;

  select p.tier, p.is_admin
  into owner_tier, owner_admin
  from public.profiles as p
  where p.id = new.user_id;

  plan := private.effective_plan(owner_tier, owner_admin);
  if plan <> 'forge' then
    raise exception 'Tracking pages are included with Forge.';
  end if;

  return new;
end;
$$;

revoke all on function private.protect_track_page_row() from public, anon, authenticated, service_role;
grant execute on function private.protect_track_page_row() to authenticated, service_role, postgres;

drop trigger if exists protect_track_page_row on public.track_pages;
create trigger protect_track_page_row
  before insert or update on public.track_pages
  for each row
  execute function private.protect_track_page_row();

do $$
begin
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'supabase_admin') then
    grant execute on function private.protect_brand_kit_row() to supabase_admin;
    grant execute on function private.protect_track_page_row() to supabase_admin;
  end if;
end $$;

notify pgrst, 'reload schema';
