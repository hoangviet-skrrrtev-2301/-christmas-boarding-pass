// Vercel Serverless Function: /api/suggestions
// Shared member-suggested venues (Quán ăn / Quán cà phê / Vui chơi) persisted in Redis/KV.

import Redis from 'ioredis';

const SUGGESTIONS_KEY = 'xmas-express-keke-2026:v2:venue-suggestions';
const VALID_CATEGORIES = new Set(['eat', 'cafe', 'play', 'activity']);
const MAX_SUGGESTIONS_TOTAL = 50;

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

function parseSuggestions(rawList) {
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
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
}

function sanitizeHttpUrl(raw) {
  const str = String(raw || '').trim().slice(0, 320);
  if (!str) return '';
  if (/^https?:\/\//i.test(str)) return str;
  return '';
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
    return res.status(200).json({ storage: 'none', entries: [] });
  }

  try {
    if (req.method === 'GET') {
      const entries = parseSuggestions(await store.hvals(SUGGESTIONS_KEY));
      return res.status(200).json({ storage: 'cloud', entries });
    }

    if (req.method === 'POST') {
      const body = await parseJsonBody(req);
      const category = VALID_CATEGORIES.has(body.category) ? body.category : 'eat';
      const name = String(body.name || '').trim().slice(0, 90);
      const address = String(body.address || '').trim().slice(0, 140);
      const link = sanitizeHttpUrl(body.link);
      const suggestedBy = String(body.suggestedBy || '').trim().slice(0, 60) || 'Thành viên Keke';

      if (!name) {
        return res.status(400).json({ error: 'Hãy nhập tên quán hoặc địa điểm gợi ý nhé!' });
      }

      const existing = parseSuggestions(await store.hvals(SUGGESTIONS_KEY));
      if (existing.length >= MAX_SUGGESTIONS_TOTAL) {
        return res.status(400).json({
          error: 'Danh sách gợi ý đã khá đầy — hãy xóa bớt gợi ý cũ trước khi thêm mới nhé!',
        });
      }

      const isTikTok = /tiktok\.com/i.test(link);
      const id = `sug_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

      const record = {
        id,
        category,
        name,
        address,
        mapUrl: link && !isTikTok ? link : '',
        tiktokUrl: link && isTikTok ? link : '',
        suggestedBy,
        createdAt: new Date().toISOString(),
      };

      await store.hset(SUGGESTIONS_KEY, id, JSON.stringify(record));
      const entries = parseSuggestions(await store.hvals(SUGGESTIONS_KEY));
      return res.status(200).json({ storage: 'cloud', saved: record, entries });
    }

    if (req.method === 'DELETE') {
      const urlObj = new URL(req.url || '/api/suggestions', 'http://localhost');
      const id = urlObj.searchParams.get('id');
      const deleteAll = urlObj.searchParams.get('all') === '1';

      if (deleteAll) {
        await store.del(SUGGESTIONS_KEY);
        return res.status(200).json({ storage: 'cloud', entries: [] });
      }
      if (!id) {
        return res.status(400).json({ error: 'Thiếu mã gợi ý cần xóa' });
      }
      const cleanId = id.replace(/[^a-zA-Z0-9_-]/g, '');
      await store.hdel(SUGGESTIONS_KEY, cleanId);
      const entries = parseSuggestions(await store.hvals(SUGGESTIONS_KEY));
      return res.status(200).json({ storage: 'cloud', entries });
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
