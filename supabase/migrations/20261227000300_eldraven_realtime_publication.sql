do $$
declare
  t regclass;
begin
  foreach t in array array[
    'public.entities'::regclass,
    'public.edges'::regclass,
    'public.memories'::regclass,
    'public.rovers'::regclass,
    'public.events'::regclass,
    'public.profiles'::regclass
  ] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = split_part(t::text, '.', 1)
        and tablename = split_part(t::text, '.', 2)
    ) then
      execute format('alter publication supabase_realtime add table %s', t);
    end if;
  end loop;
end $$;
