export const MicroservicesDescriptors = {
    CORE_SERVICE: {
        injectionToken: 'CORE_SERVICE',
        queueName: 'core-service-queue',
        servicePort: 3001,
    },
    AUTH_SERVICE: {
        injectionToken: 'USER_MANAGER_SERVICE',
        queueName: 'user-manager-service-queue',
        servicePort: 3010,
    },
};