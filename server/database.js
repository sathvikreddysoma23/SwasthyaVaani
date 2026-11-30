import { MongoClient } from 'mongodb';

const rawUri = String(process.env.MONGODB_URI || '').trim();
const uri = rawUri || 'mongodb://localhost:27017/swasthyavaani';
const client = new MongoClient(uri, { serverSelectionTimeoutMS: 2500 });
let database = null;
let state = 'disabled';

export async function initDatabase() {
  const configuredUri = String(process.env.MONGODB_URI || '').trim();
  if (!configuredUri && !process.env.DOCKER_COMPOSE) {
    state = 'disabled';
    return;
  }

  state = 'connecting';
  try {
    const activeUri = configuredUri || 'mongodb://mongo:27017/swasthyavaani';
    const activeClient = activeUri === uri ? client : new MongoClient(activeUri, { serverSelectionTimeoutMS: 2500 });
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
  return `OP-${(result.value || result).value}`;
}
