import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiErrors';

import { Prisma, UserRole, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { Secret } from 'jsonwebtoken';
import config from '../../../config';
import { deleteFromDigitalOcean } from '../../../helpars/deleteFromDigitalOccean';
import { jwtHelpers } from '../../../helpars/jwtHelpers';
import prisma from '../../../shared/ommitedPrisma';

const updateUserProfile = async (userId: string, payload: any) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  if (payload.profileImage) {
    await deleteFromDigitalOcean(user.profileImage || '').catch(() => {});
    await prisma.user.update({
      where: { id: userId },
      data: { profileImage: payload.profileImage },
    });
  }

  const updatedUser = await prisma.userProfile.upsert({
    where: { userId: userId },
    create: {
      user: { connect: { id: userId } },
      firstName: payload.firstName,
      lastName: payload.lastName,
      country: payload.country,
      timezone: payload.timezone,
      professionalSector: payload.professionalSector,
      specialization: payload.specialization,
      jobTitle: payload.jobTitle,
      location: payload.location,
      professionalSummary: payload.professionalSummary,
    },
    update: {
      firstName: payload.firstName,
      lastName: payload.lastName,
      country: payload.country,
      timezone: payload.timezone,
      professionalSector: payload.professionalSector,
      specialization: payload.specialization,
      jobTitle: payload.jobTitle,
      location: payload.location,
      professionalSummary: payload.professionalSummary,
    },
    include: {
      user: true,
    },
  });

  return updatedUser;
};

const updateAccreditationAgentProfile = async (
  userId: string,
  payload: any,
) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  if (
    user.role !== UserRole.SUPER_ADMIN &&
    user.role !== UserRole.ADMIN &&
    user.role !== UserRole.SUB_ADMIN
  ) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        role: UserRole.ACCREDITATION_AGENT,
        profileImage: payload.profileImage,
      },
    });
  }

  const updatedProfile = await prisma.accreditationAgent.upsert({
    where: { userId: userId },
    create: {
      user: { connect: { id: userId } },
      organizationName: payload.organizationName,
      contactPerson: payload.contactPerson,
      phoneNumber: payload.phoneNumber,
      country: payload.country,
      website: payload.website,
      description: payload.description,
      logo: payload.logo,
      facebookUrl: payload.facebookUrl,
      twitterUrl: payload.twitterUrl,
      linkedinUrl: payload.linkedinUrl,
    },
    update: {
      organizationName: payload.organizationName,
      contactPerson: payload.contactPerson,
      phoneNumber: payload.phoneNumber,
      country: payload.country,
      website: payload.website,
      description: payload.description,
      logo: payload.logo,
      facebookUrl: payload.facebookUrl,
      twitterUrl: payload.twitterUrl,
      linkedinUrl: payload.linkedinUrl,
    },
    include: {
      user: true,
    },
  });

  const accessToken = jwtHelpers.generateToken(
    {
      id: user.id,
      email: user.email,
      role: UserRole.ACCREDITATION_AGENT,
    },
    config.jwt.access_secret as Secret,
    config.jwt.access_expires_in as string,
  );

  const refreshToken = jwtHelpers.generateToken(
    {
      id: user.id,
      email: user.email,
      role: UserRole.ACCREDITATION_AGENT,
    },
    config.jwt.refresh_secret as Secret,
    config.jwt.refresh_expires_in as string,
  );

  return {
    ...updatedProfile,
    accessToken,
    refreshToken,
  };
};

const createSubAdmin = async (payload: any) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: payload.email },
  });

  if (existingUser) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'User with this email already exists',
    );
  }

  if (!payload.email || !payload.password) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Email and Password are required',
    );
  }

  // Hash the password
  const hashedPassword = await bcrypt.hash(payload.password, 12);

  const createSubAdmin = await prisma.$transaction(async TransactionClient => {
    const user = await TransactionClient.user.create({
      data: {
        email: payload.email,
        password: hashedPassword,
        role: UserRole.SUB_ADMIN,
        isVerified: true,
        profileImage: payload.profileImage || null,
      },
    });

    await TransactionClient.subAdmin.create({
      data: {
        user: { connect: { id: user.id } },
        name: payload.name,
      },
    });

    return { ...user, name: payload.name };
  });
  return createSubAdmin;
};

const getAllUsers = async (
  searchTerm: string,
  role: UserRole | undefined,
  page: number,
  limit: number,
) => {
  const whereClause = searchTerm
    ? {
        OR: [
          {
            userProfile: {
              firstName: {
                contains: searchTerm,
                mode: Prisma.QueryMode.insensitive,
              },
            },
          },
          {
            userProfile: {
              lastName: {
                contains: searchTerm,
                mode: Prisma.QueryMode.insensitive,
              },
            },
          },
          {
            accreditationAgent: {
              organizationName: {
                contains: searchTerm,
                mode: Prisma.QueryMode.insensitive,
              },
            },
          },
          {
            email: { contains: searchTerm, mode: Prisma.QueryMode.insensitive },
          },
        ],
      }
    : {};

  if (role) {
    Object.assign(whereClause, { role });
  } else {
    Object.assign(whereClause, {
      role: { in: [UserRole.USER_PROFILE, UserRole.ACCREDITATION_AGENT] },
    });
  }

  const users = await prisma.user.findMany({
    where: whereClause,
    skip: (page - 1) * limit,
    take: limit,
    select: {
      id: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
      profileImage: true,
      status: true,
      userProfile: {
        select: { firstName: true, lastName: true, country: true },
      },
      accreditationAgent: {
        select: { organizationName: true, country: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  const total = await prisma.user.count({ where: whereClause });

  return {
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    data: users,
  };
};

const getUserById = async (id: string) => {
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      admins: true,
      subAdmin: true,
      accreditationAgent: true,
      userProfile: true,
      subscription: true,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  const { userProfile, admins, subAdmin, accreditationAgent, ...rest } = user;

  const formattedDate = {
    ...rest,
    profile: {
      ...userProfile,
      ...admins,
      ...subAdmin,
      ...accreditationAgent,
    },
  };
  return formattedDate;
};

const statusUpdate = async (id: string, status: UserStatus) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  const blockedUser = await prisma.user.update({
    where: { id },
    data: { status },
  });
  return blockedUser;
};

const getAllSubAdmins = async (page: number, limit: number) => {
  const users = await prisma.user.findMany({
    where: { role: UserRole.SUB_ADMIN },
    skip: (page - 1) * limit,
    take: limit,
    include: {
      subAdmin: true,
    },
  });
  const total = await prisma.user.count({
    where: { role: UserRole.SUB_ADMIN },
  });

  return {
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    data: users,
  };
};

export const UserService = {
  createSubAdmin,
  updateUserProfile,
  updateAccreditationAgentProfile,
  getAllUsers,
  getUserById,
  statusUpdate,
  getAllSubAdmins,
};
