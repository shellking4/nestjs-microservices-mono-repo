-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ENABLED', 'DISABLED', 'PENDING');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "agentId" TEXT,
ADD COLUMN     "lastLogin" TEXT,
ADD COLUMN     "npi" TEXT,
ADD COLUMN     "profilePicture" TEXT,
ADD COLUMN     "status" "UserStatus" NOT NULL DEFAULT 'PENDING';
