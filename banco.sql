-- Rode no SQL Editor do Supabase. Funciona com a tabela nova ou já criada.
create table if not exists public.confirmacoes (
    id uuid primary key default gen_random_uuid(),
    nome text not null check (char_length(btrim(nome)) > 0),
    created_at timestamptz not null default now()
);

alter table public.confirmacoes
    add column if not exists comparece boolean not null default true,
    add column if not exists acompanhantes smallint not null default 0,
    add column if not exists mensagem text;

alter table public.confirmacoes drop constraint if exists confirmacoes_regras;
alter table public.confirmacoes add constraint confirmacoes_regras check (
    char_length(nome) <= 120
    and acompanhantes between 0 and 3
    and (comparece or acompanhantes = 0)
    and (mensagem is null or char_length(mensagem) <= 500)
);

create unique index if not exists confirmacoes_nome_sem_duplicata
    on public.confirmacoes (lower(btrim(nome)));

alter table public.confirmacoes enable row level security;

grant usage on schema public to anon;
revoke all on table public.confirmacoes from anon, authenticated;
grant insert (nome, comparece, acompanhantes, mensagem)
    on public.confirmacoes to anon;

drop policy if exists "Permitir confirmacoes" on public.confirmacoes;
create policy "Permitir confirmacoes"
    on public.confirmacoes
    for insert to anon
    with check (true);
