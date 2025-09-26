import { SetMetadata } from "@nestjs/common";

export const AUDIT_LOG_DATA = 'AUDIT_LOG_DATA';

export const AuditLog = (value?: {
    entityName?: string,
    action?: string,
    actionType?: string,
    comment?: string,
    service?: string
}) => SetMetadata(AUDIT_LOG_DATA, value);