import { HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import { QueryLogsDto } from "./dto";
import { ERROR_MESSAGE_TRANSLATION, ERROR_MESSAGES } from "@opensi/anagem-microservices-connector";
import { exportDataToExcelFile, exportDataToPDF, formatDate } from "./utils";
import { PrismaService } from "../prisma/prisma.service";
import { UserService } from "../user/services/user.service";



@Injectable()
export class ActivityLogService {

    constructor(
        private readonly prisma: PrismaService,
        private readonly userService: UserService
    ) { }

    private logger: Logger = new Logger();

    async writeLogs(data: any) {
        await this.prisma.activityLog.create({
            data: {
                ...data
            }
        })
    }

    async queryLogs(params: QueryLogsDto) {
        let {
            logType,
            q,
            skip,
            take,
            startDate,
            endDate
        } = params
        skip = skip ? skip : 0;
        take = take ? take : 100
        const logs = await this.prisma.activityLog.findMany({
            select: {
                id: true,
                actionType: true,
                action: true,
                controller: true,
                controllerPath: true,
                domain: true,
                httpMethod: true,
                httpStatus: true,
                remoteIp: true,
                userIp: true,
                userAgent: true,
                username: true,
                createdAt: true,
                detail: true,
                entityName: true,
                userId: true,
                additionalInfo: true,
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                        role: {
                            select: {
                                id: true,
                                name: true
                            }
                        }
                    }
                }
            },
            where: {
                
                ...(logType ? {
                    actionType: {
                        notIn: [
                            'auth-internal',
                            'n/a'
                        ],
                        equals: logType
                    },
                } : {
                    actionType: {
                        notIn: [
                            'auth-internal',
                            'n/a'
                        ]
                    },
                }),
                ...(startDate ? {
                    createdAt: {
                        gte: startDate
                            ? new Date(startDate)
                            : undefined,
                        lte: endDate
                            ? new Date(endDate)
                            : undefined,
                    },
                } : {}),
                ...(q ? {
                    OR: [
                        {
                            controllerPath: { contains: q, mode: 'insensitive' },
                        },
                        {
                            domain: { contains: q, mode: 'insensitive' },
                        },
                        {
                            controller: { contains: q, mode: 'insensitive' },
                        },
                        {
                            handler: { contains: q, mode: 'insensitive' },
                        },
                        {
                            httpStatus: { contains: q, mode: 'insensitive' },
                        },
                        {
                            httpMethod: { contains: q, mode: 'insensitive' },
                        },
                        {
                            remoteIp: { contains: q, mode: 'insensitive' },
                        },
                        {
                            entityName: { contains: q, mode: 'insensitive' },
                        },
                        {
                            action: { contains: q, mode: 'insensitive' },
                        },
                        {
                            userAgent: { contains: q, mode: 'insensitive' },
                        },
                        {
                            username: { contains: q, mode: 'insensitive' },
                        },
                        {
                            user: {
                                email: { contains: q, mode: 'insensitive' },
                                firstName: { contains: q, mode: 'insensitive' },
                                lastName: { contains: q, mode: 'insensitive' },
                            }
                        },
                        {
                            userIp: { contains: q, mode: 'insensitive' },
                        },
                        {
                            additionalInfo: { contains: q, mode: 'insensitive' },
                        },
                        {
                            detail: { contains: q, mode: 'insensitive' },
                        },
                    ],
                } : {})
            },
            take: Number(take),
            skip: Number(skip),
            orderBy: {
                createdAt: 'desc'
            }
        });

        const total = await this.prisma.activityLog.count({
            where: {
                ...(logType ? {
                    actionType: {
                        notIn: [
                            'auth-internal',
                            'n/a'
                        ],
                        equals: logType
                    },
                } : {
                    actionType: {
                        notIn: [
                            'auth-internal',
                            'n/a'
                        ]
                    },
                }),
                ...(startDate ? {
                    createdAt: {
                        gte: startDate
                            ? new Date(startDate)
                            : undefined,
                        lte: endDate
                            ? new Date(endDate)
                            : undefined,
                    },
                } : {}),
                ...(q ? {
                    OR: [
                        {
                            controllerPath: { contains: q, mode: 'insensitive' },
                        },
                        {
                            domain: { contains: q, mode: 'insensitive' },
                        },
                        {
                            controller: { contains: q, mode: 'insensitive' },
                        },
                        {
                            handler: { contains: q, mode: 'insensitive' },
                        },
                        {
                            httpStatus: { contains: q, mode: 'insensitive' },
                        },
                        {
                            httpMethod: { contains: q, mode: 'insensitive' },
                        },
                        {
                            remoteIp: { contains: q, mode: 'insensitive' },
                        },
                        {
                            entityName: { contains: q, mode: 'insensitive' },
                        },
                        {
                            action: { contains: q, mode: 'insensitive' },
                        },
                        {
                            userAgent: { contains: q, mode: 'insensitive' },
                        },
                        {
                            username: { contains: q, mode: 'insensitive' },
                        },
                        {
                            userIp: { contains: q, mode: 'insensitive' },
                        },
                        {
                            additionalInfo: { contains: q, mode: 'insensitive' },
                        },
                        {
                            detail: { contains: q, mode: 'insensitive' },
                        },
                    ],
                } : {})
            },
        }) 

        return {
            data: logs,
            totalRecordsCount: total
        }
    }

    async getDataForExport(params: any) {
        const logs = await this.queryLogs(params);
        const formattedLogsData = logs.data.map((item: any) => {
            const logData = {
                date: formatDate(item.createdAt, 'Pp'),
                user: `${item.user?.firstName ?? ''} ${item.user?.lastName ?? ''}`,
                role: `${item.user?.role?.name ?? 'n/a'}`,
                userAgent: `${item.userAgent ?? 'n/a'}`,
                action: `${item.action}`
            };
            return logData;
        })
        return formattedLogsData;
    }

    async getLogsAsExcel(params: QueryLogsDto) {
        try {
            const filename = `Journaux des actions utilisateurs ${new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: '2-digit', day: '2-digit' })}`;
            const columns = [
                { key: 'date', header: 'Nom' },
                { key: 'user', header: 'Utilisateur' },
                { key: 'role', header: 'Rôle' },
                { key: 'userAgent', header: 'Client Utilisé' },
                { key: 'action', header: 'Activité' }
            ]
            const logsData = await this.getDataForExport(params);
            const excelFile = await exportDataToExcelFile({
                data: logsData,
                workSheetName: filename,
                worksheetColumns: columns,
                mutateData: (item: any) => {
                    return item;
                }
            });
            return excelFile;
        } catch (error) {
            if (error.response && error.status) {
                throw new HttpException({
                    message: error.response,
                    code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                    clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
                }, error.status);
            } else {
                console.log(error);
                throw new HttpException({
                    message: 'Internal server error',
                    code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                    clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
                }, HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }
    }

    async getLogsAsPDF(params: QueryLogsDto) {
        try {
            const filename = `Journaux des actions utilisateurs ${new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: '2-digit', day: '2-digit' })}`;
            const columns = [
                { key: 'date', header: 'Nom' },
                { key: 'user', header: 'Utilisateur' },
                { key: 'role', header: 'Rôle' },
                { key: 'userAgent', header: 'Client Utilisé' },
                { key: 'action', header: 'Activité' }
            ]
            const logsData = await this.getDataForExport(params);
            const pdfFile = await exportDataToPDF(logsData, columns, filename, 'Journal des activités');
            return pdfFile;
        } catch (error) {
            if (error.response && error.status) {
                throw new HttpException({
                    message: error.response,
                    code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                    clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
                }, error.status);
            } else {
                console.log(error);
                throw new HttpException({
                    message: 'Internal server error',
                    code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                    clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
                }, HttpStatus.INTERNAL_SERVER_ERROR);
            }
        }
    }

    async handleTriggerEvent(payload: { schema: string, table: string, operation: string, data: any }) {
        if (payload.table === 'ActivityLog' && payload.operation.toLowerCase() === 'insert') {
            const userId = payload.data.userId;
            if (!userId) {
                let user: any;
                const username = payload.data?.additionalContextData?.requestPayload?.email ?? payload.data?.additionalContextData?.requestPayload?.username;
                const otpParams = payload.data?.additionalContextData?.requestPayload?.otp ? payload.data?.additionalContextData?.requestPayload : undefined

                if (username) {
                    user = await this.userService.findOneByEmail(username);
                }

                if (otpParams) {
                    user = await this.userService.findOneByOtp({ createdAt: otpParams.createdAt });
                }

                const log = await this.prisma.activityLog.findFirst({
                    where: {
                        id: payload.data.id
                    }
                })

                if (!log) {
                    return;
                }

                const userData = {
                    id: user?.id,
                    firstName: user?.firstName,
                    lastName: user?.lastName,
                    email: user?.email,
                    role: {
                        id: user?.role?.id,
                        name: user?.role?.name,
                    },
                };

                await this.prisma.activityLog.update({
                    where: {
                        id: log.id
                    },
                    data: {
                        username: username,
                        userId: userData?.id,
                        additionalContextData: {
                            ...(log.additionalContextData as any),
                            user: userData
                        }
                    }
                })
            } else {
                const user = await this.userService.findOneByEmail(payload.data.username);

                const log = await this.prisma.activityLog.findFirst({
                    where: {
                        id: payload.data.id
                    }
                })

                if (!log) {
                    return;
                }

                const userData = {
                    id: user?.id,
                    firstName: user?.firstName,
                    lastName: user?.lastName,
                    email: user?.email,
                    role: {
                        id: user?.role?.id,
                        name: user?.role?.name,
                    },
                };

                await this.prisma.activityLog.update({
                    where: {
                        id: log.id
                    },
                    data: {
                        additionalContextData: {
                            ...(log.additionalContextData as any),
                            user: userData
                        }
                    }
                })
            }
        }
    }

}