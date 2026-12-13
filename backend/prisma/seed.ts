import "dotenv/config";

import { prisma } from "../src/config/prisma.js";
import { registrationPasswordSchema } from "../src/modules/auth/auth.validator.js";
import { hashPassword } from "../src/modules/auth/auth.utils.js";

async function seedAdmin() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error(
      "ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD are required",
    );
  }

  const passwordValidation = registrationPasswordSchema.safeParse(password);
  if (!passwordValidation.success) {
    throw new Error(
      "ADMIN_PASSWORD must meet the registration password requirements",
    );
  }

  const passwordHash = await hashPassword(password);
  await prisma.user.upsert({
    where: { email },
    update: { role: "ADMIN", passwordHash },
    create: {
      name,
      email,
      role: "ADMIN",
      passwordHash,
    },
  });
}

seedAdmin()
  .catch((error: unknown) => {
    console.error("Could not seed the administrator account", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
