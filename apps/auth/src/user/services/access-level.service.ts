import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateAccessLevelDto, UpdateAccessLevelDto } from "../dtos/request.dto";
import * as _ from 'lodash';
import { ERROR_MESSAGE_TRANSLATION, ERROR_MESSAGES } from "@lib/microservice-connector";
import { PrismaService } from "../../prisma/prisma.service";
import { GetAccessLevelDto } from "../../commons/dtos/response.dto";
import { getModuleNameTranslation } from "../../commons/enums/access-level.enum";

@Injectable()
export class AccessLevelService {
    constructor(private readonly prismaService: PrismaService) {}

    async create(createAccessLevelDto: CreateAccessLevelDto): Promise<GetAccessLevelDto> {
        const newAccessLevel = await this.prismaService.accessLevel.create({
            data: {
                name: createAccessLevelDto.name,
                key: createAccessLevelDto.key,
                moduleKey: createAccessLevelDto.moduleKey,
                moduleName: createAccessLevelDto.moduleName,
                description: createAccessLevelDto.description,
                appRoute: createAccessLevelDto.appRoute,
                allowedAppRoutes: createAccessLevelDto.allowedAppRoutes,
                allowedApiRoutes: createAccessLevelDto.allowedApiRoutes,
                entities: createAccessLevelDto.entities,
                menuIconClass: createAccessLevelDto.menuIconClass,
                allowedActions: createAccessLevelDto.allowedActions,
                internal: createAccessLevelDto.internal,
                ...(createAccessLevelDto.role ? { role: { connect: { id: createAccessLevelDto.role } } } : {})
            }
        });
        return newAccessLevel;
    }

    async findAll(): Promise<any> {
        // group by moduleKey
        let accessLevels = await this.prismaService.accessLevel.findMany({
            where: {
                deletedAt: null
            },
        });
        let groupedAccessLevels = this.groupAccessLevelsByModule(accessLevels);
        let accessLevelsData = {
            data: groupedAccessLevels,
        }
        return accessLevelsData;
    }

    groupAccessLevelsByModule(accessLevels: any) {
        const groupedAccessLevels = _.groupBy(accessLevels, 'moduleKey');
        const result = [];
        for (const moduleKey in groupedAccessLevels) {
            const moduleName = groupedAccessLevels[moduleKey][0]?.moduleName;
            if (moduleName) {
                const moduleAccessLevels = groupedAccessLevels[moduleKey];
                result.push({
                    moduleKey: moduleKey,
                    moduleName: getModuleNameTranslation(moduleName),
                    accessLevels: moduleAccessLevels
                });
            }
        }
        return result;
    }

    async findOneById(id: string) {
        const accessLevel = await this.prismaService.accessLevel.findFirst({
            where: {
                id: id,
                deletedAt: null
            },
            include: {
                roles: true
            }
        });
        if (!accessLevel) {
            throw new NotFoundException({
                message: `Access level with id ${id} not found`,
                code: ERROR_MESSAGES.ACCESS_LEVEL_NOT_FOUND,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.ACCESS_LEVEL_NOT_FOUND]
            });
        }
        return accessLevel;
    }

    async findOneByName(name: string) {
        const accessLevel = await this.prismaService.accessLevel.findFirst({
            where: {
                name: name,
                deletedAt: null
            }
        });
        if (!accessLevel) {
            throw new NotFoundException({
                message: `Access level with name ${name} not found`,
                code: ERROR_MESSAGES.ACCESS_LEVEL_NOT_FOUND,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.ACCESS_LEVEL_NOT_FOUND]
            });
        }
        return accessLevel;
    }

    async findOneByKey(key: string) {
        const accessLevel = await this.prismaService.accessLevel.findFirst({
            where: {
                key: key,
                deletedAt: null
            }
        });
        if (!accessLevel) {
            throw new NotFoundException({
                message: `Access level with key ${key} not found`,
                code: ERROR_MESSAGES.ACCESS_LEVEL_NOT_FOUND,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.ACCESS_LEVEL_NOT_FOUND]
            });
        }
        return accessLevel;
    }

    async update(id: string, accessLevel: UpdateAccessLevelDto): Promise<GetAccessLevelDto> {
        const updatedAccessLevel = await this.prismaService.accessLevel.update({
            where: {
                id: id
            },
            data: {
                ...(accessLevel.name ? { name: accessLevel.name } : {}),
                ...(accessLevel.description ? { description: accessLevel.description } : {}),
                ...(accessLevel.appRoute ? { appRoute: accessLevel.appRoute } : {}),
                ...(accessLevel.allowedAppRoutes ? { allowedAppRoutes: accessLevel.allowedAppRoutes } : {}),
                ...(accessLevel.allowedApiRoutes ? { allowedApiRoutes: accessLevel.allowedApiRoutes } : {}),
                ...(accessLevel.entities ? { entities: accessLevel.entities } : {}),
                ...(accessLevel.allowedActions ? { allowedActions: accessLevel.allowedActions } : {}),
            }
        });
        return updatedAccessLevel;
    }

    async delete(accessLevelId: string): Promise<GetAccessLevelDto> {
        const accessLevel = await this.findOneById(accessLevelId);
        if (accessLevel.roles.length > 0) {
            throw new ConflictException({
                message: `Cannot delete this permission since its already linked to a role`,
                code: 'CAN_NOT_DELETE_ACCESS_LEVEL_BECAUSE_IT_IS_ALREADY_LINKED_TO_A_ROLE',
                clientMessage: 'La permission ne peut pas etre supprimée car elle est déjà liée à un rôle'
            })
        }
        const deletedAccessLevel = await this.prismaService.accessLevel.update({
            where: {
                id: accessLevelId
            },
            data: {
                deleted: true,
                deletedAt: new Date().toISOString(),
                deletedBy: accessLevel.deletedBy
            }
        });
        return deletedAccessLevel;
    }
}