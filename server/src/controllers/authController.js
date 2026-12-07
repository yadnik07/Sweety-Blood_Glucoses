const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { pool } = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { validateRegistration, firstError } = require('../utils/validators');

const signToken = (user) => jwt.sign({ userId: user.id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
const publicUser = (user) => ({ id: user.id, name: user.name, email: user.email });

const register = asyncHandler(async (req, res) => {
  const errors = validateRegistration(req.body);
  if (Object.keys(errors).length > 0) throw new AppError(400, firstError(errors), errors);

  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(req.body.password, 10); // never store the plain password

  try {
    const { rows } = await pool.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
      [name, email, passwordHash]
    );
    res.status(201).json({ token: signToken(rows[0]), user: publicUser(rows[0]) });
  } catch (err) {
    if (err.code === '23505') {
      const message = 'An account with this email already exists.';
      throw new AppError(409, message, { email: message });
    }
    throw err;
  }
});

const login = asyncHandler(async (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!email || !password) throw new AppError(400, 'Please enter your email and password.');

  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  const user = rows[0];
  const passwordMatches = user && (await bcrypt.compare(password, user.password_hash));
  if (!passwordMatches) throw new AppError(401, 'Invalid email or password.'); // same message for both cases

  res.json({ token: signToken(user), user: publicUser(user) });
});

const me = asyncHandler(async (req, res) => {
  const { rows } = await pool.query('SELECT id, name, email FROM users WHERE id = $1', [req.user.id]);
  if (!rows[0]) throw new AppError(401, 'Please log in to continue.');
  res.json({ user: rows[0] });
});

module.exports = { register, login, me };
