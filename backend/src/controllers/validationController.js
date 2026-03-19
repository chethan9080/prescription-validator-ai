import { ValidationService } from '../services/validationService.js';
import { PrescriptionService } from '../services/prescriptionService.js';

export const ValidationController = {
  validate: async (req, res, next) => {
    try {
      await PrescriptionService.getById(req.params.id, req.user.id);
      const data = await ValidationService.validate(Number(req.params.id));
      res.json({ status: 'success', data });
    } catch (err) {
      next(err);
    }
  },

  getResult: async (req, res, next) => {
    try {
      await PrescriptionService.getById(req.params.id, req.user.id);
      const data = await ValidationService.getByPrescription(Number(req.params.id));
      res.json({ status: 'success', data });
    } catch (err) {
      next(err);
    }
  },

  getFullResult: async (req, res, next) => {
    try {
      const data = await ValidationService.getFullResult(Number(req.params.id), req.user.id);
      res.json({ status: 'success', data });
    } catch (err) {
      next(err);
    }
  },

  inferConditions: async (req, res, next) => {
    try {
      const data = await ValidationService.inferConditions(Number(req.params.id), req.user.id);
      res.json({ status: 'success', data });
    } catch (err) {
      next(err);
    }
  },
};
