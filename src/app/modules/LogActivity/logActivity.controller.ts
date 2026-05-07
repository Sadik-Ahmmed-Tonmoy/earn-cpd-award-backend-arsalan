import httpStatus from 'http-status';
import { Request, Response } from 'express';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { LogActivityService } from './logActivity.service';
import { logStatus } from '@prisma/client';

const createLogActivity = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const {
    title,
    organization,
    activityCategory,
    CPDHours,
    description,
    learningOutcomes,
  } = req.body;

   const files = req.files as {
    documents?: any[];
  };
  const logEntry = await LogActivityService.createLogActivity(
    userId,
    req.body,
    files,
  );
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Activity logged successfully',
    data: logEntry,
  });
});

const getAllMyLogs = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const { page = 1, limit = 10, searchTerm, status } = req.query;

  const logs = await LogActivityService.getAllMyLogs(userId, Number(page), Number(limit), searchTerm as string, status as logStatus | 'ALL');
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Logs retrieved successfully',
    data: logs,
  });
});

const getAllLogsForAdmin = catchAsync(async (req: Request, res: Response) => {
  const { page = 1, limit = 10, filter} = req.query;
    const logs = await LogActivityService.getAllLogsForAdmin(Number(page), Number(limit), filter as logStatus);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Logs retrieved successfully',
        data: logs,
    });
});

const updateLogStatusByAdmin = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;

    const result = await LogActivityService.updateLogStatusByAdmin(id, status);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Log status updated successfully',
        data: result,
    });
});

export const LogActivityController = {
  createLogActivity,
  getAllMyLogs,
  getAllLogsForAdmin,
  updateLogStatusByAdmin,
};