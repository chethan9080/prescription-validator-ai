import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('password123', 10);

  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: { name: 'Demo User', email: 'demo@example.com', password },
  });

  const prescription = await prisma.prescription.create({
    data: {
      user_id: user.id,
      file_url: 'https://example.com/rx/sample.pdf',
      extracted_text: 'Amoxicillin 500mg twice daily for 7 days',
      medicines: {
        create: [
          { name: 'Amoxicillin', dosage: '500mg', frequency: 'twice daily', duration: '7 days' },
        ],
      },
      validation_result: {
        create: { risk_level: 'LOW', interaction_flags: [], tamper_flag: false },
      },
    },
  });

  console.log('Seeded:', { user, prescription });
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
