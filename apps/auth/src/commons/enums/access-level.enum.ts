import { ModuleKey, ModuleName } from "@prisma/client";

export enum AccessLevels {
    MANAGE_DASHBOARD = 'manage_dashboard',
    MANAGE_DEMANDS = 'manage_demands',
    READ_DEMANDS = 'read_demands',
    CREATE_USER = 'create_user',
    READ_USER = 'read_user',
    UPDATE_USER = 'update_user',
    DELETE_USER = 'delete_user',
    DISABLE_USER = 'disable_user',
    CREATE_ROLE_AND_PERMISSION = 'create_role_and_permission',
    UPDATE_ROLE_AND_PERMISSION = 'update_role_and_permission',
    DELETE_ROLE_AND_PERMISSION = 'delete_role_and_permission',
    MANAGE_ACTIVITY_LOGS = 'manage_activity_logs',
    MANAGE_REPORTS = 'manage_report',
    MANAGE_SETTINGS_AND_KV_PAIRS = 'manage_settings_and_kv_pairs',
    READ_SETTINGS_AND_KV_PAIRS = 'read_settings_and_kv_pairs',
    MANAGE_NOTIFICATIONS = 'manage_notifications',
    READ_NOTIFICATIONS = 'read_notifications',
    MANAGE_TRANSACTION = 'manage_transactions'
}

