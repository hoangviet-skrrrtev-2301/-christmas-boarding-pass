// Vercel Serverless Function: /api/rsvp
// Persists shared group check-ins using Upstash Redis / Vercel KV REST API.
// Automatically reads KV_REST_API_URL + KV_REST_API_TOKEN or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN.

const REDIS_KEY = 'xmas-express-keke-2026:v2:checkins';

function getRedisConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ''), token };
}

async function redisCommand(config, commandParts) {
  const res = await fetch(config.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commandParts),
  });
  if (!res.ok) {
    throw new Error(`Redis REST error: ${res.status}`);
  }
  return res.json();
}

function normalizeNameKey(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-');
}

async function parseJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) return JSON.parse(req.body);
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const config = getRedisConfig();

  if (!config) {
    return res.status(200).json({
      storage: 'none',
      entries: [],
    });
  }

  try {
    if (req.method === 'GET') {
      const data = await redisCommand(config, ['HVALS', REDIS_KEY]);
      const rawList = Array.isArray(data?.result) ? data.result : [];
      const entries = rawList
        .map((item) => {
          try {
            return typeof item === 'string' ? JSON.parse(item) : item;
          } catch {
            return null;
          }
        })
        .filter(Boolean)
        .sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime());

      return res.status(200).json({
        storage: 'cloud',
        entries,
      });
    }

    if (req.method === 'POST') {
      const body = await parseJsonBody(req);
      const name = String(body.name || '').trim().slice(0, 60);
      if (!name) {
        return res.status(400).json({ error: 'Thiếu tên thành viên' });
      }

      const fieldKey = normalizeNameKey(name) || `guest-${Date.now()}`;
      const record = {
        id: fieldKey,
        name,
        status: ['going', 'online', 'maybe', 'declined'].includes(body.status)
          ? body.status
          : 'going',
        timeId: String(body.timeId || 'dec-24').slice(0, 30),
        customTime: String(body.customTime || '19:00').trim().slice(0, 16),
        locationIds: Array.isArray(body.locationIds)
          ? body.locationIds.map((x) => String(x).slice(0, 30)).slice(0, 8)
          : [],
        activityIds: Array.isArray(body.activityIds)
          ? body.activityIds.map((x) => String(x).slice(0, 30)).slice(0, 15)
          : [],
        note: String(body.note || '').trim().slice(0, 120),
        wishlist: String(body.wishlist || '').trim().slice(0, 160),
        mission: String(body.mission || '').trim().slice(0, 420),
        secretMission: String(body.secretMission || '').trim().slice(0, 260),
        groupMission: String(body.groupMission || '').trim().slice(0, 240),
        vipPerk: String(body.vipPerk || '').trim().slice(0, 180),
        updatedAt: new Date().toISOString(),
      };

      await redisCommand(config, ['HSET', REDIS_KEY, fieldKey, JSON.stringify(record)]);

      const data = await redisCommand(config, ['HVALS', REDIS_KEY]);
      const rawList = Array.isArray(data?.result) ? data.result : [];
      const entries = rawList
        .map((item) => {
          try {
            return typeof item === 'string' ? JSON.parse(item) : item;
          } catch {
            return null;
          }
        })
        .filter(Boolean)
        .sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime());

      return res.status(200).json({
        storage: 'cloud',
        saved: record,
        entries,
      });
    }

    if (req.method === 'DELETE') {
      const urlObj = new URL(req.url || '/api/rsvp', 'http://localhost');
      const idToDelete = urlObj.searchParams.get('id');
      const deleteAll = urlObj.searchParams.get('all') === '1';

      if (deleteAll || !idToDelete) {
        await redisCommand(config, ['DEL', REDIS_KEY]);
        return res.status(200).json({
          storage: 'cloud',
          entries: [],
        });
      }

      const fieldKey = normalizeNameKey(idToDelete);
      await redisCommand(config, ['HDEL', REDIS_KEY, fieldKey]);

      const data = await redisCommand(config, ['HVALS', REDIS_KEY]);
      const rawList = Array.isArray(data?.result) ? data.result : [];
      const entries = rawList
        .map((item) => {
          try {
            return typeof item === 'string' ? JSON.parse(item) : item;
          } catch {
            return null;
          }
        })
        .filter(Boolean)
        .sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime());

      return res.status(200).json({
        storage: 'cloud',
        entries,
      });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({
      storage: 'error',
      error: err instanceof Error ? err.message : 'Unexpected server error',
    });
  }
}
