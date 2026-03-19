import { UserService } from '../services/userService.js';

export const UserController = {
  getAll: async (req, res, next) => {
    try {
      res.json({ status: 'success', data: await UserService.getAll() });
    } catch (err) {
      next(err);
    }
  },

  getById: async (req, res, next) => {
    try {
      res.json({ status: 'success', data: await UserService.getById(req.params.id) });
    } catch (err) {
      next(err);
    }
  },

  create: async (req, res, next) => {
    try {
      const user = await UserService.create(req.body);
      res.status(201).json({ status: 'success', data: user });
    } catch (err) {
      next(err);
    }
  },

  remove: async (req, res, next) => {
    try {
      await UserService.remove(req.params.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
};
