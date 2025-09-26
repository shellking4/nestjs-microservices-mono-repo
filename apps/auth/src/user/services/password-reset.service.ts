import { BadRequestException, forwardRef, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { UserService } from './user.service';
import { CreatePasswordResetDto } from '../dtos/request.dto';
import { addHours } from 'date-fns';
import { ERROR_MESSAGE_TRANSLATION, ERROR_MESSAGES } from '@lib/microservice-connector';
import { PrismaService } from '../../prisma/prisma.service';
import { generateUUID } from '../../commons/helpers/util.helper';

@Injectable()
export class PasswordResetService {
  constructor(
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    private readonly prisma: PrismaService,
  ) { }

  async findOneByToken(token: string): Promise<any> {
    // write the prisma counterpart
    const passwordReset = await this.prisma.passwordReset.findFirst({
      where: {
        token: token
      },
      include: {
        user: true
      }
    })
    if (!passwordReset) {
      throw new NotFoundException({
        message: `Password reset with token ${token} is not found`,
        code: ERROR_MESSAGES.AUTH_PASSWORD_RESET_TOKEN_NOT_FOUND,
        clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.AUTH_PASSWORD_RESET_TOKEN_NOT_FOUND]
      });
    }
    return passwordReset;
  }

  async findOneByTokenAndEmail(token: string, email: string): Promise<any> {
    const passwordReset = await this.prisma.passwordReset.findFirst({
      where: {
        token: token,
        user: {
          email: email
        }
      },
      include: {
        user: true
      }
    })
    if (!passwordReset) {
      throw new NotFoundException({
        message: `Password reset with token ${token} is not found`,
        code: ERROR_MESSAGES.AUTH_PASSWORD_RESET_TOKEN_NOT_FOUND,
        clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.AUTH_PASSWORD_RESET_TOKEN_NOT_FOUND]
      });
    }
    return passwordReset;
  }

  async create(createPasswordResetDto: CreatePasswordResetDto): Promise<any> {
    try {
      const user = await this.userService.findOneByEmail(createPasswordResetDto.email);
      const newPasswordReset = await this.prisma.passwordReset.create({
        data: {
          user: {
            connect: {
              id: user.id
            }
          },
          token: generateUUID(),
          expiryDate: (addHours(new Date(), 2)).toISOString()
        }
      });
      (newPasswordReset as any).user = user;
      return newPasswordReset;
    } catch (error) {
      throw new BadRequestException({
        message: `An error occured. Check the full stack trace (${error.detail ?? error})`,
        code: ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED,
        clientMessage: ERROR_MESSAGE_TRANSLATION[ERROR_MESSAGES.UNEXPECTED_ERROR_OCCURRED]
      });
    }
  }
  
}
