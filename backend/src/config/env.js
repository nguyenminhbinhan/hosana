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

const nodeEnv = (process.env.NODE_ENV || 'production').trim();

const WEAK_JWT_SECRETS = new Set([
  'hosana_jwt_secret_example_key_2026_change_in_prod',
  'change_me',
  'changeme',
  'your_jwt_secret',
  'your_secret',
  'jwt_secret',
  'secret',
  'default',
  'placeholder',
]);

const jwtSecret = process.env.JWT_SECRET.trim();
if (nodeEnv === 'production') {
  const lowerJwt = jwtSecret.toLowerCase();
  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production.');
  }
  if (
    WEAK_JWT_SECRETS.has(lowerJwt) ||
    lowerJwt.includes('change_in_prod') ||
    lowerJwt.includes('change_me') ||
    lowerJwt.includes('example')
  ) {
    throw new Error('JWT_SECRET must not use an example or placeholder value in production.');
  }
}

const rawOrigin = (
  process.env.CLIENT_ORIGIN || 'https://frontend-six-tau-v6lgkg5mk4.vercel.app'
).trim();
const rawOriginTokens = rawOrigin
  .split(',')
  .map((item) => item.trim().replace(/\/+$/, ''))
  .filter(Boolean);

if (nodeEnv === 'production') {
  if (
    rawOrigin.includes('*') ||
    rawOriginTokens.some((item) => item === '*' || item.includes('*'))
  ) {
    throw new Error('CLIENT_ORIGIN must not contain wildcard "*" in production.');
  }
}

const origins = rawOriginTokens.filter((item) => item !== '*');
if (nodeEnv === 'production' && origins.length === 0) {
  throw new Error('CLIENT_ORIGIN must define at least one valid origin in production.');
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
    secret: jwtSecret,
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
