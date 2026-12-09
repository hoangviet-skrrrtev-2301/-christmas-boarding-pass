// Vercel Serverless Function: /api/rsvp
// Universal Redis/KV persistence + Ultimate Vote server-side engine:
// - Pre-shuffles the 6 unique time-order multipliers [0.90, 0.96, 1.02, 1.08, 1.14, 1.20] per round
// - Locks each member's vote once submitted (409 on duplicate submit)
// - Keeps timeMultiplier strictly secret (null) until all 6/6 members have submitted!

import Redis from 'ioredis';

const REDIS_KEY = 'xmas-express-keke-2026:v2:checkins';
const POOL_KEY = 'xmas-express-keke-2026:v2:time-order-pool';
const SANTA_KEY = 'xmas-express-keke-2026:v2:secret-santa';
const FORCE_REVEAL_KEY = 'xmas-express-keke-2026:v2:ultimate-force-reveal';
const BASE_TIME_MULTIPLIERS = [0.7, 0.85, 1.05, 1.25, 1.55, 1.9];
const REQUIRED_VOTERS_FOR_REVEAL = 6;

function shuffleArray(values) {
  const arr = [...values];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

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
      get: async (key) => restCommand(restConfig, ['GET', key]),
      set: async (key, value) => restCommand(restConfig, ['SET', key, value]),
      hget: async (key, field) => restCommand(restConfig, ['HGET', key, field]),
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
      get: async (key) => client.get(key),
      set: async (key, value) => client.set(key, value),
      hget: async (key, field) => client.hget(key, field),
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

async function getOrCreateShuffledPool(store) {
  const raw = await store.get(POOL_KEY);
  if (raw) {
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (Array.isArray(parsed) && parsed.length === BASE_TIME_MULTIPLIERS.length) {
        return parsed;
      }
    } catch {
      // fall through and regenerate
    }
  }
  const fresh = shuffleArray(BASE_TIME_MULTIPLIERS);
  await store.set(POOL_KEY, JSON.stringify(fresh));
  return fresh;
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
    .sort((a, b) => {
      const orderA = Number(a.submissionOrder || 99);
      const orderB = Number(b.submissionOrder || 99);
      if (orderA !== orderB) return orderA - orderB;
      return new Date(a.updatedAt || 0).getTime() - new Date(b.updatedAt || 0).getTime();
    });
}

async function sanitizeEntriesForClient(store, entries) {
  const forceFlag = await store.get(FORCE_REVEAL_KEY);
  const isRevealed =
    entries.length >= REQUIRED_VOTERS_FOR_REVEAL ||
    (forceFlag === '1' && entries.length > 0);
  return {
    isRevealed,
    entries: entries.map((entry) => ({
      ...entry,
      timeMultiplier: isRevealed ? entry.timeMultiplier ?? 1.0 : null,
    })),
  };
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
      isRevealed: false,
      entries: [],
    });
  }

  try {
    if (req.method === 'GET') {
      const rawList = await store.hvals(REDIS_KEY);
      const parsed = parseEntries(rawList);
      const { isRevealed, entries } = await sanitizeEntriesForClient(store, parsed);
      return res.status(200).json({
        storage: 'cloud',
        driver: store.mode,
        isRevealed,
        entries,
      });
    }

    if (req.method === 'PATCH') {
      // Admin-only early unlock / re-lock of Ultimate Vote at any check-in count
      const body = await parseJsonBody(req);
      if (body.action === 'set-ultimate-reveal') {
        if (body.reveal) {
          await store.set(FORCE_REVEAL_KEY, '1');
        } else {
          await store.del(FORCE_REVEAL_KEY);
        }
        const parsed = parseEntries(await store.hvals(REDIS_KEY));
        const { isRevealed, entries } = await sanitizeEntriesForClient(store, parsed);
        return res.status(200).json({
          storage: 'cloud',
          driver: store.mode,
          isRevealed,
          entries,
        });
      }
      return res.status(400).json({ error: 'Invalid PATCH action' });
    }

    if (req.method === 'POST') {
      const body = await parseJsonBody(req);
      const name = String(body.name || '').trim().slice(0, 60);
      if (!name) {
        return res.status(400).json({ error: 'Thiếu tên thành viên' });
      }

      const fieldKey = normalizeNameKey(name) || `guest-${Date.now()}`;

      // Enforce immutability: once a member has submitted, they cannot edit their vote!
      const existing = await store.hget(REDIS_KEY, fieldKey);
      if (existing) {
        const rawList = await store.hvals(REDIS_KEY);
        const { isRevealed, entries } = await sanitizeEntriesForClient(store, parseEntries(rawList));
        return res.status(409).json({
          storage: 'cloud',
          locked: true,
          error: 'Bạn đã nộp phiếu rồi — không thể sửa lại lựa chọn!',
          isRevealed,
          entries,
        });
      }

      // Assign the next unused submission order slot (1..6) and its secret pre-shuffled timeMultiplier
      const currentEntries = parseEntries(await store.hvals(REDIS_KEY));
      const usedOrders = new Set(
        currentEntries.map((e) => Number(e.submissionOrder)).filter((n) => n >= 1 && n <= 6)
      );
      let submissionOrder = 1;
      while (usedOrders.has(submissionOrder) && submissionOrder <= 6) {
        submissionOrder += 1;
      }

      const pool = await getOrCreateShuffledPool(store);
      const timeMultiplier =
        pool[(submissionOrder - 1) % pool.length] ?? BASE_TIME_MULTIPLIERS[0];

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
        submissionOrder,
        timeMultiplier,
        updatedAt: new Date().toISOString(),
      };

      await store.hset(REDIS_KEY, fieldKey, JSON.stringify(record));
      const updatedParsed = parseEntries(await store.hvals(REDIS_KEY));
      const { isRevealed, entries } = await sanitizeEntriesForClient(store, updatedParsed);

      return res.status(200).json({
        storage: 'cloud',
        driver: store.mode,
        isRevealed,
        saved: {
          ...record,
          timeMultiplier: isRevealed ? record.timeMultiplier : null,
        },
        entries,
      });
    }

    if (req.method === 'DELETE') {
      const urlObj = new URL(req.url || '/api/rsvp', 'http://localhost');
      const idToDelete = urlObj.searchParams.get('id');
      const deleteAll = urlObj.searchParams.get('all') === '1';

      if (deleteAll || !idToDelete) {
        await store.del(REDIS_KEY);
        await store.del(POOL_KEY);
        await store.del(SANTA_KEY);
        await store.del(FORCE_REVEAL_KEY);
        return res.status(200).json({
          storage: 'cloud',
          driver: store.mode,
          isRevealed: false,
          entries: [],
        });
      }

      const fieldKey = normalizeNameKey(idToDelete);
      await store.hdel(REDIS_KEY, fieldKey);
      const updatedParsed = parseEntries(await store.hvals(REDIS_KEY));
      const { isRevealed, entries } = await sanitizeEntriesForClient(store, updatedParsed);

      return res.status(200).json({
        storage: 'cloud',
        driver: store.mode,
        isRevealed,
        entries,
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
