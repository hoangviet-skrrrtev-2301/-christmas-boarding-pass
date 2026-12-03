// Vercel Serverless Function: /api/notes
// Shared freeform Wishlist & Christmas Notes persisted in Redis/KV
// so members can pin notes anytime (even before locking their RSVP).

import Redis from 'ioredis';

const NOTES_KEY = 'xmas-express-keke-2026:v2:free-notes';
const MAX_NOTES_TOTAL = 60;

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

function parseNotes(rawList) {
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
      const entries = parseNotes(await store.hvals(NOTES_KEY));
      return res.status(200).json({ storage: 'cloud', entries });
    }

    if (req.method === 'POST') {
      const body = await parseJsonBody(req);
      const author = String(body.author || '').trim().slice(0, 60);
      const wishlist = String(body.wishlist || '').trim().slice(0, 160);
      const note = String(body.note || '').trim().slice(0, 240);

      if (!author) {
        return res.status(400).json({ error: 'Hãy chọn tên của bạn trước khi dán note nhé!' });
      }
      if (!wishlist && !note) {
        return res
          .status(400)
          .json({ error: 'Hãy nhập Wishlist hoặc Lời nhắn trước khi dán note nhé!' });
      }

      const existing = parseNotes(await store.hvals(NOTES_KEY));
      if (existing.length >= MAX_NOTES_TOTAL) {
        return res.status(400).json({
          error: 'Bảng note đã đầy — hãy xóa bớt note cũ trước khi thêm mới nhé!',
        });
      }

      const id = `note_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const record = {
        id,
        author,
        wishlist,
        note,
        likes: [],
        createdAt: new Date().toISOString(),
      };

      await store.hset(NOTES_KEY, id, JSON.stringify(record));
      const entries = parseNotes(await store.hvals(NOTES_KEY));
      return res.status(200).json({ storage: 'cloud', saved: record, entries });
    }

    if (req.method === 'PATCH') {
      const body = await parseJsonBody(req);
      const id = String(body.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
      const voterKey = String(body.voterKey || '').trim().slice(0, 60);
      if (!id || !voterKey) {
        return res.status(400).json({ error: 'Thiếu thông tin thả tim' });
      }

      const rawList = await store.hvals(NOTES_KEY);
      const parsed = parseNotes(rawList);
      const target = parsed.find((item) => item.id === id);
      if (!target) {
        return res.status(404).json({ error: 'Không tìm thấy tờ note' });
      }

      const likes = Array.isArray(target.likes) ? [...target.likes] : [];
      const idx = likes.indexOf(voterKey);
      if (idx >= 0) {
        likes.splice(idx, 1);
      } else {
        likes.push(voterKey);
      }
      target.likes = likes;

      await store.hset(NOTES_KEY, id, JSON.stringify(target));
      const entries = parseNotes(await store.hvals(NOTES_KEY));
      return res.status(200).json({ storage: 'cloud', entries });
    }

    if (req.method === 'DELETE') {
      const urlObj = new URL(req.url || '/api/notes', 'http://localhost');
      const id = urlObj.searchParams.get('id');
      if (!id) {
        return res.status(400).json({ error: 'Thiếu mã note cần xóa' });
      }
      const cleanId = id.replace(/[^a-zA-Z0-9_-]/g, '');
      await store.hdel(NOTES_KEY, cleanId);
      const entries = parseNotes(await store.hvals(NOTES_KEY));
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
