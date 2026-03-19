import bcrypt from 'bcryptjs';
import { UserModel } from '../models/userModel.js';
import { AppError } from '../middleware/errorHandler.js';

export const UserService = {
  getAll: () => UserModel.findAll(),

  getById: async (id) => {
    const user = await UserModel.findById(Number(id));
    if (!user) throw new AppError(`User ${id} not found`, 404);
    return user;
  },

  create: async ({ name, email, password }) => {
    if (!name || !email || !password) throw new AppError('name, email and password are required', 400);
    const existing = await UserModel.findByEmail(email);
    if (existing) throw new AppError('Email already in use', 409);
    const hashed = await bcrypt.hash(password, 10);
    return UserModel.create({ name, email, password: hashed });
  },

  update: async (id, data) => {
    await UserService.getById(id); // ensure exists
    if (data.password) data.password = await bcrypt.hash(data.password, 10);
    return UserModel.update(Number(id), data);
  },

  remove: async (id) => {
    await UserService.getById(id);
    return UserModel.deleteById(Number(id));
  },
};
