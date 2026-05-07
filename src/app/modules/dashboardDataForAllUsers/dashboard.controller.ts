import { Request, Response } from 'express';
import sendResponse from '../../../shared/sendResponse';
import catchAsync from '../../utils/catchAsync';
import { dashboardDataForAllUsersService } from './dashboard.services';

const getDashboardDataForAdmin = catchAsync(
  async (req: Request, res: Response) => {
    const dashboardData =
      await dashboardDataForAllUsersService.getDashboardDataForAdmin();
    sendResponse(res, {
      statusCode: 200,
      success: true,
      data: dashboardData,
      message: 'Dashboard data retrieved successfully',
    });
  },
);

const getDashboardEarningsForAdmin = catchAsync(
  async (req: Request, res: Response) => {
    const { period } = req.query as { period: "monthly" | "yearly" };
    const earningsData =
      await dashboardDataForAllUsersService.getDashboardEarningsForAdmin(
        period,
      );
    sendResponse(res, {
      statusCode: 200,
      success: true,
      data: earningsData,
      message: 'Earnings data retrieved successfully',
    });
  },
);

const accreditationDashboardCounts = catchAsync(
  async (req: Request, res: Response) => {
    const userId = req.user.id;
    const counts =
      await dashboardDataForAllUsersService.accreditationDashboardCounts(
        userId,
      );
    sendResponse(res, {
      statusCode: 200,
      success: true,
      data: counts,
      message: 'Accreditation dashboard counts retrieved successfully',
    });
  },
);

const dashboardDataForUser = catchAsync(
  async (req: Request, res: Response) => {
    const userId = req.user.id;
    const data =
      await dashboardDataForAllUsersService.dashboardDataForUser(
        userId,
      );
    sendResponse(res, {
      statusCode: 200,
      success: true,
      data: data,
      message: 'User dashboard data retrieved successfully',
    });
  },
);

export const DashboardDataForAllUsersController = {
  getDashboardDataForAdmin,
  getDashboardEarningsForAdmin,
  accreditationDashboardCounts,
  dashboardDataForUser,
};


