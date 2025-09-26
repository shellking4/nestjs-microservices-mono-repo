-- CreateEnum
CREATE TYPE "ModuleKey" AS ENUM ('dashboard_management', 'market_management', 'merchant_management', 'anagem_service_management', 'demand_management', 'royalty_management', 'broadcast_management', 'user_management', 'role_and_permission_management', 'activity_log_management', 'report_management', 'settings_and_kv_pairs_management');

-- CreateEnum
CREATE TYPE "ModuleName" AS ENUM ('Tableau de bord', 'Gestion des marchés', 'Gestion des marchands', 'Gestion des prestations', 'Gestion des demandes', 'Suivi des collectes de redevances', 'Distribution des avis', 'Gestion des utilisateurs', 'Gestion des rôle et permissions', 'activity_log_management', 'Gestion des rapports', 'Paramètres');

-- AlterTable
ALTER TABLE "AccessLevel" ADD COLUMN     "key" TEXT,
ADD COLUMN     "moduleKey" "ModuleKey",
ADD COLUMN     "moduleName" "ModuleName";

-- AlterTable
ALTER TABLE "Role" ADD COLUMN     "key" TEXT,
ADD COLUMN     "moduleKey" "ModuleKey",
ADD COLUMN     "moduleName" "ModuleName";
