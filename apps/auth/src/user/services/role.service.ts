import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { CreateRoleDto, RemoveAccessLevelFromRoleDto, UpdateRoleDto } from "../dtos/request.dto";
import { AccessLevelService } from "./access-level.service";
import { UserService } from "./user.service";
import { ERROR_MESSAGE_TRANSLATION, ERROR_MESSAGES } from "@lib/microservice-connector";
import { PrismaService } from "../../prisma/prisma.service";
import { accessLevelsData } from "../../commons/enums/access-level.enum";
import { ROLE_ENUM } from "../../commons/helpers/constants";
import { GetAccessLevelDto, GetRoleDto } from "../dtos/response.dto";
import { catchError, sluggify } from "../../commons/helpers/util.helper";

@Injectable()
export class RoleService {
    constructor(
        private readonly prismaService: PrismaService,
        private readonly accessLevelService: AccessLevelService,
        private readonly userService: UserService
    ) {
        this.createDefaultRoles()
    }

    async createDefaultRoles() {
        let appAccesslevels = accessLevelsData.map((item: any) => {
            item.internal = true;
            return item;
        });
        const appRoles = [
            { name: ROLE_ENUM.ADMIN, description: 'this is the admin role' },
            { name: ROLE_ENUM.SUPERADMIN, description: 'this is the supadmin role' },
        ]
        const dbAccessLevels: GetAccessLevelDto[] = [];
        for (let i = 0; i < appAccesslevels.length; i++) {
            let level = appAccesslevels[i];
            const [error, existingAccessLevel] = await catchError(this.accessLevelService.findOneByKey(level.key));
            if (existingAccessLevel) {
                continue;
            }
            const accessLevel = await this.accessLevelService.create(level);
            dbAccessLevels.push(accessLevel);
        }
        for (let i = 0; i < appRoles.length; i++) {
            let role = appRoles[i];
            try {
                const [error, existingRole] = await catchError(this.findOneByKey(await sluggify(`${role.name}`)));
                if (!existingRole) {
                    if (role.name.includes("admin")) {
                        const newRole = await this.create({
                            ...role,
                            accessLevels: dbAccessLevels.map(item => item.id)
                        })
                        
                        const [error, existingUser] = await catchError(this.userService.findOneByUsername("guru@sgat.ci"));

                        if (!existingUser) {
                            await this.userService.create({
                                firstname: "Guru",
                                lastname: "Guru",
                                email: "guru@sgat.ci",
                                password: "sgatguru123456789",
                                active: true,
                                role: newRole.id
                            }, {
                                mailing: false
                            })
                        }
                    } else {
                        await this.create({
                            ...role
                        })
                    }
                }
            } catch (error) {
                console.log(error);
            }

        }
    }

