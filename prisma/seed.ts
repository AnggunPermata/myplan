import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("password123", 12);

  const user = await prisma.user.upsert({
    where: { email: "demo@myplan.app" },
    update: {},
    create: {
      email: "demo@myplan.app",
      name: "Demo User",
      password,
      timezone: "Asia/Jakarta",
      reminderTime: "08:00",
      reminderOn: true,
    },
  });

  const plan = await prisma.plan.create({
    data: {
      userId: user.id,
      title: "Belajar Next.js",
      description: "Menguasai Next.js App Router dalam 30 hari",
      status: "ACTIVE",
    },
  });

  await prisma.task.createMany({
    data: [
      {
        planId: plan.id,
        title: "Baca dokumentasi routing",
        targetType: "CHECKBOX",
        targetValue: 1,
        currentValue: 1,
        weight: 1,
      },
      {
        planId: plan.id,
        title: "Buat 5 halaman",
        targetType: "NUMBER",
        targetValue: 5,
        currentValue: 2,
        weight: 2,
      },
      {
        planId: plan.id,
        title: "Progress kursus online",
        targetType: "PERCENT",
        targetValue: 100,
        currentValue: 40,
        weight: 3,
      },
    ],
  });

  await prisma.rewardRule.create({
    data: {
      planId: plan.id,
      thresholdPercent: 50,
      rewardText: "Nonton film favorit",
      scheduleType: "ON_THRESHOLD",
    },
  });

  await prisma.rewardRule.create({
    data: {
      planId: plan.id,
      thresholdPercent: 100,
      rewardText: "Beli kopi spesial + liburan sehari",
      scheduleType: "ON_THRESHOLD",
    },
  });

  console.log("Seed complete:", { user: user.email, plan: plan.title });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
