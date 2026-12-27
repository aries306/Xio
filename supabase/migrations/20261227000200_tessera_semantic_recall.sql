-- TESSERA semantic recall. RLS remains the final ownership boundary.
create or replace function public.match_eldraven_memories(
  query_embedding extensions.vector(768),
  match_count integer default 8,
  filter_user_id uuid default auth.uid()
)
returns table (
  id uuid,
  content text,
  kind text,
  source text,
  occurred_at timestamptz,
  similarity real
)
language sql
stable
security invoker
set search_path = public, extensions
as $$
  select
    m.id,
    m.content,
    m.kind,
    m.source,
    m.occurred_at,
    (1 - (m.embedding <=> query_embedding))::real as similarity
  from public.memories m
  where m.user_id = coalesce(filter_user_id, auth.uid())
    and m.embedding is not null
  order by m.embedding <=> query_embedding
  limit greatest(1, least(coalesce(match_count, 8), 20));
$$;

revoke all on function public.match_eldraven_memories(extensions.vector, integer, uuid) from public;
grant execute on function public.match_eldraven_memories(extensions.vector, integer, uuid) to authenticated;
