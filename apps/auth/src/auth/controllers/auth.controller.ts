import { Body, Controller, Get, Param, Post, Query, Req, Res, UnauthorizedException } from '@nestjs/common';
import { UserService } from '../../user/services/user.service';
import { AuthenticationService } from '../services/auth.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Accessible } from '../../commons/decorators/accessible.decorator';
import {
  AuthenticateUserDto,
  AuthenticateUserWithOtpDto,
  CheckOtpValidityDto,
  CreateUserDto,
  FirstResetPasswordDto,
  InAppResetPasswordDto,
  RequestPasswordResetLinkDto,
  RequestPasswordResetSmsOtpDto,
  ResetPasswordWithPhoneDto,
  ResetPasswordWithOtpDto,
  RequestPasswordResetEmailOtpDto,
  GetOtpDto,
  AuthenticateUserWithGouvAdDto,
  ResetPasswordDto,
} from '../../user/dtos/request.dto';
import {
  OTPRequestResponseDto,
  UserCreateResponseDto,
  UserDto,
} from '../../user/dtos/response.dto';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { Response } from 'express'
import { AuditLog, AuthUser } from '@lib/microservice-auth';
import { ConfigService } from '@nestjs/config';
import { ConnectorService } from '@lib/microservice-connector';
import { MailService } from '../../mail/mail.service';

@Controller('auth')
@ApiTags('AUTH')
export class AuthController {
  constructor(
    public readonly userservice: UserService,
    public readonly authenticationservice: AuthenticationService,
    public readonly mailservice: MailService,
    private readonly configService: ConfigService,
    private readonly connectorService: ConnectorService
  ) { }

  @AuditLog({
    action: "Création de compte utilisateur",
    service: 'user-manager',
    actionType: 'create'
  })
  @Post('signup')
  @ApiOperation({
    description:
      'Create a user account. The newly created account must be activated later before it can authenticate in the system',
  })
  @Accessible()
  async signup(@Body() body: CreateUserDto): Promise<UserCreateResponseDto> {
    const user = await this.userservice.create(body, { mailing: true, active: true });
    return user as any as UserCreateResponseDto;
  }

