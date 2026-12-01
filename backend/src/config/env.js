import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(backendRoot, '.env'), quiet: true });

const REQUIRED_VARS = ['JWT_SECRET', 'ADMIN_USERNAME', 'ADMIN_PASSWORD_HASH'];

for (const key of REQUIRED_VARS) {
  const value = process.env[key];
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

const nodeEnv = (process.env.NODE_ENV || 'development').trim();
const rawOrigin = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173').trim();
const origins = rawOrigin
  .split(',')
  .map((item) => item.trim().replace(/\/+$/, ''))
  .filter((item) => Boolean(item) && item !== '*');

if (nodeEnv !== 'production') {
  const expanded = new Set(origins);
  for (const origin of origins) {
    if (origin.includes('://localhost:')) {
      expanded.add(origin.replace('://localhost:', '://127.0.0.1:'));
    } else if (origin.includes('://127.0.0.1:')) {
      expanded.add(origin.replace('://127.0.0.1:', '://localhost:'));
    }
  }
  origins.splice(0, origins.length, ...expanded);
}

const rawDataPath = (process.env.DATA_FILE_PATH || './src/data/hosana-db.json').trim();
const dataFilePath = path.isAbsolute(rawDataPath)
  ? rawDataPath
  : path.resolve(backendRoot, rawDataPath);

const parsedPort = Number.parseInt(process.env.PORT || '4000', 10);
const dbUrl = (process.env.DATABASE_URL || '').trim();
const dbHost = (process.env.DB_HOST || '').trim();
const parsedDbPort = Number.parseInt(process.env.DB_PORT || '4000', 10);

export const env = Object.freeze({
  backendRoot,
  nodeEnv,
  isProd: nodeEnv === 'production',
  port: Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 4000,
  clientOrigin: origins.length === 1 ? origins[0] : origins,
  admin: Object.freeze({
    username: process.env.ADMIN_USERNAME.trim(),
    passwordHash: process.env.ADMIN_PASSWORD_HASH.trim(),
  }),
  jwt: Object.freeze({
    secret: process.env.JWT_SECRET.trim(),
    expiresIn: (process.env.JWT_EXPIRES_IN || '8h').trim(),
  }),
  cloudinary: Object.freeze({
    cloudName: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
    apiKey: (process.env.CLOUDINARY_API_KEY || '').trim(),
    apiSecret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
    folder: (process.env.CLOUDINARY_FOLDER || 'hosana').trim() || 'hosana',
    uploadPreset: (process.env.CLOUDINARY_UPLOAD_PRESET || '').trim(),
  }),
  db: Object.freeze({
    enabled: Boolean(dbUrl || dbHost),
    url: dbUrl,
    host: dbHost,
    port: Number.isFinite(parsedDbPort) && parsedDbPort > 0 ? parsedDbPort : 4000,
    user: (process.env.DB_USER || '').trim(),
    password: process.env.DB_PASSWORD || '',
    name: (process.env.DB_NAME || 'test').trim() || 'test',
    ssl: (process.env.DB_SSL || 'true').trim().toLowerCase() !== 'false',
    sslRejectUnauthorized:
      (process.env.DB_SSL_REJECT_UNAUTHORIZED || 'true').trim().toLowerCase() !== 'false',
    caCert: (process.env.DB_CA_CERT || '').replace(/\\n/g, '\n').trim(),
  }),
  dataFilePath,
});

export default env;
