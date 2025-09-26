-- AlterTable
ALTER TABLE "_AccessLevelToRole" ADD CONSTRAINT "_AccessLevelToRole_AB_pkey" PRIMARY KEY ("A", "B");

-- DropIndex
DROP INDEX "_AccessLevelToRole_AB_unique";
