// Vercel Serverless Function: /api/rsvp
// Universal Redis/KV persistence supporting:
// 1) Upstash Redis / Vercel KV REST API (any prefix: KV_REST_API_URL, UPSTASH_REDIS_REST_URL, *_KV_REST_API_URL, etc.)
// 2) Standard TCP Redis URL (REDIS_URL, KV_URL, *_REDIS_URL, etc. from Vercel Marketplace Redis Labs / Upstash)

import Redis from 'ioredis';

const REDIS_KEY = 'xmas-express-keke-2026:v2:checkins';

function discoverRestConfig() {
  const env = process.env;
  const directPairs = [
    ['KV_REST_API_URL', 'KV_REST_API_TOKEN'],
    ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'],
  ];

  for (const [uKey, tKey] of directPairs) {
    if (env[uKey] && env[tKey]) {
      return { url: env[uKey].replace(/\/$/, ''), token: env[tKey] };
    }
  }

  // Auto-discover custom-prefixed Vercel Storage env vars (e.g. KEKE_KV_REST_API_URL)
  for (const key of Object.keys(env)) {
    if (
      (key.endsWith('_KV_REST_API_URL') ||
        key.endsWith('_UPSTASH_REDIS_REST_URL') ||
        key.endsWith('_REDIS_REST_URL') ||
        key.endsWith('_REST_API_URL')) &&
      env[key]
    ) {
      const tokenKey = key.replace(/_URL$/, '_TOKEN');
      if (env[tokenKey]) {
        return { url: env[key].replace(/\/$/, ''), token: env[tokenKey] };
      }
    }
  }

  return null;
}

function discoverTcpRedisUrl() {
  const env = process.env;
  const directKeys = ['REDIS_URL', 'KV_URL', 'UPSTASH_REDIS_URL', 'STORAGE_REDIS_URL'];
  for (const k of directKeys) {
    if (env[k] && /^rediss?:\/\//i.test(env[k])) {
      return env[k];
    }
  }
  for (const key of Object.keys(env)) {
    if (
      (key.endsWith('_REDIS_URL') || key.endsWith('_KV_URL')) &&
      env[key] &&
      /^rediss?:\/\//i.test(env[key])
    ) {
      return env[key];
    }
  }
  return null;
}

async function restCommand(config, commandParts) {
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
  const json = await res.json();
  return json?.result;
}

async function createStoreAdapter() {
  const restConfig = discoverRestConfig();
  if (restConfig) {
    return {
      mode: 'rest',
      hvals: async (key) => (await restCommand(restConfig, ['HVALS', key])) || [],
      hset: async (key, field, value) => restCommand(restConfig, ['HSET', key, field, value]),
      hdel: async (key, field) => restCommand(restConfig, ['HDEL', key, field]),
      del: async (key) => restCommand(restConfig, ['DEL', key]),
      close: async () => {},
    };
  }

  const tcpUrl = discoverTcpRedisUrl();
  if (tcpUrl) {
    const client = new Redis(tcpUrl, {
      connectTimeout: 5000,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: true,
      tls: tcpUrl.startsWith('rediss://') ? {} : undefined,
    });
    return {
      mode: 'tcp',
      hvals: async (key) => (await client.hvals(key)) || [],
      hset: async (key, field, value) => client.hset(key, field, value),
      hdel: async (key, field) => client.hdel(key, field),
      del: async (key) => client.del(key),
      close: async () => {
        try {
          await client.quit();
        } catch {
          client.disconnect();
        }
      },
    };
  }

  return null;
}

function parseEntries(rawList) {
  const arr = Array.isArray(rawList) ? rawList : [];
  return arr
    .map((item) => {
      try {
        return typeof item === 'string' ? JSON.parse(item) : item;
      } catch {
        return null;
      }
    })
    .filter(Boolean)
    .sort(
      (a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
    );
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
  const store = await createStoreAdapter();

  if (!store) {
    return res.status(200).json({
      storage: 'none',
      hint: 'missing_redis_env',
      entries: [],
    });
  }

  try {
    if (req.method === 'GET') {
      const rawList = await store.hvals(REDIS_KEY);
      return res.status(200).json({
        storage: 'cloud',
        driver: store.mode,
        entries: parseEntries(rawList),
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

      await store.hset(REDIS_KEY, fieldKey, JSON.stringify(record));
      const rawList = await store.hvals(REDIS_KEY);

      return res.status(200).json({
        storage: 'cloud',
        driver: store.mode,
        saved: record,
        entries: parseEntries(rawList),
      });
    }

    if (req.method === 'DELETE') {
      const urlObj = new URL(req.url || '/api/rsvp', 'http://localhost');
      const idToDelete = urlObj.searchParams.get('id');
      const deleteAll = urlObj.searchParams.get('all') === '1';

      if (deleteAll || !idToDelete) {
        await store.del(REDIS_KEY);
        return res.status(200).json({
          storage: 'cloud',
          driver: store.mode,
          entries: [],
        });
      }

      const fieldKey = normalizeNameKey(idToDelete);
      await store.hdel(REDIS_KEY, fieldKey);
      const rawList = await store.hvals(REDIS_KEY);

      return res.status(200).json({
        storage: 'cloud',
        driver: store.mode,
        entries: parseEntries(rawList),
      });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({
      storage: 'error',
      error: err instanceof Error ? err.message : 'Unexpected server error',
    });
  } finally {
    await store.close();
  }
}
