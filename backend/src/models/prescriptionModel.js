import prisma from '../config/prisma.js';

export const PrescriptionModel = {
  findAll: (userId) =>
    prisma.prescription.findMany({
      where: userId ? { user_id: userId } : undefined,
      include: { medicines: true, validation_result: true },
      orderBy: { created_at: 'desc' },
    }),

  findById: (id) =>
    prisma.prescription.findUnique({
      where: { id },
      include: { medicines: true, validation_result: true },
    }),

  /**
   * Create a prescription and its parsed medicines atomically.
   */
  createWithMedicines: (prescriptionData, medicines = []) =>
    prisma.prescription.create({
      data: {
        ...prescriptionData,
        medicines: medicines.length
          ? { create: medicines }
          : undefined,
      },
      include: { medicines: true },
    }),

  create: (data) => prisma.prescription.create({ data }),

  update: (id, data) => prisma.prescription.update({ where: { id }, data }),

  deleteById: (id) => prisma.prescription.delete({ where: { id } }),
};
