import { CreateAccessLevelDto, UpdateAccessLevelDto } from "./../dtos/request.dto";
import { AccessLevelService } from "../services/access-level.service";
import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { MessagePattern } from "@nestjs/microservices";
import { AccessLevelGuard, AccessLevels, AuditLog, AuthGuard, Levels } from "@lib/microservice-auth";

@Controller('access-levels')
@UseGuards(AuthGuard)
@UseGuards(AccessLevelGuard)
@ApiTags("USER / ACCESS LEVELS")
export class AccessLevelController {

    constructor(private readonly accessLevelService: AccessLevelService) { }

    @Get("")
    @AccessLevels([Levels.CREATE_ROLE_AND_PERMISSION])
    async findAll() {
        return await this.accessLevelService.findAll();
    }

    @Get(":id")
    @AccessLevels([Levels.CREATE_ROLE_AND_PERMISSION])
    async findOneById(@Param('id') id: string) {
        return await this.accessLevelService.findOneById(id);
    }

    @AuditLog({
        action: "Création de permission applicative",
        service: 'user-manager',
        actionType: 'create'
    })
    @AccessLevels([Levels.UPDATE_ROLE_AND_PERMISSION])
    @Post("create")
    async create(@Body() createAccessLevelDto: CreateAccessLevelDto) {
        return await this.accessLevelService.create(createAccessLevelDto);
    }

    @AuditLog({
        action: "Modfication des informations d'une permission applicative",
        service: 'user-manager',
        actionType: 'update'
    })
    @AccessLevels([Levels.UPDATE_ROLE_AND_PERMISSION])
    @Patch("update/:id")
    async update(@Param('id') id: string, updateAccessLevelDto: UpdateAccessLevelDto) {
        return await this.accessLevelService.update(id, updateAccessLevelDto);
    }

    @AuditLog({
        action: "Suppression d'une permission applicative",
        service: 'user-manager',
        actionType: 'delete'
    })
    @AccessLevels([Levels.DELETE_ROLE_AND_PERMISSION])
    @Delete("delete/:id")
    async delete(@Param('id') id: string) {
        return await this.accessLevelService.delete(id);
    }

    @MessagePattern({ cmd: 'get-access-levels' })
    async getAccessLevels() {
        return await this.accessLevelService.findAll();
    }

}