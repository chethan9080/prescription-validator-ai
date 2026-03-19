import { PrescriptionService } from '../services/prescriptionService.js';

export const PrescriptionController = {
  getAll: async (req, res, next) => {
    try {
      const data = await PrescriptionService.getAll(req.user.id);
      res.json({ status: 'success', data });
    } catch (err) {
      next(err);
    }
  },

  getById: async (req, res, next) => {
    try {
      const data = await PrescriptionService.getById(req.params.id, req.user.id);
      res.json({ status: 'success', data });
    } catch (err) {
      next(err);
    }
  },

  upload: async (req, res, next) => {
    try {
      const data = await PrescriptionService.upload(req.file, req.user.id);
      res.status(201).json({ status: 'success', data });
    } catch (err) {
      next(err);
    }
  },

  delete: async (req, res, next) => {
    try {
      await PrescriptionService.delete(req.params.id, req.user.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },

  reprocess: async (req, res, next) => {
    try {
      const data = await PrescriptionService.reprocess(req.params.id, req.user.id);
      res.json({ status: 'success', data });
    } catch (err) {
      next(err);
    }
  },
};
