-- AlterTable
ALTER TABLE "AccessLevel" ADD COLUMN     "allowedActions" JSONB,
ADD COLUMN     "allowedApiRoutes" JSONB,
ADD COLUMN     "allowedAppRoutes" JSONB,
ADD COLUMN     "appRoute" TEXT,
ADD COLUMN     "entities" JSONB,
ADD COLUMN     "menuIconClass" TEXT;
