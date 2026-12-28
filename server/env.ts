import fs from 'node:fs';
import path from 'node:path';

// Load .env before any module reads process.env at import time (store.ts, auth.ts).
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) process.loadEnvFile(envPath);
