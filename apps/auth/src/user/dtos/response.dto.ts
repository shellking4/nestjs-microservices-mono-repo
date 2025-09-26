import { UserStatus } from "@prisma/client";

export class SigninResponseDto {
    accessToken: string;
    tokenExpiresIn: string;
    user: UserDto
}

export class OTPRequestResponseDto {
    createdAt: string;
}


export class UserCreateResponseDto {
    id?: string;
    firstName: string;
    lastName: string;
    email: string;
    gender: string;
    phoneNumber: string;
    profilePicture: string;
    role: string;
    active: boolean;
    lastLogin: string;
    site?: string;
    createdAt: string;
}

export class GetRoleDto {
    id: string;
    name: string;
    description: string;
    accessLevels?: GetAccessLevelDto[]
}

export class GetAccessLevelDto {
    id: string;
    name: string;
    appRoute?: string;
    menuIconClass?: string;
    description?: string;
}

export class GetUpdatedRoleDto {
    id?: string;
    name?: string;
    description?: string;
}

export class GetUpdatedAccessLevelDto {
    id?: string;
    name?: string;
    appRoute?: string;
    menuIconClass?: string;
    description?: string;
}

export class UserDto {
  id: string;
  firstName?: string;
  lastName?: string;
  npi?: string;
  email?: string;
  phoneNumber?: string;
  gender?: string;
  profilePicture?: string;
  createdAt?: string | Date;
  lastLogin?: string;
  passwordChangedOnFirstLogin?: Date;
  firstLogin?: boolean;
  role?: GetRoleDto;
  status?: UserStatus;
  notificationsCount?: number;
}