import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/userModel.js';
import { AppError } from '../middleware/errorHandler.js';
import { config } from '../config/env.js';

const signToken = (payload) =>
  jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn });

const safeUser = ({ id, name, email, created_at }) => ({ id, name, email, created_at });

export const AuthService = {
  signup: async ({ name, email, password }) => {
    if (!name || !email || !password) {
      throw new AppError('name, email and password are required', 400);
    }
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new AppError('Invalid email address', 400);
    }
    if (password.length < 8) {
      throw new AppError('Password must be at least 8 characters', 400);
    }
    const existing = await UserModel.findByEmail(cleanEmail);
    if (existing) throw new AppError('Email already in use', 409);
    const hashed = await bcrypt.hash(password, 12);
    const user = await UserModel.create({ name: cleanName, email: cleanEmail, password: hashed });
    const token = signToken({ sub: user.id, email: user.email });
    return { token, user: safeUser(user) };
  },

  login: async ({ email, password }) => {
    if (!email || !password) {
      throw new AppError('email and password are required', 400);
    }
    const cleanEmail = email.trim().toLowerCase();
    const user = await UserModel.findByEmail(cleanEmail);
    if (!user) throw new AppError('Invalid credentials', 401);
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new AppError('Invalid credentials', 401);
    const token = signToken({ sub: user.id, email: user.email });
    return { token, user: safeUser(user) };
  },
};
