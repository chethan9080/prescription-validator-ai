import prisma from '../config/prisma.js';

export const MedicineModel = {
  findByPrescription: (prescriptionId) =>
    prisma.medicine.findMany({ where: { prescription_id: prescriptionId } }),

  findById: (id) => prisma.medicine.findUnique({ where: { id } }),

  createMany: (medicines) => prisma.medicine.createMany({ data: medicines }),

  create: (data) => prisma.medicine.create({ data }),

  update: (id, data) => prisma.medicine.update({ where: { id }, data }),

  deleteById: (id) => prisma.medicine.delete({ where: { id } }),

  deleteByPrescription: (prescriptionId) =>
    prisma.medicine.deleteMany({ where: { prescription_id: prescriptionId } }),
};
