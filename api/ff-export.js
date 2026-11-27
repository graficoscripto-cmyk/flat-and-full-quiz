// TEMPORARY (one-time migration to the OPS app): GET /api/ff-export?after=<id>&limit=<n>
// Authorization: Bearer <token>. Only the SHA-256 of the token is in this public repo. Rows hold no names or e-mails.
const crypto = require('crypto');
const { query } = require('./_db');
const TOKEN_SHA256 = '497d8b1ed1efeaebf7c7a2ee5d395a005ade23ae8adf9f0c485f1cddeab5c7bb';

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  if (req.method !== 'GET') return res.status(405).end();
  const tok = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
  const got = crypto.createHash('sha256').update(tok).digest();
  if (!tok || !crypto.timingSafeEqual(got, Buffer.from(TOKEN_SHA256, 'hex'))) {
    await new Promise((r) => setTimeout(r, 700));
    return res.status(401).json({ error: 'unauthorized' });
  }
  const after = Math.max(0, parseInt(req.query.after, 10) || 0);
  const limit = Math.min(2000, Math.max(1, parseInt(req.query.limit, 10) || 1000));
  try {
    const total = (await query('select count(*)::int as n, coalesce(max(id),0)::bigint as max_id from public.ff_events')).rows[0];
    const rows = (await query('select id, sid, vid, type, step, answer, utm, meta, device, ref, host, test, ts from public.ff_events where id > $1 order by id limit $2', [after, limit])).rows;
    res.status(200).json({ total: total.n, max_id: Number(total.max_id), rows });
  } catch (e) {
    console.error('ff export failed', e.message);
    res.status(502).json({ error: 'db' });
  }
};
