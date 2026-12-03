// Vercel Serverless Function: /api/memories
// Shared Christmas Memory Wall (Photos + Notes) persisted in Redis/KV:
// - Stores tiny metadata in a Redis Hash and each compressed image in its own Redis key
// - Streams images cleanly as cached binary via GET /api/memories?img=<id>
// - Enforces a strict limit of MAX_PHOTOS_PER_MEMBER (15 photos/person)

import Redis from 'ioredis';

const META_KEY = 'xmas-express-keke-2026:v2:memories:meta';
const IMG_PREFIX = 'xmas-express-keke-2026:v2:memories:img:';
const MAX_PHOTOS_PER_MEMBER = 15;
const MAX_TEXT_NOTES_PER_MEMBER = 10;
const MAX_IMAGE_BASE64_CHARS = 380000; // ~280KB binary ceiling (compressed client-side to ~60-110KB)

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

function normalizeNameKey(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-');
}

function parseMemories(rawList) {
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
    )
    .map((entry) => ({
      ...entry,
      imageUrl: entry.hasImage ? `/api/memories?img=${encodeURIComponent(entry.id)}` : null,
    }));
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
  const store = await createStoreAdapter();

  if (!store) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
      storage: 'none',
      maxPhotosPerMember: MAX_PHOTOS_PER_MEMBER,
      entries: [],
    });
  }

  try {
    const urlObj = new URL(req.url || '/api/memories', 'http://localhost');

    if (req.method === 'GET') {
      const imgId = urlObj.searchParams.get('img');

      // Serve compressed binary image directly from Redis with immutable browser/CDN caching
      if (imgId) {
        const cleanId = imgId.replace(/[^a-zA-Z0-9_-]/g, '');
        if (!cleanId) {
          return res.status(400).end('Invalid image id');
        }
        const storedPayload = await store.get(`${IMG_PREFIX}${cleanId}`);
        if (!storedPayload || typeof storedPayload !== 'string') {
          return res.status(404).end('Image not found');
        }

        let mimeType = 'image/jpeg';
        let base64Data = storedPayload;
        const match = storedPayload.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
        if (match) {
          mimeType = match[1];
          base64Data = match[2];
        }

        const buffer = Buffer.from(base64Data, 'base64');
        res.setHeader('Content-Type', mimeType);
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.setHeader('Content-Length', String(buffer.length));
        return res.status(200).send(buffer);
      }

      res.setHeader('Cache-Control', 'no-store');
      const rawList = await store.hvals(META_KEY);
      return res.status(200).json({
        storage: 'cloud',
        maxPhotosPerMember: MAX_PHOTOS_PER_MEMBER,
        entries: parseMemories(rawList),
      });
    }

    res.setHeader('Cache-Control', 'no-store');

    if (req.method === 'POST') {
      const body = await parseJsonBody(req);
      const author = String(body.author || '').trim().slice(0, 60);
      const note = String(body.note || '').trim().slice(0, 320);
      const imageDataUrl =
        typeof body.imageDataUrl === 'string' ? body.imageDataUrl.trim() : '';

      if (!author) {
        return res.status(400).json({ error: 'Hãy chọn tên của bạn trước khi đăng kỷ niệm nhé!' });
      }
      if (!note && !imageDataUrl) {
        return res
          .status(400)
          .json({ error: 'Hãy chọn ít nhất 1 ảnh hoặc viết vài dòng kỷ niệm nhé!' });
      }

      const authorKey = normalizeNameKey(author);
      const existingEntries = parseMemories(await store.hvals(META_KEY));

      const hasImage = Boolean(imageDataUrl);
      if (hasImage) {
        const validDataUrl = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(
          imageDataUrl
        );
        if (!validDataUrl) {
          return res.status(400).json({ error: 'Định dạng ảnh không hợp lệ (chỉ nhận JPG/PNG/WebP).' });
        }
        if (imageDataUrl.length > MAX_IMAGE_BASE64_CHARS) {
          return res.status(400).json({
            error: 'Ảnh sau khi nén vẫn hơi lớn — bạn thử chọn ảnh khác nhẹ hơn nhé!',
          });
        }

        const memberPhotoCount = existingEntries.filter(
          (e) => e.authorKey === authorKey && e.hasImage
        ).length;
        if (memberPhotoCount >= MAX_PHOTOS_PER_MEMBER) {
          return res.status(400).json({
            error: `Mỗi thành viên tối đa ${MAX_PHOTOS_PER_MEMBER} ảnh kỷ niệm — bạn có thể xóa bớt ảnh cũ để đăng ảnh mới!`,
          });
        }
      } else {
        const memberTextCount = existingEntries.filter(
          (e) => e.authorKey === authorKey && !e.hasImage
        ).length;
        if (memberTextCount >= MAX_TEXT_NOTES_PER_MEMBER) {
          return res.status(400).json({
            error: 'Bạn đã đăng khá nhiều ghi chú rồi — hãy xóa bớt nếu muốn viết thêm nhé!',
          });
        }
      }

      const id = `mem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      if (hasImage) {
        await store.set(`${IMG_PREFIX}${id}`, imageDataUrl);
      }

      const record = {
        id,
        author,
        authorKey,
        note,
        hasImage,
        likes: [],
        createdAt: new Date().toISOString(),
      };

      await store.hset(META_KEY, id, JSON.stringify(record));
      const updated = parseMemories(await store.hvals(META_KEY));

      return res.status(200).json({
        storage: 'cloud',
        maxPhotosPerMember: MAX_PHOTOS_PER_MEMBER,
        saved: {
          ...record,
          imageUrl: hasImage ? `/api/memories?img=${encodeURIComponent(id)}` : null,
        },
        entries: updated,
      });
    }

    if (req.method === 'PATCH') {
      const body = await parseJsonBody(req);
      const id = String(body.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
      const voterKey = String(body.voterKey || '').trim().slice(0, 60);
      if (!id || !voterKey) {
        return res.status(400).json({ error: 'Thiếu thông tin thả tim' });
      }

      const raw = await store.hget(META_KEY, id);
      if (!raw) {
        return res.status(404).json({ error: 'Không tìm thấy kỷ niệm' });
      }
      const target = typeof raw === 'string' ? JSON.parse(raw) : raw;
      const likes = Array.isArray(target.likes) ? [...target.likes] : [];
      const idx = likes.indexOf(voterKey);
      if (idx >= 0) {
        likes.splice(idx, 1);
      } else {
        likes.push(voterKey);
      }
      target.likes = likes;

      await store.hset(META_KEY, id, JSON.stringify(target));
      const updated = parseMemories(await store.hvals(META_KEY));
      return res.status(200).json({
        storage: 'cloud',
        maxPhotosPerMember: MAX_PHOTOS_PER_MEMBER,
        entries: updated,
      });
    }

    if (req.method === 'DELETE') {
      const id = urlObj.searchParams.get('id');
      if (!id) {
        return res.status(400).json({ error: 'Thiếu mã kỷ niệm cần xóa' });
      }
      const cleanId = id.replace(/[^a-zA-Z0-9_-]/g, '');
      await store.hdel(META_KEY, cleanId);
      await store.del(`${IMG_PREFIX}${cleanId}`);

      const updated = parseMemories(await store.hvals(META_KEY));
      return res.status(200).json({
        storage: 'cloud',
        maxPhotosPerMember: MAX_PHOTOS_PER_MEMBER,
        entries: updated,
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
