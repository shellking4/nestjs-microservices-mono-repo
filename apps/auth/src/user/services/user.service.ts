import {
    BadRequestException,
    forwardRef,
    Global,
    Inject,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { hashString, isDatePassed } from '../../commons/helpers/util.helper';
import { PasswordResetService } from '../../user/services/password-reset.service';
import * as path from 'path';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import {
    OnGatewayInit,
    WebSocketGateway,
    WebSocketServer,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import {
    UserCreateResponseDto,
    UserDto,
} from '../dtos/response.dto';
import {
    CreateUserDto,
    InAppResetPasswordDto,
    RequestPasswordResetLinkDto,
    ResetPasswordDto,
    FirstResetPasswordDto,
    ResetPasswordWithPhoneDto,
    UpdateUserDto,
} from '../dtos/request.dto';
import { AuthenticationService } from '../../auth/services/auth.service';
import {
    generateDigits,
    getRangeWithDots,
    catchError as catchErrorUtil,
} from '../../commons/helpers/util.helper';
import { addSeconds } from 'date-fns';
import { FetchPaginatedUsersDataDto } from '../../user/dtos/request.dto';
import { ConnectorService, ERROR_MESSAGE_TRANSLATION, ERROR_MESSAGES, MicroservicesDescriptors } from '@lib/microservice-connector';
import { defaultIfEmpty, firstValueFrom, timeout, catchError } from 'rxjs';
import { RoleService } from './role.service';
import { InternalServerErrorException } from '@nestjs/common';
import { inspect } from 'util';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import * as _ from 'lodash';
import { AccessLevelService } from './access-level.service';
import { PrismaService } from '../../prisma/prisma.service';
import { MailService } from '../../mail/mail.service';
import { SmsService } from '../../sms/sms.service';
import { StoreService } from '../../store/store.service';
import { UserStatus } from '../../commons/enums/user-status.enum';
import { welcomeMailTemplate } from '../../commons/helpers/mail-templates.helper';
import { ROLE_ENUM } from '../../commons/helpers/constants';
import { Gender } from '../../commons/enums/gender.enum';

@Injectable()
@WebSocketGateway({ cors: true })
export class UserService implements OnGatewayInit {
    constructor(
        private readonly prisma: PrismaService,
        private readonly passwordResetService: PasswordResetService,
        private readonly mailService: MailService,
        private readonly smsService: SmsService,
        private readonly configService: ConfigService,
        private readonly authService: AuthenticationService,
        @InjectQueue('userMails')
        private readonly userMails: Queue,
        private readonly amqpConnection: AmqpConnection,
        private readonly storeService: StoreService,
        private readonly connectorService: ConnectorService,
        @Inject(forwardRef(() => RoleService))
        private readonly roleService: RoleService,
        private readonly accessLevelService: AccessLevelService
    ) { 
        this.createSystemDefaultGuru();
    }

    otpCodeExpiresIn = Number(
        this.configService.get<any>('OTP_EXPIRES_IN').replace('m', ''),
    ) * 60;

    @WebSocketServer()
    websocketServer: Server;

    private readonly logger = new Logger(UserService.name);

    afterInit() {
        this.logger.log('Users WebSocketGateway Initialized');
    }

    async findAllUsers() {
        const usersData = await this.prisma.user.findMany({
            include: {
                role: {
                    include: {
                        accessLevels: {
                            select: {
                                id: true,
                                name: true,
                                key: true,
                                description: true,
                                moduleKey: true,
                                moduleName: true,
                            }
                        }
                    }
                }
            }
        })
        return usersData
    }

    async findAll(body: FetchPaginatedUsersDataDto, user?: any): Promise<any> {
        let dataLength = body.take ?? 20;
        let searchString = body.q ?? '';
        const startDate = body.startDate
            ? new Date(body.startDate)
            : undefined;
        const roles = _.isArray(body.roles) ? body.roles : (body.roles as string)?.split(',')
        const active = body.active;
        let statusList = _.isArray(body.status) ? body.status : (body.status as string)?.split(',')
        statusList = body.status?.map(item => item.toUpperCase());
        const endDate = body.endDate ? new Date(body.endDate) : new Date();
        let skip = body.skip ?? 0;
        let requestedPageNumber = skip / dataLength + 1;

        // make user undefined here to avoid filtering by user id
        user = undefined

        const usersData = (await this.prisma.user.findMany({
            select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phoneNumber: true,
                status: true,
                lastLogin: true,
                passwordChangedOnFirstLogin: true,
                role: {
                    select: {
                        id: true,
                        key: true,
                        name: true,
                        description: true,
                        moduleKey: true,
                        moduleName: true,
                    }
                },
                createdAt: true,
                updatedAt: true,
            },
            where: {
                deletedAt: null,
                ...(startDate !== undefined ? {
                    createdAt: {
                        lte: startDate,
                        gte: endDate
                    }
                } : {}),
                ...(user ? {
                    id: {
                        notIn: [user.id]
                    }
                } : {}),
                ...(roles ? {
                    roleId: {
                        in: roles
                    }
                } : {}),
                ...(statusList ? {
                    status: {
                        in: [...statusList] as UserStatus[]
                    }
                } : {}),

                OR: [
                    {
                        firstName: {
                            contains: searchString
                        }
                    },
                    {
                        lastName: {
                            contains: searchString
                        }
                    },
                    {
                        email: {
                            contains: searchString
                        }
                    },
                    {
                        phoneNumber: {
                            contains: searchString
                        }
                    },
                ]
            },
            take: dataLength,
            skip: skip,
            orderBy: {
                createdAt: 'desc'
            }
        })).map((item: any) => {
            item.firstname = item.firstName;
            item.lastname = item.lastName;
            item.status = item.status?.toLowerCase();
            delete item.firstName;
            delete item.lastName;
            return item;
        })

        const queriedDataCount = await this.prisma.user.count({
            where: {
                deletedAt: null,
                ...(startDate !== undefined ? {
                    createdAt: {
                        lte: startDate,
                        gte: endDate
                    }
                } : {}),
                ...(user ? {
                    id: {
                        notIn: [user.id]
                    }
                } : {}),
                ...(roles ? {
                    roleId: {
                        in: [...roles]
                    }
                } : {}),
                ...(statusList ? {
                    status: {
                        in: [...statusList] as UserStatus[]
                    }
                } : {}),
                ...(active !== undefined ? {
                    active: (function () {
                        if (active === undefined) {
                            return undefined
                        }
                        if (active === true) {
                            return true
                        }
                        if (active === false) {
                            return false
                        }
                    })()
                } : {}),
                OR: [
                    {
                        firstName: {
                            contains: searchString,
                            mode: 'insensitive'
                        }
                    },
                    {
                        lastName: {
                            contains: searchString,
                            mode: 'insensitive'
                        }
                    },
                    {
                        email: {
                            contains: searchString,
                            mode: 'insensitive'
                        }
                    },
                    {
                        phoneNumber: {
                            contains: searchString,
                            mode: 'insensitive'
                        }
                    },
                ]
            },
            take: dataLength,
            skip: skip,
            orderBy: {
                createdAt: 'desc'
            }
        })

        let allUsersCount = await this.prisma.user.count({
            where: {
                deletedAt: null,
                ...(user ? {
                    id: {
                        notIn: [user.id]
                    }
                } : {}),
            }
        })

        const dataCount = Number(queriedDataCount);
        const pages = Array(Math.ceil(dataCount / dataLength))
            .fill(0)
            .map((_, i) => i + 1);
        const pageNumbers = getRangeWithDots(requestedPageNumber, pages.length);
        const responseData = {
            data: usersData,
            dataCount: dataCount,
            totalRecordsCount: allUsersCount,
            pageNumbers: pageNumbers,
        };
        return responseData;
    }

    async findOneById(id: string): Promise<UserDto> {
        const user = await this.prisma.user.findFirst({
            where: {
                id: id,
                deletedAt: null
            },
            include: {
                role: {
                    include: {
                        accessLevels: {
                            select: {
                                id: true,
                                name: true,
                                key: true,
                                description: true,
                                moduleKey: true,
                                moduleName: true
                            }
                        }
                    }
                }
            }
        })

        if (!user) {
            throw new NotFoundException({
                message: `User with id ${id} is not found`,
                code: ERROR_MESSAGES.USER_NOT_FOUND,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.USER_NOT_FOUND]
            });
        }

        delete user?.password;

        const userAccessLevels = user.role.accessLevels;
        const groupedAccessLevels = this.accessLevelService.groupAccessLevelsByModule(userAccessLevels);
        user.role.accessLevels = groupedAccessLevels;

        return user as any as UserDto;
    }

    async findOneByIdRPC(id: string): Promise<UserDto> {
        const user = await this.prisma.user.findFirst({
            where: {
                id: id,
                deletedAt: null
            },
            include: {
                role: true
            }
        })

        if (!user) {
            throw new NotFoundException({
                message: `User with id ${id} is not found`,
                code: ERROR_MESSAGES.USER_NOT_FOUND,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.USER_NOT_FOUND]
            });
        }

        delete user?.password;

        return user as any as UserDto;
    }

    async findOneByEmail(email: string): Promise<UserDto> {
        const user = await this.prisma.user.findFirst({
            where: {
                email: email,
                deletedAt: null
            },
            include: {
                role: {
                    select: {
                        id: true,
                        name: true,
                    }
                }
            }
        })

        if (!user) {
            throw new NotFoundException({
                message: `User with email ${email} is not found`,
                code: ERROR_MESSAGES.USER_NOT_FOUND,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.USER_NOT_FOUND]
            });
        }
        
        return user as any as UserDto;
    }

    async findOneByOtp(otpParams: { createdAt: string }): Promise<UserDto> {
        const matchingOtp = await this.prisma.otpCode.findFirst({
            where: {
                createdAt: otpParams.createdAt,
            },
        })

        if (!matchingOtp) {
            throw new BadRequestException({
                message: `otp marching timestamp not found`,
                code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
            });
        }

        const user = await this.prisma.user.findFirst({
            where: {
                id: matchingOtp.userId,
                deletedAt: null
            },
            include: {
                role: {
                    select: {
                        id: true,
                        name: true,
                    }
                }
            }
        })

        return user as any as UserDto;
    }

    async findOneByPhone(phone: string): Promise<UserDto> {
        const user = await this.prisma.user.findFirst({
            where: {
                phoneNumber: phone,
                deletedAt: null
            },
            include: {
                role: {
                    select: {
                        id: true,
                        name: true,
                    }
                }
            }
        })

        if (!user) {
            throw new NotFoundException({
                message: `User with phone number ${phone} is not found`,
                code: ERROR_MESSAGES.USER_NOT_FOUND,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.USER_NOT_FOUND]
            });
        }

        return user as any as UserDto;
    }

    async findOneByNpi(npi: string): Promise<UserDto> {
        const user = await this.prisma.user.findFirst({
            where: {
                npi: npi,
                deletedAt: null
            },
            include: {
                role: {
                    select: {
                        id: true,
                        name: true,
                    }
                }
            }
        })

        if (!user) {
            throw new NotFoundException({
                message: `User with npi ${npi} is not found`,
                code: ERROR_MESSAGES.USER_NOT_FOUND,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.USER_NOT_FOUND]
            });
        }

        return user as any as UserDto;
    }

    async findOneByUsername(username: string /* username being email or phoneNumber */) {
        const user = username?.indexOf('@') === -1
            ? await this.findOneByPhone(username)
            : await this.findOneByEmail(username);
        return user;
    }

    async create(
        createUserDto: CreateUserDto,
        createOptions: {
            plainResponse?: boolean;
            active?: boolean;
            mailing?: boolean;
        } = { plainResponse: false, active: true, mailing: true },
    ): Promise<UserCreateResponseDto | any> {
        try {
            let password = createUserDto.password
                ? createUserDto.password
                : Math.random().toString(36).slice(-12);
            createUserDto.password = await hashString(password);
            const user = await this.prisma.user.create({
                data: {
                    firstName: createUserDto.firstname ?? (createUserDto as any).firstName,
                    lastName: createUserDto.lastname ?? (createUserDto as any).lastName,
                    email: createUserDto.email,
                    phoneNumber: createUserDto.phoneNumber,
                    gender: createUserDto.gender,
                    active: true,
                    status: UserStatus.ENABLED,
                    roleId: createUserDto.role,
                    npi: createUserDto.npi,
                    password: createUserDto.password,
                },
            });
            (user as any).clearPassword = password;
            const newUsers: any[] = ((await this.storeService.get('newUsers')) as any)?.records;
            const existingUserInStoreIndex = (newUsers)?.findIndex(storeUser => storeUser.email === user.email)
            if (existingUserInStoreIndex && existingUserInStoreIndex !== -1) {
                newUsers?.splice(existingUserInStoreIndex, 1);
            }
            const records = [...(newUsers ?? []), user];
            await this.storeService.set('newUsers', { records: records }, undefined)
            if (createOptions.mailing) {
                await this.sendPasswordEmail({
                    password: password,
                    email: user.email,
                    bomboo: true
                });
            }
            delete user.password;
            delete (user as any).clearPassword;
            return user as any as UserCreateResponseDto;
        } catch (error) {
            console.log("error", error)
            throw new BadRequestException({
                message: `An error occured during user creation`,
                code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
            });
        }
    }

    async resendUserAccess(email: string) {
        try {
            const newUsers: any = await this.storeService.get('newUsers');
            const userInDb = await this.findOneByEmail(email);
            const user: any = (newUsers.records as []).find((user: any) => user.email === userInDb.email);
            if (!user) {
                throw new NotFoundException({
                    message: `No user with the email ${email} found in the store`,
                    code: ERROR_MESSAGES.USER_NOT_FOUND,
                    clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.USER_NOT_FOUND]
                })
            }
            await this.sendPasswordEmail({
                password: user.clearPassword,
                email: user.email,
                bomboo: true
            });
        } catch (error) {
            throw (error);
        }
    }

    async setUserActivity(state: boolean, userId?: string) {
        const updated = await this.prisma.user.update({
            where: {
                id: userId
            },
            data: {
                active: state,
            }
        })
        return updated;
    }

    async createSystemDefaultGuru() {
        const existingUser = await this.prisma.user.findFirst({
            where: {
                OR: [
                    {
                        email: 'guru@sgat.ci',
                    },
                    {
                        phoneNumber: '0197979797',
                    }
                ]
            }
        })

        if (existingUser) {
            return existingUser;
        }

        const [error, role] = await catchErrorUtil(this.roleService.findOneByName(ROLE_ENUM.SUPERADMIN));
        
        if (!role) {
            return;
        }

        const password = await hashString('sgatguru123456789');

        let guru = await this.prisma.user.create({
            data: {
                firstName: 'Guru',
                lastName: 'Guru',
                email: 'guru@sgat.ci',
                phoneNumber: '0197979797',
                password: password,
                active: true,
                status: UserStatus.ENABLED,
                roleId: role.id,
            } as any
        });

        return guru;
    }

    async findOneByLastname(lastName: string): Promise<any> {
        const user = await this.prisma.user.findFirst({
            where: {
                deletedAt: null,
                lastName: lastName
            },
        });
        if (!user) {
            throw new NotFoundException({
                message: `User with lastname ${lastName} is not found`,
                code: ERROR_MESSAGES.USER_NOT_FOUND,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.USER_NOT_FOUND]
            });
        }
        return user;
    }

    async requestPwdResetLink(
        requestPasswordResetDto: RequestPasswordResetLinkDto,
        request?: any,
    ): Promise<any> {
        const { frontendPwdResetUri, ...rest } = requestPasswordResetDto;
        let passwordReset = await this.passwordResetService.create({
            email: rest.email,
        });
        let passwordResetLink = `${frontendPwdResetUri}?${this.configService.get(
            'PASSWORD_RESET_TOKEN_IDENTIFIER',
        )}=${passwordReset.token}`.replace('3000', '4200');
        this.sendPasswordResetLinkInBackground({
            link: passwordResetLink,
            email: passwordReset.user.email,
        });
        return {
            data: 'password reset link sent',
        };
    }

    async changeUserActiveStatus(
        userId: string,
        options: { status: boolean },
        requestUser: any,
    ): Promise<UserCreateResponseDto> {
        const updated = await this.prisma.user.update({
            where: {
                id: userId
            },
            data: {
                active: options.status,
                status: (function () {
                    if (options.status === true) {
                        return UserStatus.ENABLED;
                    }
                    if (options.status === false) {
                        return UserStatus.DISABLED
                    }
                })(),
                updatedAt: new Date().toISOString(),
                updatedBy: requestUser?.id,
            }
        })
        if (options.status === true) {
            await firstValueFrom(this.connectorService.getClient(MicroservicesDescriptors.CORE_SERVICE.injectionToken)
                .send({ cmd: 'enable-user-by-user-manager-id' }, { userManagerId: updated.id })
                .pipe(
                    timeout(5000),
                    catchError(error => {
                        throw new BadRequestException({
                            message: `An error occured while reseting the password. Stack trace ${error.detail ?? error}`,
                            code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                            clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
                        })
                    }),
                    defaultIfEmpty(undefined)
                )
            );
        } else {
            await firstValueFrom(this.connectorService.getClient(MicroservicesDescriptors.CORE_SERVICE.injectionToken)
                .send({ cmd: 'disable-user-by-user-manager-id' }, { userManagerId: updated.id })
                .pipe(
                    timeout(5000),
                    catchError(error => {
                        throw new BadRequestException({
                            message: `An error occured while reseting the password. Stack trace ${error.detail ?? error}`,
                            code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                            clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
                        })
                    }),
                    defaultIfEmpty(undefined)
                )
            );
        }
        return updated as any as UserCreateResponseDto;
    }

    async sendPasswordResetEmail(passwordResetEmailData: {
        link: string;
        email: string;
    }): Promise<number> {
        return this.mailService.sendMail({
            mailToEmailAddress: passwordResetEmailData.email,
            mailContextData: { passwordResetLink: passwordResetEmailData.link },
            mailSubject: 'Lien de changement de mot de passe',
            mailTemplate: 'password-reset-link',
            attachments: [
                {
                    filename: 'topRoundCorner.png',
                    path: path.join(
                        process.cwd(),
                        'public/static/images/round_corner_top.png',
                    ),
                    cid: 'topRoundCorner',
                },
                {
                    filename: 'bottomRoundCorner.png',
                    path: path.join(
                        process.cwd(),
                        'public/static/images/round_corner_bottom.png',
                    ),
                    cid: 'bottomRoundCorner',
                },
                {
                    filename: 'passResetIllustration.png',
                    path: path.join(
                        process.cwd(),
                        'public/static/images/password_reset.png',
                    ),
                    cid: 'passResetIllustration',
                },
            ],
        });
    }

    async sendPasswordEmail(passwordEmailData: {
        password: string;
        email: string;
        bomboo?: boolean;
    }): Promise<number> {
        const user = await this.findOneByEmail(passwordEmailData.email);
        const template = welcomeMailTemplate
        if (passwordEmailData.bomboo === true) {
            return await this.mailService._sendMailViaBomboo({
                mailToEmailAddress: passwordEmailData.email,
                mailSender: 'ANAGEM',
                mailSubject: 'ANAGEM - BIENVENUE',
                mailTemplate: template
                    .replace('{{username}}', `${user.firstName ?? ""} ${user.lastName ?? ""}`)
                    .replace('{{email}}', passwordEmailData.email)
                    .replace('{{password}}', passwordEmailData.password)
            });
        }
        return await this.mailService.sendMail({
            mailToEmailAddress: passwordEmailData.email,
            mailContextData: { password: passwordEmailData.password },
            mailSubject: 'Mot de passe compte Anagem',
            mailTemplate: 'password-infos',
            attachments: [
                {
                    filename: 'topRoundCorner.png',
                    path: path.join(
                        process.cwd(),
                        'public/static/images/round_corner_top.png',
                    ),
                    cid: 'topRoundCorner',
                },
                {
                    filename: 'bottomRoundCorner.png',
                    path: path.join(
                        process.cwd(),
                        'public/static/images/round_corner_bottom.png',
                    ),
                    cid: 'bottomRoundCorner',
                },
                {
                    filename: 'passResetIllustration.png',
                    path: path.join(
                        process.cwd(),
                        'public/static/images/password_reset.png',
                    ),
                    cid: 'passResetIllustration',
                },
            ],
        });
    }

    async createUserOtp(user: any): Promise<any> {
        const otpValue = generateDigits(4);
        const newOtp = await this.prisma.otpCode.create({
            data: {
                user: {
                    connect: {
                        id: user.id
                    }
                },
                expired: false,
                value: await hashString(otpValue),
                expiryDate: addSeconds(new Date(), this.otpCodeExpiresIn).toISOString(),
            }
        })
        newOtp.value = otpValue;
        return newOtp;
    }

    async createAndSendUserEmailOtp(userOtpMailData: {
        user: any;
        email: string;
        subject: string;
        heading: string;
        details: string;
    }): Promise<any> {
        const otpValue = await generateDigits(4);
        const newOtp = await this.prisma.otpCode.create({
            data: {
                user: {
                    connect: {
                        id: userOtpMailData.user.id
                    }
                },
                expired: false,
                value: await hashString(otpValue),
                expiryDate: addSeconds(new Date(), this.otpCodeExpiresIn).toISOString(),
            }
        })
        await this.mailService.sendMail({
            mailToEmailAddress: userOtpMailData.email,
            mailContextData: {
                otpCode: otpValue,
                details: userOtpMailData.details,
                heading: userOtpMailData.heading,
            },
            mailSubject: userOtpMailData.subject,
            mailTemplate: `${otpValue}`,
            attachments: [
                {
                    filename: 'topRoundCorner.png',
                    path: path.join(
                        process.cwd(),
                        'public/static/images/round_corner_top.png',
                    ),
                    cid: 'topRoundCorner',
                },
                {
                    filename: 'bottomRoundCorner.png',
                    path: path.join(
                        process.cwd(),
                        'public/static/images/round_corner_bottom.png',
                    ),
                    cid: 'bottomRoundCorner',
                },
                {
                    filename: 'passResetIllustration.png',
                    path: path.join(
                        process.cwd(),
                        'public/static/images/password_reset.png',
                    ),
                    cid: 'passResetIllustration',
                },
            ],
        });
        delete newOtp.value;
        return newOtp;
    }

    async createAndSendUserSmsOtp(userOtpMailData: {
        user: any;
        email: string;
        subject: string;
        heading: string;
        details: string;
    }): Promise<any> {
        const otpValue = generateDigits(4);
        const newOtp = await this.prisma.otpCode.create({
            data: {
                user: {
                    connect: {
                        id: userOtpMailData.user.id
                    }
                },
                expired: false,
                value: await hashString(otpValue),
                expiryDate: addSeconds(new Date(), this.otpCodeExpiresIn).toISOString(),
            }
        })
        await this.smsService.sendSMS({
            sender: 'ANaGEM',
            to: `${userOtpMailData.user.phoneNumber}`,
            content: `Votre code de vérification est : ${otpValue}`,
        });
        delete newOtp.value;
        return newOtp;
    }

    async sendPasswordResetLinkInBackground(passwordResetEmailData: {
        link: string;
        email: string;
    }): Promise<any> {
        this.userMails.add('passwordResetLinkMailing', passwordResetEmailData, { removeOnComplete: true, removeOnFail: true });
        return;
    }

    async sendPasswordResetLinkInBackgroundRmq(passwordResetEmailData: {
        link: string;
        email: string;
    }): Promise<any> {
        await this.amqpConnection.publish(
            'user-manager-exchange', 'password-reset-link-mailing', passwordResetEmailData);
        return;
    }

    async sendPasswordInBackground(passwordResetEmailData: {
        password: string;
        email: string;
    }): Promise<any> {
        this.userMails.add('passwordMailing', passwordResetEmailData, { removeOnComplete: true, removeOnFail: true });
        return;
    }

    async sendOtpInBackground(userOtpMailData: {
        user: any;
        email: string;
    }): Promise<any> {
        this.userMails.add('otpMailing', userOtpMailData, { removeOnComplete: true, removeOnFail: true });
        return;
    }

    async sendPasswordInBackgroundRmq(passwordResetEmailData: {
        password: string;
        email: string;
    }): Promise<any> {
        await this.amqpConnection.publish(
            'user-manager-exchange', 'password-mailing', passwordResetEmailData);
        return;
    }

    async resetPasswordWithToken(
        resetPasswordDto: ResetPasswordDto,
    ): Promise<UserCreateResponseDto> {
        const passwordResetInfo = await this.passwordResetService.findOneByTokenAndEmail(
            resetPasswordDto.passwordResetToken,
            resetPasswordDto.email
        );
        if (
            !isDatePassed(passwordResetInfo.expiryDate) &&
            !passwordResetInfo.expired
        ) {
            try {
                const updatedUser = await this.updateUser(
                    { password: resetPasswordDto.newPassword },
                    passwordResetInfo.user.id,
                );
                await this.prisma.passwordReset.update({
                    where: {
                        id: passwordResetInfo.id
                    },
                    data: {
                        expired: true
                    }
                })
                return updatedUser;
            } catch (error) {
                console.log(error);
                throw new BadRequestException({
                    message: `An error occured. Stack trace ${error.detail ?? error}`,
                    code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                    clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
                });
            }
        }
        throw new BadRequestException(
            `An error occured. Password reset token already used or expired`,
        );
    }

    async resetPasswordWithPhone(
        resetPasswordDto: ResetPasswordWithPhoneDto,
    ): Promise<UserCreateResponseDto> {
        try {
            const user = await this.findOneByPhone(resetPasswordDto.phoneNumber);
            const updatedUser = await this.updateUser(
                { password: resetPasswordDto.newPassword },
                user.id,
            );
            return updatedUser;
        } catch (error) {
            console.log(error);
            throw new BadRequestException({
                message: `An error occured during the password reset`,
                code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
            });
        }
    }

    async inAppResetPassword(
        resetPasswordDto: InAppResetPasswordDto,
    ): Promise<UserCreateResponseDto> {
        let user: any;
        try {
            user = await this.authService.validateUserAccount(
                resetPasswordDto.email,
                resetPasswordDto.currentPassword,
            );
        } catch (error) {
            throw new BadRequestException({
                message: `Error resetting password. Current password or email incorrect`,
                code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
            });
        }
        try {
            const updatedUser = await this.updateUser(
                { password: resetPasswordDto.newPassword },
                user?.id,
            );
            return updatedUser;
        } catch (error) {
            console.log(error);
            throw new BadRequestException({
                message: `An error occured while reseting the password`,
                code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
            });
        }
    }

    async resetPasswordSimple(
        resetPasswordDto: FirstResetPasswordDto,
    ): Promise<UserCreateResponseDto> {
        let user = await this.prisma.user.findFirst({
            where: {
                email: resetPasswordDto.email
            }
        });
        if (!user) {
            throw new NotFoundException({
                message: `User with email ${resetPasswordDto.email} not found`,
                code: ERROR_MESSAGES.USER_NOT_FOUND,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.USER_NOT_FOUND]
            });
        }
        try {
            const updatedUser = await this.prisma.user.update({
                where: {
                    id: user.id
                },
                data: {
                    password: await hashString(resetPasswordDto.newPassword),
                }
            })
            delete updatedUser.password;
            return updatedUser as any as UserCreateResponseDto;
        } catch (error) {
            console.log(error)
            throw new BadRequestException({
                message: `An error occured while reseting the password`,
                code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
            });
        }
    }

    async resetPasswordOnFirstLogin(
        resetPasswordDto: FirstResetPasswordDto,
        user?: any
    ): Promise<UserCreateResponseDto> {
        if (user?.email !== resetPasswordDto.email) {
            throw new BadRequestException({
                message: `Email address mismatch. Cannot proceed to password reset`,
                code: 'EMAIL_ADDRESS_MISMATCH',
                clientMessage: 'Les adresses e-mail ne correspondent pas. Vous ne pouvez pas réinitialiser le mot de passe'
            })
        }
        try {
            const updatedUser = await this.prisma.user.update({
                where: {
                    email: resetPasswordDto.email
                },
                data: {
                    password: await hashString(resetPasswordDto.newPassword),
                    active: true,
                    status: UserStatus.ENABLED,
                    passwordChangedOnFirstLogin: new Date().toISOString(),
                }
            })
            await firstValueFrom(this.connectorService.getClient(MicroservicesDescriptors.CORE_SERVICE.injectionToken)
                .send({ cmd: 'enable-user-by-user-manager-id' }, { userManagerId: updatedUser.id })
                .pipe(
                    timeout(5000),
                    catchError(error => {
                        console.log(error)
                        throw new BadRequestException({
                            message: `An error occured while reseting the password`,
                            code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                            clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
                        })
                    }),
                    defaultIfEmpty(undefined)
                )
            );
            delete updatedUser.password;
            return updatedUser as any as UserCreateResponseDto;
        } catch (error) {
            throw new BadRequestException({
                message: `An error occured while reseting the password`,
                code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
            });
        }
    }

    async resetPasswordOnFirstLoginUsingOtp(
        resetPasswordDto: ResetPasswordWithPhoneDto,
        user?: any
    ): Promise<UserCreateResponseDto> {
        if (user?.phoneNumber !== resetPasswordDto.phoneNumber) {
            throw new BadRequestException({
                message: `Phone number mismatch. Cannot proceed to password reset`,
                code: 'PHONE_NUMBER_MISMATCH',
                clientMessage: 'Les numéros de téléphone ne correspondent pas. Vous ne pouvez pas réinitialiser le mot de passe'
            })
        }
        try {
            const updatedUser = await this.prisma.user.update({
                where: {
                    phoneNumber: resetPasswordDto.phoneNumber
                },
                data: {
                    password: await hashString(resetPasswordDto.newPassword),
                    active: true,
                    status: UserStatus.ENABLED,
                    passwordChangedOnFirstLogin: new Date().toISOString(),
                }
            })
            delete updatedUser.password;
            return updatedUser as any as UserCreateResponseDto;
        } catch (error) {
            throw new BadRequestException({
                message: `An error occured while reseting the password`,
                code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
            });
        }
    }

    async updateUser(
        updateUserDto: UpdateUserDto,
        userId: string,
    ): Promise<UserCreateResponseDto> {
        try {
            let dbUser: any;
            if (updateUserDto.password) {
                updateUserDto.password = await hashString(updateUserDto.password);
                dbUser = await this.findOneById(userId);
            }
            (updateUserDto as any).roleId = (updateUserDto as any).role;
            delete updateUserDto.role;
            const user = await this.prisma.user.update({
                where: {
                    id: userId
                },
                data: {
                    ...updateUserDto,
                    passwordChangedOnFirstLogin:
                        dbUser?.passwordChangedOnFirstLogin === false
                            ? true
                            : dbUser?.passwordChangedOnFirstLogin,
                    updatedBy: userId,
                    updatedAt: new Date().toISOString(),
                } as any
            })
            delete user.password;
            return user as any as UserCreateResponseDto;
        } catch (error) {
            console.log("error", error)
            throw new BadRequestException({
                message: `An error occured during the update`,
                code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
            });
        }
    }

    async incrementUserNotificationsCount(userId: string): Promise<UserCreateResponseDto> {
        try {
            const user = await this.findOneById(userId);
            const updatedUser = await this.prisma.user.update({
                where: {
                    id: userId
                },
                data: {
                    notificationsCount: user.notificationsCount + 1,
                }
            })
            delete updatedUser.password;
            return updatedUser as any as UserCreateResponseDto;
        } catch (error) {
            console.log("error", error)
            throw new BadRequestException({
                message: `An error occured during the update`,
                code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
            });
        }
    }

    async resetUserNotificationsCount(userId: string): Promise<UserCreateResponseDto> {
        try {
            const user = await this.findOneById(userId);
            const updatedUser = await this.prisma.user.update({
                where: {
                    id: userId
                },
                data: {
                    notificationsCount: 0,
                }
            })
            delete updatedUser.password;
            return updatedUser as any as UserCreateResponseDto;
        } catch (error) {
            console.log("error", error)
            throw new BadRequestException({
                message: `An error occured during the update`,
                code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
            });
        }
    }

    async delete(request: any, userId: string): Promise<UserDto> {
        const user = await this.findOneById(userId);
        try {
            const deleted = await this.prisma.user.update({
                where: {
                    id: userId
                },
                data: {
                    deleted: true,
                    email: `${user.email}-deleted-${Date.now()}`,
                    firstName: `${user.firstName}-deleted-${Date.now()}`,
                    lastName: `${user.lastName}-deleted-${Date.now()}`,
                    phoneNumber: `${user.phoneNumber}-deleted-${Date.now()}`,
                    ...(user.npi ? { nip: `${user.npi}-deleted-${Date.now()}` } : {}),
                    deletedAt: new Date().toISOString(),
                    deletedBy: request?.user?.id,
                }
            })
            return deleted;
        } catch (error) {
            throw new BadRequestException({
                message: `An error occured during the deletion of the user`,
                code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
                clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
            });
        }
    }
}