    async create(createRoleDto: CreateRoleDto): Promise<GetRoleDto> {
        const [_, role] = await catchError(this.findOneByName(createRoleDto.name));
        if (role) {
            throw new ConflictException({
                message: `Role with name ${createRoleDto.name} already exists`,
                code: ERROR_MESSAGES.ROLE_WITH_THAT_NAME_ALREADY_EXISTS,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.ROLE_WITH_THAT_NAME_ALREADY_EXISTS]
            });
        }
        const newRole = await this.prismaService.role.create({
            data: {
                name: createRoleDto.name,
                key: await sluggify(`${createRoleDto.name}`),
                description: createRoleDto.description,
                accessLevels: {
                    connect: createRoleDto.accessLevels?.map((accessLevel) => {
                        return {
                            id: accessLevel
                        }
                    })
                }
            }
        });
        return newRole;
    }

    async findAll(): Promise<GetRoleDto[]> {
        const roles = await this.prismaService.role.findMany({
            select: {
                id: true,
                name: true,
                internal: true,
                description: true,
                moduleKey: true,
                moduleName: true,
                accessLevels: {
                    select: {
                        id: true,
                        name: true,
                        description: true,
                        moduleKey: true,
                        moduleName: true
                    }
                },
                users: {
                    select: {
                        id: true
                    }
                }
            },
            where: {
                deletedAt: null
            },
        });
        for (const role of roles) {
            const userAccessLevels = role.accessLevels;
            const groupedAccessLevels = this.accessLevelService.groupAccessLevelsByModule(userAccessLevels);
            role.accessLevels = groupedAccessLevels;
        }
        return roles;
    }

    async findOneById(id: string) {
        const role = await this.prismaService.role.findUnique({
            where: {
                id: id,
                deletedAt: null
            },
            select: {
                id: true,
                name: true,
                internal: true,
                description: true,
                moduleKey: true,
                moduleName: true,
                accessLevels: {
                    select: {
                        id: true,
                        name: true,
                        description: true,
                        moduleKey: true,
                        moduleName: true
                    }
                },
                users: {
                    select: {
                        id: true
                    }
                }
            }
        });
        if (!role) {
            throw new NotFoundException({
                message: `Role with id ${id} not found`,
                code: ERROR_MESSAGES.ROLE_NOT_FOUND,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.ROLE_NOT_FOUND]
            });
        }
        const userAccessLevels = role.accessLevels;
        const groupedAccessLevels = this.accessLevelService.groupAccessLevelsByModule(userAccessLevels);
        role.accessLevels = groupedAccessLevels;
        return role;
    }

    async findOneByName(name: string): Promise<GetRoleDto> {
        const role = await this.prismaService.role.findFirst({
            where: {
                name: name,
                deletedAt: null
            },
            include: {
                accessLevels: true
            }
        });

        if (!role) {
            throw new NotFoundException({
                message: `Role with name ${name} not found`,
                code: ERROR_MESSAGES.ROLE_NOT_FOUND,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.ROLE_NOT_FOUND]
            });
        }

        return role;
    }

    async findOneByKey(key: string): Promise<GetRoleDto> {
        const role = await this.prismaService.role.findFirst({
            where: {
                key: key,
                deletedAt: null
            },
            include: {
                accessLevels: true
            }
        });

        if (!role) {
            throw new NotFoundException({
                message: `Role with key ${key} not found`,
                code: ERROR_MESSAGES.ROLE_NOT_FOUND,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.ROLE_NOT_FOUND]
            });
        }

        return role;
    }

    async update(id: string, updateRoleDto: UpdateRoleDto) {
        const role = await this.prismaService.role.findFirst({
            where: {
                id
            },
            include: {
                accessLevels: {
                    select: {
                        id: true
                    }
                }
            }
        });
        if (!role) {
            throw new NotFoundException({
                message: `Role with id ${id} has not been found`,
                code: ERROR_MESSAGES.ROLE_NOT_FOUND,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.ROLE_NOT_FOUND]
            });
        }
        const [_, existingRoleWithThisName] = await catchError(this.findOneByName(updateRoleDto.name));
        if (existingRoleWithThisName && existingRoleWithThisName.id !== id) {
            throw new ConflictException({
                message: `Role with name ${updateRoleDto.name} already exists. Choose another name`,
                code: ERROR_MESSAGES.ROLE_WITH_THAT_NAME_ALREADY_EXISTS,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.ROLE_WITH_THAT_NAME_ALREADY_EXISTS]
            });
        }
        const updatedRole = await this.prismaService.role.update({
            where: {
                id: id
            },
            data: {
                name: updateRoleDto.name,
                description: updateRoleDto.description,
                accessLevels: {
                    disconnect: role.accessLevels?.map(item => ({ id: item.id })),
                    connect: updateRoleDto.accessLevels?.map((accessLevel) => ({ id: accessLevel }))
                }
            }
        });
        return updatedRole;
    }

    async removeAccessLevelFromRole(params: RemoveAccessLevelFromRoleDto): Promise<GetRoleDto> {
        const { role, accessLevel } = params;

        const roleRecord = await this.prismaService.role.findUnique({
            where: {
                id: role
            },
        });

        if (!roleRecord) {
            throw new NotFoundException({
                message: `Role with id ${role} not found`,
                code: ERROR_MESSAGES.ROLE_NOT_FOUND,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.ROLE_NOT_FOUND]
            });
        }

        const accessLevelRecord = await this.prismaService.accessLevel.findUnique({
            where: {
                id: accessLevel
            },
        });

        if (!accessLevelRecord) {
            throw new NotFoundException({
                message: `Access level with id ${accessLevel} not found`,
                code: ERROR_MESSAGES.ACCESS_LEVEL_NOT_FOUND,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.ACCESS_LEVEL_NOT_FOUND]
            });
        }

        const updatedRole = await this.prismaService.role.update({
            where: {
                id: role
            },
            data: {
                accessLevels: {
                    disconnect: {
                        id: accessLevel
                    }
                }
            }
        });
        return updatedRole;
    }

    async delete(id: string, user: any): Promise<GetRoleDto> {
        const role = await this.findOneById(id);
        if (role.users.length > 0) {
            throw new ConflictException({
                message: `There are users linked to this role. Cannot delete it`,
                code: ERROR_MESSAGES.CANNOT_DELETE_ROLE_BECAUSE_SOME_USERS_ARE_USING_IT,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.CANNOT_DELETE_ROLE_BECAUSE_SOME_USERS_ARE_USING_IT]
            })
        }
        const deletedRole = await this.prismaService.role.update({
            where: {
                id: id
            },
            data: {
                deleted: true,
                deletedAt: new Date().toISOString(),
                deletedBy: user?.id
            }
        });
        return deletedRole;
    }
}