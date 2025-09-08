// server/helper/test.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from './db.js';
import { hash } from 'bcrypt';
import jwt from 'jsonwebtoken';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const initializeTestDb = () => {
  const sql = fs.readFileSync(path.resolve(__dirname, '../todo.sql'), 'utf8');
  return new Promise((resolve, reject) => {
    pool.query(sql, (err) => (err ? reject(err) : resolve()));
  });
};

const insertTestUser = (user) => {
  return new Promise((resolve, reject) => {
    hash(user.password, 10, (err, hashedPassword) => {
      if (err) return reject(err);
      // Idempotentti: jos email on jo olemassa, päivitä salasana
      pool.query(
        `INSERT INTO public.account (email, password)
         VALUES ($1, $2)
         ON CONFLICT (email) DO UPDATE SET password = EXCLUDED.password`,
        [user.email, hashedPassword],
        (qErr) => (qErr ? reject(qErr) : resolve())
      );
    });
  });
};

// Tee sama payload kuin signin käyttää: { user: email }
const getToken = (email) => {
  return jwt.sign({ user: email }, process.env.JWT_SECRET);
};

export { initializeTestDb, insertTestUser, getToken };