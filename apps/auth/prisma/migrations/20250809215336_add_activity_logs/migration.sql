-- CreateTable
CREATE TABLE "ActivityLog" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "controllerPath" TEXT NOT NULL,
    "logLevel" TEXT,
    "controller" TEXT,
    "handler" TEXT,
    "status" TEXT,
    "httpStatus" TEXT,
    "httpMethod" TEXT,
    "userAgent" TEXT,
    "userIp" TEXT,
    "remoteIp" TEXT,
    "domain" TEXT,
    "entityName" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "actionType" TEXT NOT NULL,
    "detail" TEXT NOT NULL,
    "additionalInfo" TEXT,
    "additionalContextData" JSONB,
    "username" TEXT,
    "userId" UUID,
    "service" TEXT,

    CONSTRAINT "ActivityLog_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ActivityLog" ADD CONSTRAINT "ActivityLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
