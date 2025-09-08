// server/routers/userRouter.js
import { pool } from '../helper/db.js';
import { Router } from 'express';
import { hash, compare } from 'bcrypt';
import jwt from 'jsonwebtoken';
import { auth } from '../helper/auth.js';

const router = Router();

/**
 * POST /user/signup
 * Luo käyttäjän user-objektista { email, password }
 */
router.post('/signup', (req, res, next) => {
  const { user } = req.body || {};
  const email = user?.email?.trim();
  const password = user?.password;

  if (!email || !password) {
    const e = new Error('Email and password are required');
    e.status = 400;
    return next(e);
  }

  hash(password, 10, (hashErr, hashedPassword) => {
    if (hashErr) return next(hashErr);

    pool.query(
      'INSERT INTO public.account (email, password) VALUES ($1, $2) RETURNING id, email',
      [email, hashedPassword],
      (dbErr, result) => {
        if (dbErr) {
          // unique_violation (email UNIQUE)
          if (dbErr.code === '23505') {
            const e = new Error('Email already exists');
            e.status = 409;
            return next(e);
          }
          return next(dbErr);
        }

        const row = result.rows[0];

        // Signaa token vain jos salaisuus on asetettu
        let token;
        try {
          const secret = process.env.JWT_SECRET || '';
          if (secret) {
            token = jwt.sign({ sub: row.id, email: row.email }, secret, { expiresIn: '1h' });
          }
        } catch {
          /* ignore jwt errors */
        }

        return res.status(201).json({
          id: row.id,
          email: row.email,
          ...(token ? { token } : {}),
        });
      }
    );
  });
});

/**
 * POST /user/signin
 * Kirjautuminen user-objektilla { email, password }
 */
router.post('/signin', (req, res, next) => {
  const { user } = req.body || {};
  const email = user?.email?.trim();
  const password = user?.password;

  if (!email || !password) {
    const error = new Error('Email and password are required');
    error.status = 400;
    return next(error);
  }

  pool.query(
    'SELECT id, email, password FROM public.account WHERE email = $1',
    [email],
    (err, result) => {
      if (err) return next(err);

      if (result.rowCount === 0) {
        const error = new Error('User not found');
        error.status = 404;
        return next(error);
      }

      const dbUser = result.rows[0];

      compare(password, dbUser.password, (cmpErr, isMatch) => {
        if (cmpErr) return next(cmpErr);

        if (!isMatch) {
          const error = new Error('Invalid password');
          error.status = 401;
          return next(error);
        }

        // salasana OK → signaa token vain jos salaisuus on asetettu
        let token;
        try {
          const secret = process.env.JWT_SECRET || '';
          if (secret) {
            token = jwt.sign(
              { sub: dbUser.id, email: dbUser.email },
              secret,
              { expiresIn: '1h' }
            );
          }
        } catch {
          /* ignore jwt errors */
        }

        return res.status(200).json({
          id: dbUser.id,
          email: dbUser.email,
          ...(token ? { token } : {}),
        });
      });
    }
  );
});

export default router;
