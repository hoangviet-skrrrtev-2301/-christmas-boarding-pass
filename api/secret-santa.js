// Vercel Serverless Function: /api/secret-santa
// Anonymous Secret Santa derangement engine persisted in Redis/KV:
// - Dynamically pairs ONLY members who checked in (not declined) AND picked 'secret-santa'
//   (works seamlessly for 5 offline members, or all 6 if the online member also opts in!)
// - Guarantees 100% single-cycle derangement (nobody ever draws themselves)
// - Keeps the full pairing secret on the server; each member reveals ONLY their own recipient.

import Redis from 'ioredis';

const RSVP_KEY = 'xmas-express-keke-2026:v2:checkins';
const NOTES_KEY = 'xmas-express-keke-2026:v2:free-notes';
const SANTA_KEY = 'xmas-express-keke-2026:v2:secret-santa';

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
      get: async (key) => restCommand(restConfig, ['GET', key]),
      set: async (key, value) => restCommand(restConfig, ['SET', key, value]),
      hvals: async (key) => (await restCommand(restConfig, ['HVALS', key])) || [],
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
      get: async (key) => client.get(key),
      set: async (key, value) => client.set(key, value),
      hvals: async (key) => (await client.hvals(key)) || [],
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

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function parseCheckins(rawList) {
  const arr = Array.isArray(rawList) ? rawList : [];
  return arr
    .map((item) => {
      try {
        return typeof item === 'string' ? JSON.parse(item) : item;
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

async function loadSantaState(store) {
  const raw = await store.get(SANTA_KEY);
  if (!raw) return null;
  try {
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    return null;
  }
}

function toPublicStatus(state) {
  if (!state) {
    return {
      drawn: false,
      participants: [],
      revealedKeys: [],
      drawnAt: null,
    };
  }
  return {
    drawn: true,
    participants: Array.isArray(state.participants) ? state.participants : [],
    revealedKeys: Array.isArray(state.revealedKeys) ? state.revealedKeys : [],
    drawnAt: state.drawnAt || null,
  };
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
    return res.status(200).json({ storage: 'none', ...toPublicStatus(null) });
  }

  try {
    if (req.method === 'GET') {
      const state = await loadSantaState(store);
      return res.status(200).json({ storage: 'cloud', ...toPublicStatus(state) });
    }

    if (req.method === 'POST') {
      const body = await parseJsonBody(req);
      const action = body.action;

      if (action === 'draw') {
        if (!body.isAdminDraw) {
          return res.status(403).json({
            error: 'Chỉ Admin mới có quyền chốt & mở bốc thăm Secret Santa!',
          });
        }
        const existing = await loadSantaState(store);
        if (existing) {
          return res.status(200).json({ storage: 'cloud', ...toPublicStatus(existing) });
        }

        const checkins = parseCheckins(await store.hvals(RSVP_KEY));
        let eligible = [];

        // Admin custom participant roster override (allows adding/removing any member freely)
        if (Array.isArray(body.customParticipants) && body.customParticipants.length > 0) {
          const seen = new Set();
          for (const rawP of body.customParticipants) {
            const rawName = typeof rawP === 'string' ? rawP : rawP?.name;
            const cleanName = String(rawName || '').trim().slice(0, 80);
            if (!cleanName) continue;
            const key = normalizeNameKey(cleanName);
            if (seen.has(key)) continue;
            seen.add(key);

            const liveCheckin = checkins.find((c) => normalizeNameKey(c.name) === key);
            eligible.push({
              name: liveCheckin?.name || cleanName,
              status: liveCheckin?.status || (typeof rawP === 'object' && rawP?.status) || 'going',
              wishlist: liveCheckin?.wishlist || '',
            });
          }
        } else {
          // Default: ONLY in-person members ('going' / 'maybe') who opted in to 'secret-santa'.
          // Remote 'online' members are excluded unless Admin explicitly passes includeOnline: true.
          const includeOnline = Boolean(body.includeOnline);
          eligible = checkins.filter((c) => {
            if (c.status === 'declined') return false;
            if (c.status === 'online' && !includeOnline) return false;
            return Array.isArray(c.activityIds) && c.activityIds.includes('secret-santa');
          });
        }

        if (eligible.length < 2) {
          return res.status(400).json({
            error:
              'Cần ít nhất 2 thành viên trong danh sách Secret Santa để bốc thăm!',
          });
        }

        // Single-cycle derangement guarantees nobody draws themselves & everyone gives/receives exactly once
        const shuffled = shuffleArray(eligible);
        const pairings = {};
        for (let i = 0; i < shuffled.length; i++) {
          const giver = shuffled[i];
          const receiver = shuffled[(i + 1) % shuffled.length];
          const giverKey = normalizeNameKey(giver.name);
          pairings[giverKey] = {
            receiverName: receiver.name,
            receiverStatus: receiver.status,
            receiverWishlist: receiver.wishlist || '',
          };
        }

        const state = {
          participants: shuffled.map((p) => ({
            key: normalizeNameKey(p.name),
            name: p.name,
            status: p.status,
          })),
          pairings,
          revealedKeys: [],
          drawnAt: new Date().toISOString(),
        };

        await store.set(SANTA_KEY, JSON.stringify(state));
        return res.status(200).json({ storage: 'cloud', ...toPublicStatus(state) });
      }

      if (action === 'reveal') {
        const memberName = String(body.memberName || '').trim();
        if (!memberName) {
          return res.status(400).json({ error: 'Thiếu tên thành viên' });
        }
        const state = await loadSantaState(store);
        if (!state) {
          return res.status(400).json({ error: 'Chưa bốc thăm Secret Santa!' });
        }

        const giverKey = normalizeNameKey(memberName);
        const match = state.pairings?.[giverKey];
        if (!match) {
          return res.status(404).json({
            error: 'Thành viên này không nằm trong danh sách đổi quà Secret Santa lần này.',
          });
        }

        const revealedKeys = Array.isArray(state.revealedKeys) ? [...state.revealedKeys] : [];
        if (!revealedKeys.includes(giverKey)) {
          revealedKeys.push(giverKey);
          state.revealedKeys = revealedKeys;
          await store.set(SANTA_KEY, JSON.stringify(state));
        }

        // Fetch freshest wishlist for receiver from BOTH check-in ticket AND freeform notes wall
        const checkins = parseCheckins(await store.hvals(RSVP_KEY));
        const receiverKey = normalizeNameKey(match.receiverName);
        const liveReceiver = checkins.find((c) => normalizeNameKey(c.name) === receiverKey);
        const freeNotes = parseCheckins(await store.hvals(NOTES_KEY));
        const freeWishlists = freeNotes
          .filter((n) => normalizeNameKey(n.author) === receiverKey && String(n.wishlist || '').trim())
          .map((n) => String(n.wishlist).trim());

        const allWishes = Array.from(
          new Set(
            [String(liveReceiver?.wishlist || match.receiverWishlist || '').trim(), ...freeWishlists].filter(
              Boolean
            )
          )
        );

        return res.status(200).json({
          storage: 'cloud',
          ...toPublicStatus(state),
          match: {
            giverName: memberName,
            receiverName: match.receiverName,
            receiverStatus: liveReceiver?.status ?? match.receiverStatus,
            receiverWishlist: allWishes.join(' · '),
          },
        });
      }

      return res.status(400).json({ error: 'Invalid action' });
    }

    if (req.method === 'DELETE') {
      await store.del(SANTA_KEY);
      return res.status(200).json({ storage: 'cloud', ...toPublicStatus(null) });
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
