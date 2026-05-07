import httpStatus from 'http-status';
import sendResponse from '../../../shared/sendResponse';
import { UserService } from './user.service';
import { Request, Response } from 'express';
import catchAsync from '../../utils/catchAsync';
import uploadToDigitalOcean from '../../../helpars/uploadToDigitalOcean';
import { deleteFromDigitalOcean } from '../../../helpars/deleteFromDigitalOccean';
import { UserRole } from '@prisma/client';

const createSubAdmin = catchAsync(async (req: Request, res: Response) => {
  let uploadedProfileImagesUrls: string | null = null;
  try {
    const file = req.file;
    if (file) {
      uploadedProfileImagesUrls = await uploadToDigitalOcean(file);
      req.body.profileImage = uploadedProfileImagesUrls;
    }
    const result = await UserService.createSubAdmin(req.body);
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: 'Sub-admin created successfully',
      data: result,
    });
  } catch (error) {
    if (uploadedProfileImagesUrls) {
      await Promise.all([
        deleteFromDigitalOcean(uploadedProfileImagesUrls),
      ]).catch(() => {});
    }
    throw error;
  }
});

const updateUserProfile = catchAsync(async (req: Request, res: Response) => {
  let uploadedProfileImagesUrls: string | null = null;
  try {
    const file = req.file;
    if (file) {
      uploadedProfileImagesUrls = await uploadToDigitalOcean(file);
      req.body.profileImage = uploadedProfileImagesUrls;
    }
    const userId = req.user.id;
    const result = await UserService.updateUserProfile(userId, req.body);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'User profile updated successfully',
      data: result,
    });
  } catch (error) {
    if (uploadedProfileImagesUrls) {
      await Promise.all([
        deleteFromDigitalOcean(uploadedProfileImagesUrls),
      ]).catch(() => {});
    }
    throw error;
  }
});

const updateAccreditationAgentProfile = catchAsync(
  async (req: Request, res: Response) => {
    let uploadedProfileImagesUrls: string | null = null;
    try {
      const file = req.file;
      if (file) {
        uploadedProfileImagesUrls = await uploadToDigitalOcean(file);
        req.body.profileImage = uploadedProfileImagesUrls;
      }
      const userId = req.user.id;
      const result = await UserService.updateAccreditationAgentProfile(
        userId,
        req.body,
      );
      sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Accreditation agent profile updated successfully',
        data: result,
      });
    } catch (error) {
      if (uploadedProfileImagesUrls) {
        await Promise.all([
          deleteFromDigitalOcean(uploadedProfileImagesUrls),
        ]).catch(() => {});
      }
      throw error;
    }
  },
);

const getAllUsers = catchAsync(async (req: Request, res: Response) => {
  const searchTerm = (req.query.searchTerm as string) || '';
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 10;
  const role = req.query.role as UserRole | undefined;
  const result = await UserService.getAllUsers(searchTerm, role, page, limit);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Users fetched successfully',
    data: result,
  });
});

const getUserById = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id;
  const result = await UserService.getUserById(id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User fetched successfully',
    data: result,
  });
});

const statusUpdate = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id;
  const status = req.body.status;
  const result = await UserService.statusUpdate(id, status);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User status updated successfully',
    data: result,
  });
});

const getAllSubAdmins = catchAsync(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string, 10) || 1;
  const limit = parseInt(req.query.limit as string, 10) || 10;
  const result = await UserService.getAllSubAdmins(page, limit);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Sub-admins fetched successfully',
    data: result,
  });
});

export const UserController = {
  createSubAdmin,
  updateUserProfile,
  updateAccreditationAgentProfile,
  getAllUsers,
  getUserById,
  statusUpdate,
  getAllSubAdmins,
};
