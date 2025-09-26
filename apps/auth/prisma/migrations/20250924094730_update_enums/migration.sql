/*
  Warnings:

  - The values [Gestion des terminaux] on the enum `ModuleName` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "auth"."ModuleName_new" AS ENUM ('Tableau de bord', 'Gestion des demandes', 'Gestion des utilisateurs', 'Gestion des rôle et permissions', 'Journal des activités', 'Gestion des rapports', 'Paramètres', 'Notifications', 'Gestion des transactions');
ALTER TABLE "auth"."Role" ALTER COLUMN "moduleName" TYPE "auth"."ModuleName_new" USING ("moduleName"::text::"auth"."ModuleName_new");
ALTER TABLE "auth"."AccessLevel" ALTER COLUMN "moduleName" TYPE "auth"."ModuleName_new" USING ("moduleName"::text::"auth"."ModuleName_new");
ALTER TYPE "auth"."ModuleName" RENAME TO "ModuleName_old";
ALTER TYPE "auth"."ModuleName_new" RENAME TO "ModuleName";
DROP TYPE "auth"."ModuleName_old";
COMMIT;
