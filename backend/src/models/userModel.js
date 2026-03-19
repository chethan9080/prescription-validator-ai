import prisma from '../config/prisma.js';

export const UserModel = {
  findAll: () =>
    prisma.user.findMany({ select: { id: true, name: true, email: true, created_at: true } }),

  findById: (id) =>
    prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, created_at: true },
    }),

  findByEmail: (email) => prisma.user.findUnique({ where: { email } }),

  create: (data) => prisma.user.create({ data }),

  update: (id, data) =>
    prisma.user.update({
      where: { id },
      data,
      select: { id: true, name: true, email: true, created_at: true },
    }),

  deleteById: (id) => prisma.user.delete({ where: { id } }),
};
