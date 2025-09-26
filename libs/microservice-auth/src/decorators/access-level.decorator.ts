import { SetMetadata } from '@nestjs/common';

export const ACCESS_LEVELS = 'ACCESS_LEVELS';

export const CHECK_ALL_KEY = 'CHECK_ALL';

export enum AccessLevelsCheckStrategy {
    ALL = 'ALL',
    ANY = 'ANY'
}

export const AccessLevels = (accessLevels: string[], strategy: AccessLevelsCheckStrategy = AccessLevelsCheckStrategy.ALL) => {
    return (target: any, propertyKey?: string, descriptor?: PropertyDescriptor) => {
        SetMetadata(ACCESS_LEVELS, accessLevels)(target, propertyKey, descriptor);
        SetMetadata(CHECK_ALL_KEY, strategy === AccessLevelsCheckStrategy.ALL)(target, propertyKey, descriptor);
    };
};

export enum Levels {
    MANAGE_DASHBOARD = 'manage_dashboard',
    CREATE_MARKET = 'create_market',
    UPDATE_MARKET = 'update_market',
    DELETE_MARKET = 'delete_market',
    READ_MARKET = 'read_market',
    VIEW_MARKET_MAP = 'view_market_map',
    CREATE_MERCHANT = 'create_merchant',
    READ_MERCHANT = 'read_merchant',
    UPDATE_MERCHANT = 'update_merchant',
    REMOVE_MERCHANT_FROM_STAND = 'remove_merchant_from_stand',
    MOVE_MERCHANT_TO_STAND = 'move_merchant_to_stand',
    ATTRIBUTE_STAND_TO_MERCHANT = 'attribute_stand_to_merchant',
    CASHOUT_MERCHANT = 'cashout_merchant',
    CREATE_ANAGEM_SERVICE = 'create_anagem_service',
    READ_ANAGEM_SERVICE = 'read_anagem_service',
    UPDATE_ANAGEM_SERVICE = 'update_anagem_service',
    DELETE_ANAGEM_SERVICE = 'delete_anagem_service',
    SUBSCRIBRE_MERCHANT_TO_SERVICE = 'subscribe_merchant_to_service',
    UNSUBSCRIBE_MERCHANT_FROM_SERVICE = 'unsubscribe_merchant_from_service',
    MANAGE_DEMANDS = 'manage_demands',
    READ_DEMANDS = 'read_demands',
    MANAGE_ROYALTIES = 'manage_royalties',
    READ_ROYALTIES = 'read_royalties',
    MANAGE_BROADCASTS = 'manage_broadcasts',
    READ_BROADCASTS = 'read_broadcasts',
    CREATE_USER = 'create_user',
    READ_USER = 'read_user',
    UPDATE_USER = 'update_user',
    DELETE_USER = 'delete_user',
    DISABLE_USER = 'disable_user',
    CREATE_AGENT = 'create_agent',
    READ_AGENT = 'read_agent',
    UPDATE_AGENT = 'update_agent',
    DELETE_AGENT = 'delete_agent',
    DISABLE_AGENT = 'disable_agent',
    CREATE_TERMINAL = 'create_terminal',
    READ_TERMINAL = 'read_terminal',
    UPDATE_TERMINAL = 'update_terminal',
    DELETE_TERMINAL = 'delete_terminal',
    DISABLE_TERMINAL = 'disable_terminal',
    CREATE_ROLE_AND_PERMISSION = 'create_role_and_permission',
    UPDATE_ROLE_AND_PERMISSION = 'update_role_and_permission',
    DELETE_ROLE_AND_PERMISSION = 'delete_role_and_permission',
    MANAGE_ACTIVITY_LOGS = 'manage_activity_logs',
    DOWNLOAD_FINANCIAL_PERF_REPORT = 'download_financial_perf_report',
    DOWNLOAD_OPERATIONAL_PERF_REPORT = 'download_operational_perf_report',
    DOWNLOAD_BASE_INDICATORS_REPORT = 'download_base_indicators_report',
    MANAGE_REPORTS = 'manage_report',
    MANAGE_SETTINGS_AND_KV_PAIRS = 'manage_settings_and_kv_pairs',
    READ_SETTINGS_AND_KV_PAIRS = 'read_settings_and_kv_pairs',
    MANAGE_NOTIFICATIONS = 'manage_notifications',
    READ_NOTIFICATIONS = 'read_notifications'
}