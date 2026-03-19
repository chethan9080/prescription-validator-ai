import { AuthService } from '../services/authService.js';

export const AuthController = {
  signup: async (req, res, next) => {
    try {
      const result = await AuthService.signup(req.body);
      res.status(201).json({ status: 'success', data: result });
    } catch (err) {
      next(err);
    }
  },

  login: async (req, res, next) => {
    try {
      const result = await AuthService.login(req.body);
      res.json({ status: 'success', data: result });
    } catch (err) {
      next(err);
    }
  },

  me: (req, res) => {
    res.json({ status: 'success', data: req.user });
  },
};
