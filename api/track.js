// POST /api/track — one funnel event. No names or e-mail addresses are ever stored.
const { query } = require('./_db');
const TYPES = new Set(['view', 'answer', 'email_captured', 'checkout_click']);
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'src', 'sck'];
const ID = /^[a-z0-9]{8,40}$/i;
const cut = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  let b = req.body;
  try { if (typeof b === 'string') b = JSON.parse(b); } catch (e) { return res.status(400).end(); }
  if (!b || !TYPES.has(b.type) || !ID.test(b.sid || '') || !ID.test(b.vid || '')) return res.status(400).end();
  if (b.step && !/^[a-z0-9-]{1,24}$/.test(b.step)) return res.status(400).end();
  const utm = {};
  if (b.utm && typeof b.utm === 'object') UTM.forEach((k) => { if (b.utm[k]) utm[k] = cut(String(b.utm[k]), 150).replace(/[^\s@]+@[^\s@]+/g, '[removed]'); });
  const meta = {};
  if (b.meta && typeof b.meta === 'object') {
    const n = (k, lo, hi) => { const v = Number(b.meta[k]); if (Number.isFinite(v) && v >= lo && v <= hi) meta[k] = v; };
    n('bmi', 10, 90); n('weight_lbs', 60, 700); n('goal_lbs', 60, 700);
    if (['main', 'bottom', 'sticky'].includes(b.meta.button)) meta.button = b.meta.button;
  }
  const host = cut(String(req.headers.host || ''), 100);
  try {
    await query('insert into public.ff_events (sid, vid, type, step, answer, utm, meta, device, ref, host, test) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)',
      [b.sid, b.vid, b.type, cut(b.step, 24) || null, b.type === 'answer' ? cut(b.answer, 200) : null, utm, meta,
        b.device === 'mobile' ? 'mobile' : 'desktop', cut(b.ref, 120) || null, host, b.test === true || utm.utm_source === 'teste']);
  } catch (e) {
    console.error('ff track failed', e.message);
    return res.status(502).json({ error: 'db' });
  }
  res.status(204).end();
};
