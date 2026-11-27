// GET /api/metrics  (Authorization: Bearer <FF_METRICS_PIN>) — checked on the server.
const crypto = require('crypto');
const { query } = require('./_db');
const TZ = 'America/Sao_Paulo';
const DAY = `date_trunc('day', now() at time zone '${TZ}')`;
const RANGES = {
  today: [`${DAY} at time zone '${TZ}'`, 'now()'],
  yesterday: [`(${DAY} - interval '1 day') at time zone '${TZ}'`, `${DAY} at time zone '${TZ}'`],
  '7d': [`(${DAY} - interval '6 day') at time zone '${TZ}'`, 'now()'],
  all: [`timestamptz '2000-01-01'`, 'now()']
};
const SCREENS = ['hero', 'decade-welcome', 'stage', 'post-meal', 'food-noise', 'false-villain', 'absolution', 'sleep-cortisol', 'kitchen', 'exclusions', 'height-weight', 'goal-weight', 'spin-impact', 'spin-future', 'spin-hope', 'projection', 'building', 'email', 'paywall'];
const same = (a, b) => { const x = crypto.createHash('sha256').update(String(a)).digest(), y = crypto.createHash('sha256').update(String(b)).digest(); return crypto.timingSafeEqual(x, y); };

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  if (req.method !== 'GET') return res.status(405).end();
  const pin = (process.env.FF_METRICS_PIN || '').trim();
  const tok = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
  try {
    const ip = crypto.createHash('sha256').update(String(req.headers['x-forwarded-for'] || '').split(',')[0]).digest('hex').slice(0, 32);
    const fails = (await query("select count(*)::int as n from public.ff_auth_fail where ip = $1 and ts > now() - interval '15 minutes'", [ip])).rows[0].n;
    if (fails >= 8) return res.status(429).json({ error: 'locked' });
    if (!pin || !tok || !same(tok, pin)) {
      if (tok) await query('insert into public.ff_auth_fail (ip) values ($1)', [ip]);
      await new Promise((r) => setTimeout(r, 700));
      return res.status(401).json({ error: 'unauthorized' });
    }
    const q = req.query || {};
    const [from, to] = RANGES[q.range] || RANGES.today;
    const clean = (v) => (typeof v === 'string' && v ? v.slice(0, 150) : null);
    const P = [q.includeTest === '1', clean(q.source), clean(q.campaign), clean(q.content)];
    // sessions of the window; UTM = first event of the session
    const CTE = `with ev as (select * from public.ff_events where ts >= ${from} and ts < ${to} and (test = false or $1::boolean)),
      sess as (select sid, (array_agg(vid order by ts))[1] as vid, (array_agg(utm order by ts))[1] as utm, (array_agg(device order by ts))[1] as device from ev group by sid),
      fs as (select * from sess where ($2::text is null or utm->>'utm_source' = $2) and ($3::text is null or utm->>'utm_campaign' = $3) and ($4::text is null or utm->>'utm_content' = $4)),
      fe as (select ev.* from ev join fs on fs.sid = ev.sid),
      f as (select sid, bool_or(type='view' and step='hero') as hero, bool_or(type='view' and step='decade-welcome') as s2, bool_or(type='view' and step='paywall') as paywall,
              bool_or(type='checkout_click') as checkout, bool_or(type='email_captured') as email from fe group by sid)`;
    const kpi = (await query(`${CTE} select count(distinct fs.vid)::int as visitors, count(*)::int as sessions,
      count(*) filter (where hero)::int as hero, count(*) filter (where hero and s2)::int as passed1,
      count(*) filter (where paywall)::int as paywall, count(*) filter (where checkout)::int as checkout, count(*) filter (where email)::int as emails
      from fs join f using (sid)`, P)).rows[0];
    const steps = (await query(`${CTE} select step, count(distinct sid)::int as n from fe where type='view' group by step`, P)).rows;
    const answers = (await query(`${CTE} select step, answer, count(*)::int as n from (select distinct on (sid, step) sid, step, answer from fe where type='answer' order by sid, step, ts desc) a group by step, answer order by step, n desc`, P)).rows;
    const body = (await query(`${CTE} select round(avg((meta->>'weight_lbs')::numeric),1) as weight, round(avg((meta->>'goal_lbs')::numeric),1) as goal, round(avg((meta->>'bmi')::numeric),1) as bmi, count(*)::int as n
      from (select distinct on (sid) sid, meta from fe where type='answer' and step in ('height-weight','goal-weight') and meta ? 'bmi' order by sid, ts desc) m`, P)).rows[0];
    const device = (await query(`${CTE} select device, count(*)::int as n from fs group by device`, P)).rows;
    const creatives = (await query(`${CTE} select coalesce(nullif(utm->>'utm_source',''),'(direct)') as source, coalesce(utm->>'utm_medium','') as medium, coalesce(utm->>'utm_campaign','') as campaign, coalesce(utm->>'utm_content','') as content,
      count(*)::int as sessions, count(*) filter (where s2)::int as passed1, count(*) filter (where paywall)::int as paywall, count(*) filter (where email)::int as emails, count(*) filter (where checkout)::int as checkout
      from fs join f using (sid) group by 1,2,3,4 order by sessions desc limit 60`, P)).rows;
    const opts = (await query(`select array_remove(array_agg(distinct utm->>'utm_source'),null) as source, array_remove(array_agg(distinct utm->>'utm_campaign'),null) as campaign, array_remove(array_agg(distinct utm->>'utm_content'),null) as content
      from public.ff_events where ts >= ${from} and ts < ${to} and (test = false or $1::boolean)`, [P[0]])).rows[0];
    const m = Object.fromEntries(steps.map((s) => [s.step, s.n]));
    res.status(200).json({ kpi, funnel: SCREENS.map((id) => ({ id, n: m[id] || 0 })), answers, body, device, creatives, options: opts, generatedAt: new Date().toISOString() });
  } catch (e) {
    console.error('ff metrics failed', e.message);
    res.status(502).json({ error: 'db' });
  }
};
