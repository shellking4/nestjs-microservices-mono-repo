import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req, UseFilters, UseGuards } from '@nestjs/common';
import { UserService } from '../services/user.service';
import { AuthenticationService } from '../../auth/services/auth.service';
import { CreateUserDto, UpdateUserDto } from '../dtos/request.dto';
import { UserCreateResponseDto, UserDto } from '../dtos/response.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FetchPaginatedUsersDataDto } from '../../user/dtos/request.dto';
import { EventPattern, MessagePattern, Payload } from '@nestjs/microservices';
import { AppExceptionFilter } from '../../commons/helpers/exception-filter';
import { MailService } from '../../mail/mail.service';
import { Accessible, AccessLevelGuard, AccessLevels, AuditLog, AuthGuard, AuthUser, Levels } from '@lib/microservice-auth';
import { catchError } from '../../commons/helpers/util.helper';

@Controller('users')
@ApiTags('USER')
@UseFilters(AppExceptionFilter)
@UseGuards(AuthGuard)
@UseGuards(AccessLevelGuard)
export class UserController {
  constructor(
    public readonly userservice: UserService,
    public readonly authenticationservice: AuthenticationService,
    public readonly mailservice: MailService,
  ) { }

  @AuditLog({
    action: "Création de compte utilisateur",
    service: 'user-manager',
    actionType: 'create'
  })
  @Post('create')
  @MessagePattern({ cmd: 'create-user' })
  @ApiOperation({
    description:
      'Create a user account. The newly created account must be activated later on before it can authenticate in the system',
  })
  @AccessLevels([Levels.CREATE_USER])
  async createUser(
    @Body()
    @Payload()
    body: CreateUserDto
  ): Promise<UserCreateResponseDto> {
    const user = await this.userservice.create(body, { mailing: true });
    return user as any as UserCreateResponseDto;
  }

  @Get('')
  @Accessible()
  async getUsers(@Query() param: FetchPaginatedUsersDataDto, @AuthUser() user: any): Promise<UserDto[]> {
    return await this.userservice.findAll(param, user);
  }

  @Get(':id')
  async getUserById(@Param('id') id: string): Promise<UserDto> {
    return await this.userservice.findOneById(id);
  }

  @Get('disable/account/:id')
  @AccessLevels([Levels.DISABLE_USER])
  async disableAccount(@Param('id') userId: string, @AuthUser() user) {
    return await this.userservice.changeUserActiveStatus(
      userId,
      { status: false },
      user,
    );
  }

  @AuditLog({
    action: "Activation de compte utilisateur",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Get('enable/account/:id')
  @AccessLevels([Levels.DISABLE_USER])
  async enableAccount(@Param('id') userId: string, @AuthUser() user) {
    return await this.userservice.changeUserActiveStatus(
      userId,
      { status: true },
      user,
    );
  }

  @AuditLog({
    action: "Modification des informations d'un utilisateur",
    service: 'user-manager',
    actionType: 'update'
  })
  @Put('update/:id')
  @AccessLevels([Levels.UPDATE_USER])
  async updateUser(@Param('id') userId: string, @Body() body: UpdateUserDto) {
    return await this.userservice.updateUser(body, userId);
  }

  @AuditLog({
    action: "Suppression d'un utilisateur",
    service: 'user-manager',
    actionType: 'create'
  })
  @Delete('delete/:id')
  @AccessLevels([Levels.DELETE_USER])
  async deleteUser(@Param('id') userId: string, @Req() request: any) {
    return await this.userservice.delete(request, userId);
  }

  @MessagePattern({ cmd: 'get-users' })
  async findUsers() {
    const data = await this.userservice.findAllUsers();
    return data;
  }

  @MessagePattern({ cmd: 'get-users-and-search' })
  async findUsersAndSearch(@Payload() payload: FetchPaginatedUsersDataDto) {
    const users = await this.userservice.findAll(payload);
    return users.data;
  }

  @MessagePattern({ cmd: 'get-user' })
  async findUser(
    @Payload()
    payload: {
      id: string;
    },
  ) {
    const [error, user] = await catchError(this.userservice.findOneByIdRPC(payload.id));
    return user;
  }

  @MessagePattern({ cmd: 'get-user-by-email' })
  async findUserByEmail(
    @Payload()
    payload: {
      email: string;
    },
  ) {
    const [error, user] = await catchError(this.userservice.findOneByEmail(payload.email));
    return user;
  }

  @MessagePattern({ cmd: 'update-user' })
  async updateUserRPC(@Payload() payload: { userManagerId: string, body: UpdateUserDto }) {
    return await this.userservice.updateUser(payload.body, payload.userManagerId);
  }

  @EventPattern('increment-user-notifications-count')
  async incrementUserNotificationsCount(@Payload() payload: { id: string }) {
    return await this.userservice.incrementUserNotificationsCount(payload.id);
  }

  @EventPattern('reset-user-notifications-count')
  async resetUserNotificationsCount(@Payload() payload: { id: string }) {
    return await this.userservice.resetUserNotificationsCount(payload.id);
  }

}
