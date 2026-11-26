// Shared Supabase Postgres connection (server side only). Table is exclusive to Flat & Full.
const { Pool } = require('pg');
let pool, ready = false;
function getPool() {
  if (!pool) {
    const cs = (process.env.POSTGRES_URL || '').replace(/([?&])sslmode=[^&]*&?/, '$1').replace(/[?&]$/, '');
    pool = new Pool({ connectionString: cs, ssl: { rejectUnauthorized: false }, max: 1, idleTimeoutMillis: 10000, connectionTimeoutMillis: 8000 });
  }
  return pool;
}
const DDL = `
create table if not exists public.ff_events (
  id bigserial primary key,
  sid text not null,
  vid text not null,
  type text not null,
  step text,
  answer text,
  utm jsonb not null default '{}'::jsonb,
  meta jsonb not null default '{}'::jsonb,
  device text,
  ref text,
  host text,
  test boolean not null default false,
  ts timestamptz not null default now()
);
create index if not exists ff_events_ts_idx on public.ff_events (ts desc);
create index if not exists ff_events_sid_idx on public.ff_events (sid);
alter table public.ff_events enable row level security;
create table if not exists public.ff_auth_fail (ip text not null, ts timestamptz not null default now());
alter table public.ff_auth_fail enable row level security;
`;
async function query(text, params) {
  if (!ready) { await getPool().query(DDL); ready = true; }
  return getPool().query(text, params);
}
module.exports = { query };
