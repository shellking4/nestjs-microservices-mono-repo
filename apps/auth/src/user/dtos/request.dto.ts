import { ApiProperty } from '@nestjs/swagger';
import { ModuleKey, ModuleName } from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
} from 'class-validator';
import { Gender } from '../../commons/enums/gender.enum';
import { Action } from '../../commons/enums/action.enum';


export class FetchPaginatedDataDto {
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    @Transform(({ value }) => Math.abs(value))
    skip?: number;
  
    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    take?: number;
  
    @IsOptional()
    @IsString()
    q?: string;
  
    @IsOptional()
    @IsDateString()
    startDate?: Date;
  
    @IsOptional()
    @IsDateString()
    endDate?: Date;
  
    /**
     * Default, not applied when searching with "q"
     * @default desc
     */
    @IsOptional()
    @IsIn(['ASC', 'DESC'])
    @IsString()
    'orderBy[createdAt]'?: 'ASC' | 'DESC';
  }
  
export class AuthenticateUserDto {
  username: string;
  password: string;
}

export class AuthenticateUserWithGouvAdDto {
  code: string;
}

export class GetOtpDto {
  @IsString()
  username: string;
}

export class RequestPwdResetDto {
  @IsNotEmpty({ message: 'Veuillez spécifier votre ifu' })
  @IsString({ message: 'Veuillez spécifier votre ifu' })
  @MinLength(12, { message: 'Veuillez respecter la taille du numero ifu' })
  ifu: string;

  @IsNotEmpty({ message: 'Veuillez spécifier votre numero de téléphone' })
  @IsString({ message: 'Veuillez spécifier votre numéro de téléphone' })
  phoneNumber: string;
}

export class AuthenticateUserWithOtpDto {
  otp: string;
  email: string;
  createdAt: string;
}

export class AuthenticateUserWithIfuDto {
  ifu: string;
  password: string;
}

export class CreatePasswordResetDto {
  @IsNotEmpty({ message: 'Veuillez spécifier votre email' })
  @IsString({ message: 'Veuillez spécifier votre email' })
  @IsEmail({}, { message: 'Veuillez entrer un mail valide' })
  email: string;
}

export class CreateUserDto {
  @IsString()
  @IsOptional()
  firstname?: string;

  @IsString()
  @IsOptional()
  lastname?: string;

  @IsEnum(Gender)
  @IsOptional()
  gender?: Gender;

  @IsEmail()
  email: string;

  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @IsString()
  @IsOptional()
  npi?: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;

  // @MinLength(12)
  @IsOptional()
  password?: string;

  @ApiProperty({
    description: 'The UUID of the role of the user being created',
    format: 'uuid',
    example: '4e3e43e4-91ce-f7ee-959e-7f2cccc73c2f',
  })
  @IsString()
  role: string;
}

export class RequestPasswordResetLinkDto {
  @IsNotEmpty({ message: 'Veuillez spécifier votre email' })
  @IsString({ message: 'Veuillez spécifier votre email' })
  @IsEmail({}, { message: 'Veuillez entrer un mail valide' })
  email: string;

  @IsNotEmpty({
    message:
      "Veuillez spécifier l'uri de changement de mot de passe sur le frontend",
  })
  @IsString({
    message: 'Veuillez spécifier une valeur en chaînes de caractères',
  })
  frontendPwdResetUri: string;
}

export class RequestPasswordResetEmailOtpDto {
  @IsNotEmpty({ message: 'Veuillez spécifier l\'adresse email' })
  @IsString({ message: 'Veuillez spécifier une chaîne de caractère valide' })
  @IsEmail({}, { message: 'Veuillez entrer un email valide' })
  email: string;
}


export class RequestPasswordResetSmsOtpDto {
  @IsNotEmpty({ message: 'Veuillez spécifier le numero de téléphone' })
  @IsString({ message: 'Veuillez spécifier une chaîne de caractère valide' })
  phoneNumber: string;
}

export class CheckOtpValidityDto {
  @IsNotEmpty({ message: "Veuillez spécifier l'otp" })
  @IsString({ message: "Veuillez spécifier l'otp" })
  @MinLength(4, { message: "Veuillez respecter la taille de l'otp" })
  otp: string;

  @IsOptional()
  @IsString({ message: "Veuillez spécifier l'addresse email" })
  email?: string;

  @IsOptional()
  @IsString({ message: "Veuillez spécifier la date de création de l'otp" })
  createdAt?: string;
}

