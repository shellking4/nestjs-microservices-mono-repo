/*
  Warnings:

  - The values [activity_log_management] on the enum `ModuleName` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ModuleName_new" AS ENUM ('Tableau de bord', 'Gestion des marchés', 'Gestion des marchands', 'Gestion des prestations', 'Gestion des demandes', 'Suivi des collectes de redevances', 'Distribution des avis', 'Gestion des utilisateurs', 'Gestion des rôle et permissions', 'Journal des activités', 'Gestion des rapports', 'Paramètres');
ALTER TABLE "Role" ALTER COLUMN "moduleName" TYPE "ModuleName_new" USING ("moduleName"::text::"ModuleName_new");
ALTER TABLE "AccessLevel" ALTER COLUMN "moduleName" TYPE "ModuleName_new" USING ("moduleName"::text::"ModuleName_new");
ALTER TYPE "ModuleName" RENAME TO "ModuleName_old";
ALTER TYPE "ModuleName_new" RENAME TO "ModuleName";
DROP TYPE "ModuleName_old";
COMMIT;
