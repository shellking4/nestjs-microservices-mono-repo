-- AlterTable
ALTER TABLE "AccessLevel" ADD COLUMN     "internal" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Role" ADD COLUMN     "internal" BOOLEAN NOT NULL DEFAULT false;
