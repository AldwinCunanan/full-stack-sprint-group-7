-- AlterTable
ALTER TABLE "Race" ADD COLUMN "createdById" INTEGER;

-- AddForeignKey
ALTER TABLE "Race" ADD CONSTRAINT "Race_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
