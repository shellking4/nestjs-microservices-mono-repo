import {
    BadRequestException,
    forwardRef,
    Inject,
    Injectable,
    Logger,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../../user/services/user.service';
import { SmsService } from '../../sms/sms.service';
import {
    catchError,
    codeIsInvalid,
    compareHash,
    waitFor,
    hashString,
} from '../../commons/helpers/util.helper';
import {
    OTPRequestResponseDto,
    SigninResponseDto,
    UserDto,
} from '../../user/dtos/response.dto';
import {
    AuthenticateUserDto,
    AuthenticateUserWithOtpDto,
    CheckOtpValidityDto,
    RequestPasswordResetSmsOtpDto,
    ResetPasswordWithOtpDto,
    RequestPasswordResetEmailOtpDto,
    GetOtpDto,
    AuthenticateUserWithGouvAdDto,
} from '../../user/dtos/request.dto';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom, catchError as rxjsCatchError } from 'rxjs';
import { OnGatewayInit, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { RoleService } from '../../user/services/role.service';
import * as jwt from 'jsonwebtoken';
import { ConnectorService, ERROR_MESSAGE_TRANSLATION, ERROR_MESSAGES, MicroservicesDescriptors } from '@lib/microservice-connector';
import { MailService } from '../../mail/mail.service';
import { PrismaService } from '../../prisma/prisma.service';
import { otpMailTemplate, passwordResetMailTemplate } from '../../commons/helpers/mail-templates.helper';
import { SuccessResponseDto } from '../../commons/dtos/response.dto';
import { UserStatus } from '../../commons/enums/user-status.enum';

@Injectable()
@WebSocketGateway({ cors: true })
export class AuthenticationService implements OnGatewayInit {
    jwtTokenExpiresIn: any =
        Number(
            this.configService.get<any>('JWT_TOKEN_EXPIRES_IN').replace('h', ''),
        ) * 3600;
    otpCodeExpiresIn = Number(
        this.configService.get<any>('OTP_EXPIRES_IN').replace('m', ''),
    ) * 60;

    constructor(
        @Inject(forwardRef(() => UserService))
        private readonly userservice: UserService,
        private readonly smsService: SmsService,
        private readonly mailService: MailService,
        private readonly jwtService: JwtService,
        private prisma: PrismaService,
        private readonly configService: ConfigService,
        private readonly httpService: HttpService,
        @Inject(forwardRef(() => RoleService))
        private readonly roleService: RoleService,
        private readonly connectorService: ConnectorService,
    ) { }

    @WebSocketServer()
    websocketServer: Server;

    private logger: Logger = new Logger();

    afterInit() {
        this.logger.log('Authentication WebSocketGateway Initialized');
    }

    async checkOtpValidityV1(params: CheckOtpValidityDto): Promise<UserDto> {
        const otp = await this.prisma.otpCode.findFirst({
            where: {
                value: params.otp,
                ...(params.email ? {
                    user: {
                        email: params.email
                    }
                } : {}),
                ...(params.createdAt ? {
                    createdAt: params.createdAt
                } : {})
            },
            include: {
                user: {
                    include: {
                        role: {
                            include: {
                                accessLevels: true
                            }
                        },
                    },
                },
            },
        })
        if (!otp || codeIsInvalid(otp)) {
            throw new BadRequestException({
                message: 'Invalid OTP',
                code: ERROR_MESSAGES.INVALID_OTP_CODE,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.INVALID_OTP_CODE]
            });
        }
        await this.prisma.otpCode.update({
            where: {
                id: otp.id,
            },
            data: {
                expired: true,
            },
        });
        const recentOtps = (await this.prisma.otpCode.findMany({
            where: {
                userId: otp.userId,
                expired: false,
                NOT: {
                    id: otp.id,
                },
            },
        }));
        for (const item of recentOtps) {
            await this.prisma.otpCode.update({
                where: {
                    id: item.id,
                },
                data: {
                    expired: true,
                },
            });
        }
        let user = otp.user;
        const userData = {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phoneNumber: user.phoneNumber,
            gender: user.gender,
            profilePicture: user.profilePicture,
            createdAt: user.createdAt,
            lastLogin: user.lastLogin,
            firstLogin: user.passwordChangedOnFirstLogin,
            passwordChangedOnFirstLogin: (user.passwordChangedOnFirstLogin !== null),
            role: user.role,
        };
        return userData as any as UserDto;
    }

    async checkOtpValidity(params: CheckOtpValidityDto): Promise<UserDto> {
        const otp = await this.prisma.otpCode.findFirst({
            where: {
                ...(params.email ? {
                    user: {
                        email: params.email
                    }
                } : {}),
                ...(params.createdAt ? {
                    createdAt: params.createdAt
                } : {}),
                expired: false,
            },
            include: {
                user: {
                    include: {
                        role: {
                            include: {
                                accessLevels: true
                            }
                        },
                    },
                },
            },
        })
        const isValidHash = await compareHash(params.otp, otp.value);
        if (!otp || !isValidHash || codeIsInvalid(otp)) {
            throw new BadRequestException({
                message: 'Invalid OTP',
                code: ERROR_MESSAGES.INVALID_OTP_CODE,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.INVALID_OTP_CODE]
            });
        }
        await this.prisma.otpCode.update({
            where: {
                id: otp.id,
            },
            data: {
                expired: true,
            },
        });
        const recentOtps = (await this.prisma.otpCode.findMany({
            where: {
                userId: otp.userId,
                expired: false,
                NOT: {
                    id: otp.id,
                },
            },
        }));
        for (const item of recentOtps) {
            await this.prisma.otpCode.update({
                where: {
                    id: item.id,
                },
                data: {
                    expired: true,
                },
            });
        }
        let user = await this.userservice.findOneById(otp.userId);
        const userData = {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phoneNumber: user.phoneNumber,
            gender: user.gender,
            profilePicture: user.profilePicture,
            createdAt: user.createdAt,
            lastLogin: user.lastLogin,
            firstLogin: user.passwordChangedOnFirstLogin,
            passwordChangedOnFirstLogin: (user.passwordChangedOnFirstLogin !== null),
            role: user.role,
        };
        return userData as any as UserDto;
    }

    async requestPwdResetEmailOtp(
        requestPwdResetDto: RequestPasswordResetEmailOtpDto,
    ): Promise<OTPRequestResponseDto> {
        try {
            let user: any;
            user = await this.userservice.findOneByEmail(requestPwdResetDto.email);
            let otp = await this.userservice.createUserOtp(user);
            await this.mailService.sendMail({
                mailToEmailAddress: user.email,
                mailSender: 'ANaGEM',
                mailSubject: 'Réinitialisation de mot de passe',
                // mailTemplate: `Votre demande de réinitialisation de mot de passe est bien reçue. Votre code de réinitialisation de mot de passe est : ${otp.value}`,
                mailTemplate: passwordResetMailTemplate
                    .replace('{{username}}', `${user.firstName ?? ""} ${user.lastName ?? ""}`)
                    .replace('{{code}}', otp.value),
            });
            await this.smsService.sendSMS({
                sender: 'ANaGEM', // must be simple without hyphens
                to: `${user.phoneNumber}`,
                content: `Votre code de vérification est : ${otp.value}`,
            });
            const otpInfos = {
                createdAt: otp.createdAt,
                expiresIn: this.otpCodeExpiresIn,
                // return the otp for testing cases
                // otp: otp.value
            };
            return otpInfos;
        } catch (error) {
            throw new BadRequestException({
                message: 'An error occured',
                code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
            });
        }
    }

    async requestPwdResetSmsOtp(
        requestPwdResetDto: RequestPasswordResetSmsOtpDto,
    ): Promise<OTPRequestResponseDto> {
        let user: any;
        user = await this.userservice.findOneByPhone(
            requestPwdResetDto.phoneNumber,
        );
        let otp = await this.userservice.createAndSendUserSmsOtp({
            user: user,
            email: user.email,
            subject: 'Réinitialisation du mot de passe',
            heading: 'Votre demande de réinitialisation de mot de passe est bien reçue',
            details: 'Veuiller retrouver ci-dessus votre code de réinitialisation de mot de passe',
        });
        const otpInfos = {
            createdAt: otp.createdAt,
            expiresIn: this.otpCodeExpiresIn,
            // return the otp for testing cases
            // otp: otp.value
        };
        return otpInfos;
    }

    async requestAuthOtp(
        params: AuthenticateUserDto,
    ): Promise<OTPRequestResponseDto> {
        try {
            const user = await this.validateUserAccount(
                params.username,
                params.password,
            );
            const isPhoneTypeLogin = params.username.indexOf('@') === -1;
            const otp = await this.userservice.createUserOtp(user);
            if (isPhoneTypeLogin) {
                await this.smsService.sendSMS({
                    sender: 'ANaGEM',
                    to: `${user.phoneNumber}`,
                    content: `Votre demande de connexion a été bien reçue. Votre code de connexion à usage unique est : ${otp.value}`,
                });
            } else {
                await this.mailService._sendMailViaBomboo({
                    mailToEmailAddress: user.email,
                    mailSender: 'ANaGEM',
                    mailSubject: 'Connexion ANaGEM',
                    // mailTemplate: `Votre demande de connexion a été bien reçue. Votre code de connexion à usage unique est : ${otp.value}`,
                    mailTemplate: otpMailTemplate
                        .replace('{{username}}', `${user.firstName ?? ""} ${user.lastName ?? ""}`)
                        .replace('{{code}}', otp.value),
                });
            }
            const otpInfos = {
                createdAt: otp.createdAt,
                expiresIn: this.otpCodeExpiresIn
            };
            return otpInfos;
        } catch (error) {
            throw error
        }
    }

    async requestOtp(
        params: GetOtpDto
    ): Promise<OTPRequestResponseDto> {
        try {
            const user = await this.userservice.findOneByUsername(params.username);
            const isPhoneOrignated = params.username.indexOf('@') === -1;
            const otp = await this.userservice.createUserOtp(user);
            if (isPhoneOrignated) {
                await this.smsService.sendSMS({
                    sender: 'ANaGEM',
                    subject: 'ANaGEM - OTP',
                    to: `${user.phoneNumber}`,
                    content: `Votre code à usage unique est : ${otp.value}`,
                });
            } else {
                await this.mailService._sendMailViaBomboo({
                    mailToEmailAddress: user.email,
                    mailSender: 'ANaGEM',
                    mailSubject: 'ANaGEM - OTP',
                    mailTemplate: otpMailTemplate
                        .replace('{{username}}', `${user.firstName ?? ""} ${user.lastName ?? ""}`)
                        .replace('{{code}}', otp.value),
                });
            }
            const otpInfos = {
                createdAt: otp.createdAt,
                expiresIn: this.otpCodeExpiresIn
            };
            return otpInfos;
        } catch (error) {
            throw error
        }
    }

    async login(params: AuthenticateUserDto): Promise<SigninResponseDto> {
        const user = await this.validateUserAccount(
            params.username,
            params.password,
        );
        const accessToken = this.jwtService.sign({
            id: user.id,
            email: user.email
        });
        // optionally save jwt token in db for future invalidation use cases
        return {
            accessToken: accessToken,
            tokenExpiresIn: this.jwtTokenExpiresIn,
            user: user,
        };
    }

    async loginWithOtp(
        params: AuthenticateUserWithOtpDto,
    ): Promise<SigninResponseDto> {
        let userData: any;
        try {
            userData = await this.checkOtpValidity({
                otp: params.otp,
                email: params.email,
                createdAt: params.createdAt,
            });
        } catch (error) {
            await waitFor(5000);
            throw new UnauthorizedException({
                message: 'Invalid OTP data',
                code: ERROR_MESSAGES.INVALID_OTP_CODE,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.INVALID_OTP_CODE]
            });
        }
        const accessToken = this.jwtService.sign({
            id: userData.id,
            email: userData.email
        });
        return {
            accessToken: accessToken,
            tokenExpiresIn: this.jwtTokenExpiresIn,
            user: {
                ...userData,
            },
        };
    }

    async resetPasswordWithOtp(
        params: ResetPasswordWithOtpDto,
    ): Promise<UserDto> {
        const user = await this.checkOtpValidity({
            otp: params.otp,
            email: params.email,
            createdAt: params.createdAt,
        });
        const updatedUser = await this.prisma.user.update({
            where: {
                id: user.id,
            },
            data: {
                password: await hashString(params.newPassword)
            },
        });
        return updatedUser;
    }

    async logout(request: any): Promise<SuccessResponseDto> {
        const jwt = request.headers.authorization.replace('Bearer ', '');
        // invalidate token
        const user = await this.userservice.findOneByEmail(request.user?.email);
        const now = new Date();
        new Date(now.setTime(now.getTime() - new Date().getTimezoneOffset() * 60 * 1000)).toISOString();
        await this.prisma.user.update({
            where: {
                id: user.id
            },
            data: {
                lastLogin: now as any as string
            }
        });
        return { success: true };
    }

    async validateUserAccount(username: string, password: string) {
        let user: any;
        const invalidCredentialsMessage = 'Invalid credentials !';
        const disabledUserMessage = 'Account disabled. Access denied';
        try {
            user = await this.userservice.findOneByUsername(username);
        } catch (error) {
            console.log(error);
            throw new UnauthorizedException({
                message: invalidCredentialsMessage,
                code: ERROR_MESSAGES.AUTH_INVALID_CREDENTIALS,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.AUTH_INVALID_CREDENTIALS]
            });
        }
        const doesMatch = user ? await compareHash(password, user.password) : false;
        if (doesMatch === false) {
            throw new UnauthorizedException({
                message: invalidCredentialsMessage,
                code: ERROR_MESSAGES.AUTH_INVALID_CREDENTIALS,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.AUTH_INVALID_CREDENTIALS]
            });
        }
        
        if (user.status !== UserStatus.ENABLED) {
            throw new UnauthorizedException({
                message: disabledUserMessage,
                code: ERROR_MESSAGES.USER_ACCOUNT_DISABLED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.USER_ACCOUNT_DISABLED]
            });
        }

        const { password: userPassword, ...rest } = user;
        return rest;
    }

    async validateUserAccountById(userId: string) {
        let user: any;
        const invalidCredentialsMessage = 'Invalid credentials';
        const disabledUserMessage = 'Account disabled. Access denied';
        const mustChangePasswordMessage = 'User must change his password first';
        try {
            user = await this.userservice.findOneById(userId);
        } catch (error) {
            console.log(error);
            throw new UnauthorizedException({
                message: invalidCredentialsMessage,
                code: ERROR_MESSAGES.AUTH_INVALID_CREDENTIALS,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.AUTH_INVALID_CREDENTIALS]
            });
        }
        if (user.passwordChangedOnFirstLogin === false) {
            throw new UnauthorizedException({
                message: mustChangePasswordMessage,
                code: ERROR_MESSAGES.USER_MUST_CHANGE_PASSWORD_FIRST,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.USER_MUST_CHANGE_PASSWORD_FIRST]
            });
        }
        if (user.status === UserStatus.DISABLED) {
            throw new UnauthorizedException({
                message: disabledUserMessage,
                code: ERROR_MESSAGES.USER_ACCOUNT_DISABLED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.USER_ACCOUNT_DISABLED]
            });
        }
        const { password: userPassword, ...rest } = user;
        return rest;
    }

    async validateGouvAdAuthorizationCode(code: string) {
        const basicToken = `${this.configService.get('GOUV_AD_BASIC_TOKEN')}`;
        const verificationUrl = `${this.configService.get('GOUV_AD_SERVICE_URL')}/official/token`;
        const callbackUrl = `${this.configService.get('APP_URL')}/api/v1/gouv-ad-callback`;
        let options = {
            method: 'POST',
            url: `${verificationUrl}`,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                Authorization: `Basic ${basicToken}`
            },
            data: new URLSearchParams({
                grant_type: 'authorization_code',
                code: `${code}`,
                redirect_uri: `${callbackUrl}`,
            })
        };
        const requestObservable = this.httpService.request(options);
        try {
            const apiResponse = await firstValueFrom(requestObservable);
            return apiResponse?.data;
        } catch (error) {
            console.log(error);
            throw new BadRequestException({
                message: 'An error occured',
                code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
            });
        }
    }

    async validateUserAccountByIdWithGouvAdTokens(tokens: any) {
        const claims: any = this.jwtService.decode(tokens.id_token);
        const email = claims.sub;

        const invalidCredentialsMessage = 'Invalid credentials or user does not exist';
        const disabledUserMessage = 'Account disabled. Access denied';

        // get user from db based on email
        const [error, user] = await catchError(this.userservice.findOneByEmail(email));

        if (error) {
            throw new BadRequestException({
                message: `An error occured ${error}`,
                code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
            });
        }

        // if user with email exists return the user
        if (user) {
            if (user.passwordChangedOnFirstLogin && user.status === UserStatus.DISABLED) {
                throw new UnauthorizedException({
                    message: disabledUserMessage,
                    code: ERROR_MESSAGES.USER_ACCOUNT_DISABLED,
                    clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.USER_ACCOUNT_DISABLED]
                });
            }

            return user;
        }

        // throw error when user with email does not exist
        throw new UnauthorizedException({
            message: invalidCredentialsMessage,
            code: ERROR_MESSAGES.AUTH_INVALID_CREDENTIALS,
            clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.AUTH_INVALID_CREDENTIALS]
        });
    }

    // For internal authentication/authorization checks
    async validateIAMPolicy(authToken: string, requiredAccessLevels?: string[], checkAllKey?: boolean): Promise<any> {
        const tokenData: any = jwt.decode(authToken);
        const userId = tokenData?.id;
        const [error, user] = await catchError(this.validateUserAccountById(userId));
        if (error) {
            return {
                valid: false,
                user: null
            };
        }
        if (requiredAccessLevels) {
            const userAccessLevels: string[] = user.role.accessLevels.flatMap((module: any) => module.accessLevels.map((accessLevel: any) => accessLevel?.key));
            if (checkAllKey) {
                const hasAllAccessLevels = requiredAccessLevels.every(level =>
                    userAccessLevels.includes(level)
                );
                if (!hasAllAccessLevels) {
                    return {
                        valid: false,
                        user: null
                    };
                }
            } else {
                const hasAnyAccessLevel = requiredAccessLevels.some(level =>
                    userAccessLevels.includes(level)
                );
                if (!hasAnyAccessLevel) {
                    return {
                        valid: false,
                        user: null
                    };
                }
            }
        }
        delete user.password;
        delete user.role.accessLevels;
        return {
            valid: true,
            user: {
                id: user.id,
                email: user.email,
                phone: user.phone,
                role: user.role,
            }
        };
    }

    // For Kong custom-auth plugin
    async validateIdentityAndAccess(authToken: string, requestPath: string): Promise<any> {
        const tokenData: any = jwt.decode(authToken);
        const userId = tokenData?.id;
        const [error, user] = await catchError(this.validateUserAccountById(userId));
        if (error) {
            return {
                valid: false,
                user: null
            };
        }
        delete user.password;
        delete user.role.accessLevels;
        return {
            valid: true,
            user: {
                id: user.id,
                email: user.email,
                phone: user.phone,
                role: user.role,
            }
        };
    }

}
