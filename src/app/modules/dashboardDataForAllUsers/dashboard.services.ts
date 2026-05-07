import { certificationStatus } from '@prisma/client';
import prisma from '../../../shared/ommitedPrisma';
import { startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';

const getDashboardDataForAdmin = async () => {
  const totalUsers = await prisma.user.count();
  const totalCourses = await prisma.course.count();
  const totalCertifications = await prisma.certification.count();
  const totalAccreditationAgents = await prisma.accreditationAgent.count();

  return {
    totalUsers,
    totalCourses,
    totalCertifications,
    totalAccreditationAgents,
  };
};

const getDashboardEarningsForAdmin = async (filter: 'monthly' | 'yearly') => {
  const now = new Date();

  let startDate: Date;
  let endDate: Date;
  let groupBy: 'day' | 'month';

  if (filter === 'monthly') {
    startDate = startOfMonth(now);
    endDate = endOfMonth(now);
    groupBy = 'day';
  } else {
    startDate = startOfYear(now);
    endDate = endOfYear(now);
    groupBy = 'month';
  }

  // Get subscriptions created in the current month/year
  const subscriptions = await prisma.userSubscription.findMany({
    where: {
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
      status: 'ACTIVE',
    },
    select: {
      price: true,
      createdAt: true,
    },
  });

  // Initialize earnings object
  const earnings: Record<string, number> = {};

  subscriptions.forEach(sub => {
    const date = new Date(sub.createdAt);
    const key =
      groupBy === 'day'
        ? date.getDate().toString().padStart(2, '0')
        : (date.getMonth() + 1).toString().padStart(2, '0');

    if (!earnings[key]) earnings[key] = 0;
    earnings[key] += sub.price;
  });

  // Prepare chart-friendly data
  const formattedData =
    groupBy === 'day'
      ? Array.from({ length: 31 }, (_, i) => {
          const day = (i + 1).toString().padStart(2, '0');
          return {
            label: day,
            earning: earnings[day] || 0,
          };
        })
      : Array.from({ length: 12 }, (_, i) => {
          const month = (i + 1).toString().padStart(2, '0');
          return {
            label: month,
            earning: earnings[month] || 0,
          };
        });

  const totalEarning = subscriptions.reduce((sum, s) => sum + s.price, 0);

  return {
    totalEarning,
    data: formattedData,
  };
};

const accreditationDashboardCounts = async (userId: string) => {
  const totalCourses = await prisma.course.count({
    where: { userId },
  });
  const totalCaseStudies = await prisma.case.count({
    where: { userId },
  });

  return {
    totalCourses,
    totalCaseStudies,
  };
};

const dashboardDataForUser= async (userId: string) => {
  const accreditationCounts = await prisma.accreditationAgent.count({
    where: { userId },
  });
  const totalCPDHours = await prisma.certification.aggregate({
    where: { userId },
    _sum: {
      CPDHours: true,
    },
  });
const subscription = await prisma.userSubscription.findFirst({
    where: {
      userId,
    },
  });
  const activeCertificates = await prisma.certification.count({
    where: {
      userId,
      status: certificationStatus.APPROVED,
    },
  });
  const pendingCertificates = await prisma.certification.count({
    where: {
      userId,
      status: certificationStatus.PENDING,
    },
  });

  return {
    accreditationCounts,
    subscription,
    totalCPDHours: totalCPDHours._sum.CPDHours || 0,
    activeCertificates,
    pendingCertificates,
  };
};


export const dashboardDataForAllUsersService = {
  getDashboardDataForAdmin,
  getDashboardEarningsForAdmin,
  accreditationDashboardCounts,
  dashboardDataForUser,
};
