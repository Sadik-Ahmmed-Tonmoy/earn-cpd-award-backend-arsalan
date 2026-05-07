import { logStatus } from '@prisma/client';
import ApiError from '../../../errors/ApiErrors';
import uploadToDigitalOcean from '../../../helpars/uploadToDigitalOcean';
import prisma from '../../../shared/ommitedPrisma';
import { deleteFromDigitalOceanAWS } from '../../utils/uploadToDigitalOceanAWS';

const createLogActivity = async (
  userId: string,
  payload: {
    title: string;
    organization: string;
    activityCategory: string;
    CPDHours: number;
    description: string;
    learningOutcomes: string;
  },
  files: any,
) => {
  let uploadedDocumentUrls: string[] = [];
  const documents = files?.documents || [];

  try {
    for (const file of documents) {
      const documentUrl = await uploadToDigitalOcean(file);
      uploadedDocumentUrls.push(documentUrl);
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    const logEntry = await prisma.logActivity.create({
      data: {
        user: { connect: { id: userId } },
        title: payload.title,
        organization: payload.organization,
        activityCategory: payload.activityCategory,
        CPDHours: payload.CPDHours,
        description: payload.description,
        learningOutcomes: payload.learningOutcomes,
        documents: uploadedDocumentUrls,
      },
    });
    return logEntry;
  } catch (error) {
    const rollbackTasks: Promise<any>[] = [];
    if (uploadedDocumentUrls.length > 0) {
      for (const documentUrl of uploadedDocumentUrls) {
        rollbackTasks.push(
          deleteFromDigitalOceanAWS(documentUrl).catch(() => {}),
        );
      }
    }
    await Promise.all(rollbackTasks);

    throw error;
  }
};

const getAllMyLogs = async (
  userId: string,
  page: number,
  limit: number,
  searchTerm: string,
  status: logStatus | 'ALL',
) => {
  const offset = (page - 1) * limit;
  let where: any = { userId };
  if (searchTerm) {
    where.OR = [
      { title: { contains: searchTerm, mode: 'insensitive' } },
      { organization: { contains: searchTerm, mode: 'insensitive' } },
      { activityCategory: { contains: searchTerm, mode: 'insensitive' } },
      { description: { contains: searchTerm, mode: 'insensitive' } },
      { learningOutcomes: { contains: searchTerm, mode: 'insensitive' } },
    ];
  }
  if (status && status !== 'ALL') {
    where.status = status;
  }
  const [logs, total] = await Promise.all([
    prisma.logActivity.findMany({
      where,
      skip: offset,
      take: limit,
    }),
    prisma.logActivity.count({ where }),
  ]);
  return {
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    data: logs,
  };
};

const getAllLogsForAdmin = async (
  page: number,
  limit: number,
  filter: 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED',
) => {
  const offset = (page - 1) * limit;
  let where = {};
  if (filter === 'ALL') {
    where = {};
  } else {
    where = { status: filter };
  }
  const [logs, total] = await Promise.all([
    prisma.logActivity.findMany({
      where,
      skip: offset,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.logActivity.count({ where }),
  ]);
  return {
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    data: logs,
  };
};

const updateLogStatusByAdmin = async (logId: string, status: logStatus) => {
  const log = await prisma.logActivity.update({
    where: { id: logId },
    data: { status },
  });
  return log;
};

export const LogActivityService = {
  createLogActivity,
  getAllMyLogs,
  getAllLogsForAdmin,
  updateLogStatusByAdmin,
};