  @AuditLog({
    action: "Renvoi des identifiants de connexion initiaux",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Get('resend-initial-access/:email')
  @ApiOperation({
    description:
      'Resend user initial credentials by mail'
  })
  @Accessible()
  async resendCredentials(@Param('email') email: string): Promise<any> {
    return await this.userservice.resendUserAccess(email);
  }

  @AuditLog({
    action: "Récupération de code OTP",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Post('get/otp')
  @ApiOperation({
    description: `Request an otp for login`,
  })
  @Accessible()
  async requestOtp(@Body() body: GetOtpDto) {
    return await this.authenticationservice.requestOtp(body);
  }

  @AuditLog({
    action: "Récupération de code OTP",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Post('get/login/otp')
  @ApiOperation({
    description: `Get an otp for login`,
  })
  @Accessible()
  async requestAuthOtp(@Body() body: AuthenticateUserDto) {
    return await this.authenticationservice.requestAuthOtp(body);
  }

  @AuditLog({
    action: "Connexion à la plateforme",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Post('signin')
  @ApiOperation({
    description: `Authenticate a user. The endpoint returns a response containing accessToken, tokenExpiresIn, and user`,
  })
  @Accessible()
  async signin(
    @Body() body: AuthenticateUserDto,
    @Query() query: any,
    @Res() response: Response
  ) {
    const loginResponse = await this.authenticationservice.login(body);
    if (query.redirect_url) {
      response.cookie('app_life', loginResponse.accessToken, {
        maxAge: this.authenticationservice.jwtTokenExpiresIn * 1000,
        secure: true
      });
      return response.redirect(`${query.redirect_url}`);
    }
    return response.json(loginResponse);
  }

  @AuditLog({
    action: "Connexion à la plateforme",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Post('signin/otp')
  @ApiOperation({
    description: `Authenticate a user with previously generated OTP code. The endpoint returns a response containing accessToken, tokenExpiresIn, and user`,
  })
  @Accessible()
  async signinWithOtp(@Body() body: AuthenticateUserWithOtpDto) {
    return await this.authenticationservice.loginWithOtp(body);
  }

  @AuditLog({
    action: "Demande d'OTP de changement de mot de passe via mail",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Post('password/reset/request/otp/email')
  @ApiOperation({
    description: `Request password reset otp code. The endpoint creates the OTP code and sends it to the specified email if it does exist in the system`,
  })
  @Accessible()
  async requestPwdResetEmailOtp(
    @Body() body: RequestPasswordResetEmailOtpDto,
  ): Promise<OTPRequestResponseDto> {
    return await this.authenticationservice.requestPwdResetEmailOtp(body);
  }

  @AuditLog({
    action: "Demande d'OTP de changement de mot de passe via sms",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Post('password/reset/request/sms/otp')
  @ApiOperation({
    description: `Request password reset otp code. The endpoint creates the OTP code and sends it to the specified phone number if it does exist in the system`,
  })
  @Accessible()
  async requestPwdResetSmsOtp(
    @Body() body: RequestPasswordResetSmsOtpDto,
  ): Promise<OTPRequestResponseDto> {
    return await this.authenticationservice.requestPwdResetSmsOtp(body);
  }

  @AuditLog({
    action: "Changement de mot de mot de passe",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Post('reset/password/with/otp')
  @ApiOperation({
    description: `Reset password by using the reset password OTP code. The endpoint update the user password and return basic user info. Returns 400 in case of error`,
  })
  @Accessible()
  async resetPasswordWithOtp(
    @Body() body: ResetPasswordWithOtpDto,
  ): Promise<UserDto> {
    return await this.authenticationservice.resetPasswordWithOtp(body);
  }

  @AuditLog({
    action: "Vérifification de code d'OTP",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Post('verify/otp')
  @ApiOperation({
    description: `Check the validity of an OTP code. Returns 400 in case of invalidity`,
  })
  @Accessible()
  async checkOtpValidity(
    @Body() body: CheckOtpValidityDto
  ): Promise<UserDto> {
    return await this.authenticationservice.checkOtpValidity(body);
  }

  @AuditLog({
    action: "Déconnexion",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Get('signout')
  @ApiOperation({
    description: `logout a given user`,
  })
  async logout(@Req() request: any) {
    return await this.authenticationservice.logout(request);
  }

  @Get('me')
  @ApiOperation({
    description: `Get user inforrmation`,
  })
  async getUserInfo(@Req() request: any) {
    return request.user;
  }

  @AuditLog({
    action: "Demande de lien de changement de mot de passe",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Post('password/reset/request/link')
  @ApiOperation({
    description: `Request password reset link. The endpoint creates a password reset token internally with an expiration date then constructs a link with the token and frontendUrl attribute. The link is then emailed to user`,
  })
  @Accessible()
  async requestPasswordReset(
    @Body() body: RequestPasswordResetLinkDto,
    @Req() request: any,
  ) {
    return await this.userservice.requestPwdResetLink(body, request);
  }

  @AuditLog({
    action: "Changement de mot de mot de passe",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Post('password/reset/email')
  @ApiOperation({
    description: `Reset password using email and new password`,
  })
  @Accessible()
  async resetPassword(
    @Body() body: FirstResetPasswordDto,
  ): Promise<UserCreateResponseDto> {
    return await this.userservice.resetPasswordSimple(body);
  }

  @AuditLog({
    action: "Changement de mot de mot de passe",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Post('password/reset')
  @ApiOperation({
    description: `Reset password using email and new password`,
  })
  @Accessible()
  async resetPasswordWithEmailAndNewPassword(
    @Body() body: FirstResetPasswordDto,
  ): Promise<UserCreateResponseDto> {
    return await this.userservice.resetPasswordSimple(body);
  }

  @AuditLog({
    action: "Changement de mot de mot de passe",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Post('password/reset/token')
  @ApiOperation({
    description: `Reset password using email and password reset token. The endpoint checks the validity of the token submitted then resets the user password then returns user basic informations`,
  })
  @Accessible()
  async resetPasswordWithToken(@Body() body: ResetPasswordDto) {
    return await this.userservice.resetPasswordWithToken(body);
  }

  @AuditLog({
    action: "Changement de mot de mot de passe",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Post('password/reset/with/phone')
  @ApiOperation({
    description: `Reset password using phone number. The endpoint reset the user password and returns user basic informations`,
  })
  @Accessible()
  async resetPasswordWithPhone(@Body() body: ResetPasswordWithPhoneDto) {
    return await this.userservice.resetPasswordWithPhone(body);
  }

  @AuditLog({
    action: "Changement de mot de mot de passe",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Post('password/reset/in-app')
  @ApiOperation({
    description: `Reset password in app. Client must submit user email, current password and new password. The endpoint returns user basic informations`,
  })
  @Accessible()
  async inAppResetPassword(
    @Body() body: InAppResetPasswordDto,
  ): Promise<UserCreateResponseDto> {
    return await this.userservice.inAppResetPassword(body);
  }

  @AuditLog({
    action: "Changement de mot de mot de passe à la première connexion",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Post('password/reset/first/login/email')
  async resetPasswordOnFirstLoginUsingEmail(
    @Body() body: FirstResetPasswordDto,
    @AuthUser() user: any
  ) {
    return await this.userservice.resetPasswordOnFirstLogin(body, user);
  }

  @AuditLog({
    action: "Changement de mot de mot de passe à la première connexion",
    service: 'user-manager',
    actionType: 'auth'
  })
  @Post('password/reset/first/login')
  async resetPasswordOnFirstLoginUsingOtp(
    @Body() body: ResetPasswordWithPhoneDto,
    @AuthUser() user: any
  ) {
    return await this.userservice.resetPasswordOnFirstLoginUsingOtp(body, user);
  }

  @AuditLog({
    action: "Authentification des appels microservices via le API Gateway Kong",
    service: 'user-manager',
    actionType: 'auth-internal'
  })
  @Post('validate-iam-policies')
  @ApiOperation({
    description: `Validate user identity and access`,
  })
  @Accessible()
  async validateIAMPolicies(@Body() body: any) {
    const { token, requestPath } = body;
    const { valid, user } = await this.authenticationservice.validateIdentityAndAccess(token, requestPath);
    if (!valid) {
      throw new UnauthorizedException({
        message: 'Unauthorized',
        code: 'UNAUTHORIZED',
        clientMessage: 'Non autorisé'
      });
    }
    return {
      valid: true,
      user,
    };
  }

  @MessagePattern({ cmd: 'validate-iam-policies' })
  async handleValidateIAMPolicies(@Payload() payload: any) {
    const { token, requiredAccessLevels, checkStrategy } = payload;
    return await this.authenticationservice.validateIAMPolicy(token, requiredAccessLevels, checkStrategy);
  }
  
}
