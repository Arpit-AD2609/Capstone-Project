import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Seeds exactly one demo Student — the one mockAuthMiddleware attaches to
// every request while real authentication (AUTH-001..013) doesn't exist yet.
// Deliberately left with only the fields a brand-new signup would have, so
// the onboarding flow and the dashboard's empty/new-user states (PART 5 of
// the implementation brief) are exercised for real rather than skipped by
// pre-filled fixture data.
async function main() {
  const email = process.env.MOCK_STUDENT_EMAIL ?? "roshan.demo@placivo.dev";

  const student = await prisma.student.upsert({
    where: { email },
    update: {},
    create: {
      email,
      fullName: "Roshan Shaikh",
    },
  });

  console.log(`Seeded demo student: ${student.id} (${student.email})`);

  const adminEmail = process.env.MOCK_ADMIN_EMAIL ?? "tp-admin.demo@placivo.dev";

  const admin = await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      fullName: "T&P Admin",
    },
  });

  console.log(`Seeded demo admin: ${admin.id} (${admin.email})`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
