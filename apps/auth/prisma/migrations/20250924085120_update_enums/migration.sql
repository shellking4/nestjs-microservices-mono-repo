/*
  Warnings:

  - The values [market_management,merchant_management,anagem_service_management,demand_management,royalty_management,broadcast_management,agent_management,terminal_management] on the enum `ModuleKey` will be removed. If these variants are still used in the database, this will fail.
  - The values [Gestion des marchés,Gestion des marchands,Gestion des prestations,Suivi des collectes de redevances,Distribution des avis,Gestion des responsables de marché ou agents de collecte] on the enum `ModuleName` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "auth"."ModuleKey_new" AS ENUM ('dashboard_management', 'user_management', 'role_and_permission_management', 'activity_log_management', 'report_management', 'settings_and_kv_pairs_management', 'notification_management', 'transaction_management');
ALTER TABLE "auth"."Role" ALTER COLUMN "moduleKey" TYPE "auth"."ModuleKey_new" USING ("moduleKey"::text::"auth"."ModuleKey_new");
ALTER TABLE "auth"."AccessLevel" ALTER COLUMN "moduleKey" TYPE "auth"."ModuleKey_new" USING ("moduleKey"::text::"auth"."ModuleKey_new");
ALTER TYPE "auth"."ModuleKey" RENAME TO "ModuleKey_old";
ALTER TYPE "auth"."ModuleKey_new" RENAME TO "ModuleKey";
DROP TYPE "auth"."ModuleKey_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "auth"."ModuleName_new" AS ENUM ('Tableau de bord', 'Gestion des demandes', 'Gestion des utilisateurs', 'Gestion des terminaux', 'Gestion des rôle et permissions', 'Journal des activités', 'Gestion des rapports', 'Paramètres', 'Notifications', 'Gestion des transactions');
ALTER TABLE "auth"."Role" ALTER COLUMN "moduleName" TYPE "auth"."ModuleName_new" USING ("moduleName"::text::"auth"."ModuleName_new");
ALTER TABLE "auth"."AccessLevel" ALTER COLUMN "moduleName" TYPE "auth"."ModuleName_new" USING ("moduleName"::text::"auth"."ModuleName_new");
ALTER TYPE "auth"."ModuleName" RENAME TO "ModuleName_old";
ALTER TYPE "auth"."ModuleName_new" RENAME TO "ModuleName";
DROP TYPE "auth"."ModuleName_old";
COMMIT;
