import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CreateRoleDto, RemoveAccessLevelFromRoleDto, UpdateRoleDto } from "../dtos/request.dto";
import { RoleService } from "../services/role.service";
import { MessagePattern } from "@nestjs/microservices";
import { AccessLevelGuard, AccessLevels, AuditLog, AuthGuard, AuthUser, Levels } from "@lib/microservice-auth";

@Controller('roles')
@ApiTags("USER / ROLES")
@UseGuards(AuthGuard)
@UseGuards(AccessLevelGuard)
export class RoleController {

    constructor(
        private readonly roleService: RoleService
    ) {}

    @AuditLog({
        action: "Création de rôle applicatif",
        service: 'user-manager',
        actionType: 'create'
    })
    @Post("create")
    @AccessLevels([Levels.CREATE_ROLE_AND_PERMISSION])
    async createRole(@Body() body: CreateRoleDto) {
        return await this.roleService.create(body);
    }

    @Get("")
    @AccessLevels([Levels.CREATE_ROLE_AND_PERMISSION])
    async getRoles() {
        return await this.roleService.findAll();
    }

    @Get(':id')
    @AccessLevels([Levels.CREATE_ROLE_AND_PERMISSION])
    async getRoleById(@Param('id') id: string) {
        return await this.roleService.findOneById(id);
    }

    @AuditLog({
        action: "Modification des informations d'un rôle applicatif",
        service: 'user-manager',
        actionType: 'update'
    })
    @AccessLevels([Levels.UPDATE_ROLE_AND_PERMISSION])
    @Patch('update/:id')
    async updateRoleById(@Param('id') id: string, @Body() body: UpdateRoleDto) {
        return await this.roleService.update(id, body);
    }

    @AuditLog({
        action: "Retrait d'une permission d'un rôle applicatif",
        service: 'user-manager',
        actionType: 'delete'
    })
    @Post('remove-access-level-from-role')
    @AccessLevels([Levels.UPDATE_ROLE_AND_PERMISSION])
    async removeAccessLevelFromRole(@Body() body: RemoveAccessLevelFromRoleDto) {
        return await this.roleService.removeAccessLevelFromRole(body);
    }

    @AuditLog({
        action: "Suppression d'un rôle applicatif",
        service: 'user-manager',
        actionType: 'delete'
    })
    @AccessLevels([Levels.DELETE_ROLE_AND_PERMISSION])
    @Delete('delete/:id')
    async deleteRoleById(@Param('id') id: string, @AuthUser() user?: any) {
        return await this.roleService.delete(id, user);
    }

    @MessagePattern({ cmd: 'get-roles' })
    async getRolesRecords() {
        return await this.roleService.findAll();
    }
    
}