export class ResetPasswordWithOtpDto extends AuthenticateUserWithOtpDto {
  @IsNotEmpty({ message: 'Veuillez renseigner le nouveau mot de passe' })
  @IsString({ message: 'Veuillez spécifier le nouveau mot de passe' })
  newPassword: string;

  @IsNotEmpty({ message: "Veuillez renseigner l'adresse email de l'utilisateur" })
  @IsString({ message: "Veuillez renseigner l'adresse email de l'utilisateur" })
  email: string;
}

export class ResetPasswordWithIfuDto {
  @IsNotEmpty({ message: 'Veuillez spécifier votre ifu' })
  @IsString({ message: 'Veuillez spécifier votre ifu' })
  @MinLength(12, { message: 'Veuillez respecter la taille du numero ifu' })
  ifu: string;

  @IsNotEmpty({ message: 'Veuillez renseigner le nouveau mot de passe' })
  @IsString({ message: 'Veuillez spécifier le nouveau mot de passe' })
  newPassword: string;
}

export class ResetPasswordDto {
  @IsNotEmpty({ message: 'Veuillez renseigner le nouveau mot de passe' })
  @IsString({ message: 'Veuillez spécifier le nouveau mot de passe' })
  newPassword: string;

  @IsNotEmpty({ message: 'Veuillez spécifier votre token' })
  @IsString({ message: 'Veuillez spécifier votre token' })
  passwordResetToken: string;

  @IsNotEmpty({ message: 'Veuillez spécifier votre email' })
  @IsString({ message: 'Veuillez spécifier votre email' })
  @IsEmail({}, { message: 'Veuillez entrer un mail valide' })
  email: string;
}

export class FirstResetPasswordDto {
  @IsNotEmpty({ message: 'Veuillez renseigner le nouveau mot de passe' })
  @IsString({ message: 'Veuillez spécifier le nouveau mot de passe' })
  newPassword: string;

  @IsNotEmpty({ message: 'Veuillez spécifier votre email' })
  @IsString({ message: 'Veuillez spécifier votre email' })
  @IsEmail({}, { message: 'Veuillez entrer un mail valide' })
  email: string;
}

export class ResetPasswordWithTokenDto {
  @IsNotEmpty({ message: 'Veuillez renseigner le nouveau mot de passe' })
  @IsString({ message: 'Veuillez spécifier le nouveau mot de passe' })
  newPassword: string;

  @IsNotEmpty({ message: 'Veuillez renseigner le token de changement de mot de passe' })
  @IsString({ message: 'Veuillez renseigner le token de changement de mot de passe' })
  token: string;

  @IsNotEmpty({ message: 'Veuillez spécifier votre email' })
  @IsString({ message: 'Veuillez spécifier votre email' })
  @IsEmail({}, { message: 'Veuillez entrer un mail valide' })
  email: string;
}

export class ResetPasswordWithPhoneDto {
  @IsNotEmpty({ message: 'Veuillez renseigner le nouveau mot de passe' })
  @IsString({ message: 'Veuillez spécifier le nouveau mot de passe' })
  newPassword: string;

  @IsNotEmpty({ message: 'Veuillez spécifier votre email' })
  @IsString({ message: 'Veuillez spécifier votre email' })
  phoneNumber: string;
}

export class InAppResetPasswordDto {
  @IsNotEmpty({ message: "Veuillez renseigner l'email" })
  @IsString({ message: "Veuillez renseigner l'email" })
  @IsEmail({}, { message: 'Veuillez entrer un mail valide' })
  email: string;

  @IsNotEmpty({ message: 'Veuillez renseigner le mot de passe actuel' })
  @IsString({ message: 'Veuillez spécifier le mot de passe actuel' })
  currentPassword: string;

  @IsNotEmpty({ message: 'Veuillez renseigner le nouveau mot de passe' })
  @IsString({ message: 'Veuillez spécifier le nouveau mot de passe' })
  newPassword: string;
}

export class VerifyEmailDto {
  user: CreateUserDto;
  token: string;
}

export class CreateRoleDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsOptional()
  @ArrayMinSize(1)
  @IsString({ each: true })
  accessLevels?: string[];
}

export class UpdateRoleDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsOptional()
  @ArrayMinSize(1)
  @IsString({ each: true })
  accessLevels?: string[];
}

