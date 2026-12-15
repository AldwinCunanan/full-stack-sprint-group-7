//will have to added later.

import { prisma } from "../db/prisma.ts";

export const userRepo = {
  findOrCreate(clerkId: string) {
    return prisma.user.upsert({
      where: { clerkId },

      update: {},

      create: { clerkId }
    });
  }
};
