import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import pkg from 'pg';

const { Pool } = pkg;

// Lataa .env aina polusta server/.env (tämän tiedoston sijaintiin suhteessa)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

// Käytä testikantaa vain testiajossa
const isTest = process.env.NODE_ENV === 'test';

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: isTest ? process.env.TEST_DB_NAME : process.env.DB_NAME,
  password: String(process.env.DB_PASSWORD ?? ''),
  port: Number(process.env.DB_PORT) || 5432,
});

export { pool };
