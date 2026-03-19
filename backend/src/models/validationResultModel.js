import prisma from '../config/prisma.js';

export const ValidationResultModel = {
  findByPrescription: (prescriptionId) =>
    prisma.validationResult.findUnique({ where: { prescription_id: prescriptionId } }),

  upsert: (prescriptionId, data) =>
    prisma.validationResult.upsert({
      where: { prescription_id: prescriptionId },
      update: data,
      create: { prescription_id: prescriptionId, ...data },
    }),

  deleteByPrescription: (prescriptionId) =>
    prisma.validationResult.delete({ where: { prescription_id: prescriptionId } }),
};