export class CreateAccessLevelDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  key: string;

  @IsString()
  @IsNotEmpty()
  moduleKey: ModuleKey;

  @IsString()
  @IsNotEmpty()
  moduleName: ModuleName;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  appRoute?: string;

  @IsBoolean()
  @IsOptional()
  internal?: boolean;

  @IsArray()
  @IsOptional()
  @ArrayMinSize(1)
  @IsString({ each: true })
  allowedAppRoutes?: string[];

  @IsArray()
  @IsOptional()
  @ArrayMinSize(1)
  @IsString({ each: true })
  allowedApiRoutes?: string[];

  @IsArray()
  @IsOptional()
  @ArrayMinSize(1)
  @IsEnum(Action, { each: true })
  @Type(() => String)
  allowedActions?: Action[];

  @IsArray()
  @IsOptional()
  @ArrayMinSize(1)
  @IsEnum(Action, { each: true })
  @Type(() => String)
  allowedFields?: string[];

  @IsArray()
  @IsOptional()
  @ArrayMinSize(1)
  @IsString({ each: true })
  entities?: string[];

  @IsString()
  @IsOptional()
  menuIconClass?: string;

  @IsString()
  @IsOptional()
  role?: string;
}

export class UpdateAccessLevelDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  appRoute?: string;

  @IsArray()
  @IsOptional()
  @ArrayMinSize(1)
  @IsString({ each: true })
  allowedAppRoutes?: string[];

  @IsArray()
  @IsOptional()
  @ArrayMinSize(1)
  @IsString({ each: true })
  allowedApiRoutes?: string[];

  @IsArray()
  @IsOptional()
  @ArrayMinSize(1)
  @IsEnum(Action, { each: true })
  @Type(() => String)
  allowedActions?: Action[];

  @IsArray()
  @IsOptional()
  @ArrayMinSize(1)
  @IsEnum(Action, { each: true })
  @Type(() => String)
  allowedFields?: string[];

  @IsArray()
  @IsOptional()
  @ArrayMinSize(1)
  @IsString({ each: true })
  entities?: string[];
}

export class RemoveAccessLevelFromRoleDto {
  @IsString()
  @IsUUID()
  role: string;

  @IsString()
  @IsUUID()
  accessLevel: string;
}

export class UpdateUserDtoV1 {
  @IsString()
  @IsOptional()
  firstname?: string;

  @IsString()
  @IsOptional()
  lastname?: string;

  @IsEnum(Gender)
  @IsOptional()
  gender?: Gender;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsString()
  @IsOptional()
  npi?: string;

  @MinLength(12)
  @IsOptional()
  password?: string;

  @IsString()
  @IsOptional()
  role?: string;
}

export class UpdateUserDto {
  @IsString()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsEnum(Gender)
  @IsOptional()
  gender?: Gender;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsString()
  @IsOptional()
  npi?: string;

  @MinLength(12)
  @IsOptional()
  password?: string;

  @IsString()
  @IsOptional()
  role?: string;

  @IsNumber()
  @IsOptional()
  notificationsCount?: number;
}

export interface SmsDataSpecs {
    sender?: string,
    to?: string,
    subject?: string,
    content?: string
}

export interface MailDataSpecs {
    mailToEmailAddress?: string,
    mailSubject?: string,
    mailSender?: string,
    mailTemplate?: string,
    mailContextData?: any,
    attachments?: { filename: string, path: string, cid: string }[]
}

export class FetchPaginatedUsersDataDto extends FetchPaginatedDataDto {
    @IsOptional()
    @IsBoolean()
    @Transform(({ value }) => {
      if (value === 'true') return true;
      if (value === 'false') return false;
      return value;
    })
    active?: boolean;
  
    @ApiProperty({
      description: 'list of status to filter on',
      format: 'UserStatus[]',
      example: 'enabled,pending',
    })
    @IsArray()
    @IsString({ each: true })
    @ArrayUnique()
    @ArrayMinSize(1)
    @Transform(({ value }) => value.trim().split(','))
    @IsOptional()
    status?: string[];
  
    @ApiProperty({
      description: 'The UUID of the role',
      format: 'uuid',
      example: '4e3e43e4-91ce-f7ee-959e-7f2cccc73c2f',
    })
    @IsOptional()
    @IsString()
    @IsUUID()
    role?: string;
  
    @ApiProperty({
      description: 'The UUIDs of the roles to filter on',
      format: 'uuid[]',
      example:
        '4e3e43e4-91ce-f7ee-959e-7f2cccc73c2f,f2cccc73c2f-91ce-f7ee-959e-7f2cccc73c2f',
    })
    @IsArray()
    @IsString({ each: true })
    @IsUUID(undefined, { each: true })
    @ArrayUnique()
    @ArrayMinSize(1)
    @Transform(({ value }) => value.trim().split(','))
    @IsOptional()
    roles?: string[];
  }
