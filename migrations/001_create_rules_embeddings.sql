-- Enable pgvector extension
create extension if not exists vector;

-- Create rules_embeddings table
create table if not exists public.rules_embeddings (
  id bigserial primary key,
  rule_id text unique not null,
  rule_text text not null,
  embedding vector(384),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create index for fast vector similarity search
create index if not exists rules_embedding_idx on public.rules_embeddings
  using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- Create RPC function for semantic search
create or replace function match_rules(
  query_embedding vector(384),
  match_threshold float8 default 0.3,
  match_count int default 5
)
returns table (
  rule_id text,
  rule_text text,
  similarity float8
) language sql stable as $$
  select
    rule_id,
    rule_text,
    1 - (embedding <=> query_embedding) as similarity
  from public.rules_embeddings
  where 1 - (embedding <=> query_embedding) > match_threshold
  order by embedding <=> query_embedding
  limit match_count;
$$;

-- Enable RLS if needed
alter table public.rules_embeddings enable row level security;

-- Allow public read access
create policy "Allow public read" on public.rules_embeddings
  for select using (true);

-- Allow authenticated users to manage
create policy "Allow authenticated insert" on public.rules_embeddings
  for insert with check (auth.role() = 'authenticated');

create policy "Allow authenticated update" on public.rules_embeddings
  for update with check (auth.role() = 'authenticated');
