import { MongoClient } from 'mongodb';

let database = null;
let state = 'disabled';

function encodeCredentialPart(part = '') {
  try {
    return encodeURIComponent(decodeURIComponent(part));
  } catch {
    return encodeURIComponent(part);
  }
}

function normalizeMongoUri(raw = '') {
  const trimmed = String(raw || '').trim().replace(/^['"]|['"]$/g, '');
  const schemeMatch = trimmed.match(/^(mongodb(?:\+srv)?:\/\/)(.+)$/i);
  if (!schemeMatch) return trimmed;
  const [, scheme, rest] = schemeMatch;
  const lastAt = rest.lastIndexOf('@');
  if (lastAt < 0) return trimmed;
  const auth = rest.slice(0, lastAt);
  const hostAndPath = rest.slice(lastAt + 1);
  const colonIdx = auth.indexOf(':');
  if (colonIdx < 0) return `${scheme}${encodeCredentialPart(auth)}@${hostAndPath}`;
  const user = auth.slice(0, colonIdx);
  const pass = auth.slice(colonIdx + 1);
  return `${scheme}${encodeCredentialPart(user)}:${encodeCredentialPart(pass)}@${hostAndPath}`;
}

export async function initDatabase() {
  const configuredUri = normalizeMongoUri(process.env.MONGODB_URI || '');
  if (!configuredUri && !process.env.DOCKER_COMPOSE) {
    state = 'disabled';
    return;
  }

  state = 'connecting';
  try {
    const activeUri = configuredUri || 'mongodb://mongo:27017/swasthyavaani';
    const activeClient = new MongoClient(activeUri, { serverSelectionTimeoutMS: 8000 });
    await activeClient.connect();
    database = activeClient.db(process.env.MONGODB_DB || 'swasthyavaani');
    await database.collection('patients').createIndex({ token: 1 }, { unique: true });
    await database.collection('briefs').createIndex({ token: 1, generatedAt: -1 });
    state = 'connected';
    console.log('MongoDB connected');
  } catch (error) {
    database = null;
    state = 'unavailable';
    console.warn(`MongoDB unavailable; using in-memory prototype storage: ${error.message}`);
  }
}

export function databaseStatus() {
  return state;
}

export function patientsCollection() {
  return database?.collection('patients') || null;
}

export function briefsCollection() {
  return database?.collection('briefs') || null;
}

export async function nextToken() {
  const counters = database?.collection('counters');
  if (!counters) return null;
  await counters.updateOne(
    { _id: 'patient-token' },
    { $setOnInsert: { value: 204, createdAt: new Date() } },
    { upsert: true },
  );
  const result = await counters.findOneAndUpdate(
    { _id: 'patient-token' },
    { $inc: { value: 1 } },
    { upsert: true, returnDocument: 'after' },
  );
  const doc = result?.value && typeof result.value === 'object' ? result.value : result;
  const tokenNum = Number(doc?.value);
  return Number.isFinite(tokenNum) ? `OP-${tokenNum}` : null;
}