export const accessLevelsData = [
    {
        key: AccessLevels.MANAGE_DASHBOARD,
        name: "Gérer le tableau de bord",
        description: "L'utilisateur a un accès total sur le module dashboard",
        moduleKey: ModuleKey.DASBOARD_MANAGEMENT,
        moduleName: ModuleName.DASBOARD_MANAGEMENT
    },
    {
        key: AccessLevels.MANAGE_DEMANDS,
        name: "Gérer les demandes",
        description: "L'utilisateur peut accepter ou rejeter une demande",
        moduleKey: ModuleKey.DEMAND_MANAGEMENT,
        moduleName: ModuleName.DEMAND_MANAGEMENT
    },
    {
        key: AccessLevels.READ_DEMANDS,
        name: "Lire les informations des demandes",
        description: "L'utilisateur peut lire les informations des demandes",
        moduleKey: ModuleKey.DEMAND_MANAGEMENT,
        moduleName: ModuleName.DEMAND_MANAGEMENT
    },
    {
        key: AccessLevels.CREATE_USER,
        name: "Créer un utilisateur",
        description: "L'utilisateur peut ajouter un utilisteur",
        moduleKey: ModuleKey.USER_MANAGEMENT,
        moduleName: ModuleName.USER_MANAGEMENT
    },
    {
        key: AccessLevels.READ_USER,
        name: "Lire les informations des utilisateurs",
        description: "L'utilisateur peut lire les informations des utilisateurs",
        moduleKey: ModuleKey.USER_MANAGEMENT,
        moduleName: ModuleName.USER_MANAGEMENT
    },
    {
        key: AccessLevels.UPDATE_USER,
        name: "Mettre à jour un utilisateur",
        description: "L'utilisateur peut modifier les informations de l'utilisateur",
        moduleKey: ModuleKey.USER_MANAGEMENT,
        moduleName: ModuleName.USER_MANAGEMENT
    },
    {
        key: AccessLevels.DELETE_USER,
        name: "Supprimer un utilisateur",
        description: "L'utilisateur peut supprimer un utilisateur",
        moduleKey: ModuleKey.USER_MANAGEMENT,
        moduleName: ModuleName.USER_MANAGEMENT
    },
    {
        key: AccessLevels.DISABLE_USER,
        name: "Désactiver un utilisateur",
        description: "L'utilisateur peut désactiver un utilisateur",
        moduleKey: ModuleKey.USER_MANAGEMENT,
        moduleName: ModuleName.USER_MANAGEMENT
    },
    {
        key: AccessLevels.CREATE_ROLE_AND_PERMISSION,
        name: "Créer un rôle et des permissions",
        description: "L'utilisateur peut créer de nouvau rôles et permissions",
        moduleKey: ModuleKey.ROLE_AND_PERMISSION_MANAGEMENT,
        moduleName: ModuleName.ROLE_AND_PERMISSION_MANAGEMENT
    },
    {
        key: AccessLevels.UPDATE_ROLE_AND_PERMISSION,
        name: "Mettre à jour un rôle et des permissions",
        description: "L'utilisateur doit pouvoir modifier le nom d'un rôle, les permissions",
        moduleKey: ModuleKey.ROLE_AND_PERMISSION_MANAGEMENT,
        moduleName: ModuleName.ROLE_AND_PERMISSION_MANAGEMENT
    },
    {
        key: AccessLevels.DELETE_ROLE_AND_PERMISSION,
        name: "Supprimer un rôle et des permissions",
        description: "L'utilisateur peut supprimer des rôles et permissions",
        moduleKey: ModuleKey.ROLE_AND_PERMISSION_MANAGEMENT,
        moduleName: ModuleName.ROLE_AND_PERMISSION_MANAGEMENT
    },
    {
        key: AccessLevels.MANAGE_ACTIVITY_LOGS,
        name: "Gérer les journaux d'activité",
        description: "L'utilisateur a un accès total sur le module",
        moduleKey: ModuleKey.ACTIVITY_LOG_MANAGEMENT,
        moduleName: ModuleName.ACTIVITY_LOG_MANAGEMENT
    },
    {
        key: AccessLevels.MANAGE_REPORTS,
        name: "Gérer les rapports",
        description: "L'utilisateur a un accès total sur le module de gestion des rapports",
        moduleKey: ModuleKey.REPORT_MANAGEMENT,
        moduleName: ModuleName.REPORT_MANAGEMENT
    },
    {
        key: AccessLevels.MANAGE_SETTINGS_AND_KV_PAIRS,
        name: "Gérer les paramètres et paires clé-valeur",
        description: "L'utilisateur a un accès total sur le module des paramètres",
        moduleKey: ModuleKey.SETTING_AND_KV_PAIR_MANAGEMENT,
        moduleName: ModuleName.SETTING_AND_KV_PAIR_MANAGEMENT
    },
    {
        key: AccessLevels.READ_SETTINGS_AND_KV_PAIRS,
        name: "Lire les paramètres et paires clé-valeur",
        description: "L'utilisateur peut lire les paramètres et paires clé-valeur",
        moduleKey: ModuleKey.SETTING_AND_KV_PAIR_MANAGEMENT,
        moduleName: ModuleName.SETTING_AND_KV_PAIR_MANAGEMENT
    },
    {
        key: AccessLevels.MANAGE_NOTIFICATIONS,
        name: "Gérer les notifications",
        description: "L'utilisateur a un accès total sur le module des notifications",
        moduleKey: ModuleKey.NOTIFICATION_MANAGEMENT,
        moduleName: ModuleName.NOTIFICATION_MANAGEMENT
    },
    {
        key: AccessLevels.MANAGE_TRANSACTION,
        name: "Gérer les transactions",
        description: "L'utilisateur a un accès total sur le module des transactions",
        moduleKey: ModuleKey.TRANSACTION_MANAGEMENT,
        moduleName: ModuleName.TRANSACTION_MANAGEMENT
    }
]


export const ModuleNameTranslation = {
    [ModuleName.DASBOARD_MANAGEMENT]: "Tableau de bord",
    [ModuleName.DEMAND_MANAGEMENT]: "Gestion des demandes",
    [ModuleName.USER_MANAGEMENT]: "Gestion des utilisateurs",
    [ModuleName.ROLE_AND_PERMISSION_MANAGEMENT]: "Gestion des rôle et permissions",
    [ModuleName.ACTIVITY_LOG_MANAGEMENT]: "Journal des activités",
    [ModuleName.REPORT_MANAGEMENT]: "Gestion des rapports",
    [ModuleName.SETTING_AND_KV_PAIR_MANAGEMENT]: "Paramètres",
    [ModuleName.NOTIFICATION_MANAGEMENT]: "Gestion des notifications",
    [ModuleName.TRANSACTION_MANAGEMENT]: "Gestion des transactions"
};

export function getModuleNameTranslation(
    moduleName: ModuleName,
    fallback: string = 'Module'
): string {
    return ModuleNameTranslation[moduleName] || fallback;
}