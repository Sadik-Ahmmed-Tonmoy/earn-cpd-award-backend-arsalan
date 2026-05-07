import { certificationLevel, certificationStatus } from '@prisma/client';
import ApiError from '../../../errors/ApiErrors';
import uploadToDigitalOcean from '../../../helpars/uploadToDigitalOcean';
import prisma from '../../../shared/ommitedPrisma';
import { deleteFromDigitalOceanAWS } from '../../utils/uploadToDigitalOceanAWS';

const generateCertificateId = (
  userId: string,
  certificationLevel: string,
): string => {
  const timestamp = new Date().getFullYear();
  return `CPD-${certificationLevel.slice(0, 3)}-${timestamp}-${Math.floor(Math.random() * 10000)}`;
};

const createCertification = async (
  userId: string,
  files: any,
  payload: any,
) => {
  let uploadedDocumentUrls: string[] = [];
  const documents = files?.documents || [];

  const certificateId = generateCertificateId(
    userId,
    payload.certificationLevel,
  );

  try {
    for (const file of documents) {
      const documentUrl = await uploadToDigitalOcean(file);
      uploadedDocumentUrls.push(documentUrl);
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    const newCertification = await prisma.certification.create({
      data: {
        fullName: payload.fullName,
        jobTitle: payload.jobTitle,
        certificationLevel: payload.certificationLevel,
        CPDHours: payload.CPDHours,
        phoneNumber: payload.phoneNumber,
        documents: uploadedDocumentUrls,
        notes: payload.notes,
        certificateId,
        applyProcess: 'DIRECT',
        user: { connect: { id: userId } },
      },
    });
    return newCertification;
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

// {
//   "fullName": "tanvir Ahmmed hridoy",
//   "jobTitle": "Senior Trainer",
//   "certificationLevel": "STANDARD",
//   "CPDHours": 45,
//   "phoneNumber": "+8801771234567",
//   "notes": "Experienced trainer specializing in MERN stack development and software architecture."
// }
const applyCertificateForActivity = async (userId: string, payload: any) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    const certificateId = generateCertificateId(
      userId,
      payload.certificationLevel,
    );

    const newCertification = await prisma.certification.create({
      data: {
        fullName: payload.fullName,
        jobTitle: payload.jobTitle,
        certificationLevel: payload.certificationLevel,
        CPDHours: payload.CPDHours,
        phoneNumber: payload.phoneNumber,
        notes: payload.notes,
        certificateId,
        applyProcess: 'ACTIVITY',
        status: certificationStatus.APPROVED,
        user: { connect: { id: userId } },
      },
    });

    return newCertification;
  } catch (error) {
    throw error;
  }
};

const getCertificateByCertificateId = async (certificateId: string) => {
  const certificate = await prisma.certification.findUnique({
    where: { certificateId },
    include: {
      user: {
        select: {
          userProfile: {
            select: {
              professionalSector: true,
            },
          },
        },
      },
    },
  });

  if (!certificate) {
    throw new ApiError(404, 'Certificate not found');
  }
  return certificate;
};

const getAllCertificatesForAdmin = async (
  page: number,
  limit: number,
  filter: certificationStatus | 'ALL' | undefined,
  searchTerm: string | undefined,
) => {
  const where: any =
    filter && filter !== 'ALL'
      ? {
          OR: [{ status: filter as certificationStatus }],
          applyProcess: 'DIRECT',
        }
      : { applyProcess: 'DIRECT' };

  if (searchTerm) {
    where.AND = [
      ...(where.AND || []),
      { fullName: { contains: searchTerm, mode: 'insensitive' } },
    ];
  }

  const certificates = await prisma.certification.findMany({
    where,
    skip: (page - 1) * limit,
    take: limit,
    include: {
      user: {
        select: {
          id: true,
          email: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  const total = await prisma.certification.count({ where });
  return {
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    data: certificates,
  };
};

const getAllCertificates = async (
  page: number,
  limit: number,
  searchTerm: string | undefined,
  certificationLevel: certificationLevel | undefined,
  professionalSector: string | undefined,
  country: string | undefined,
) => {
  const where: any = {
    AND: [
      searchTerm
        ? { fullName: { contains: searchTerm, mode: 'insensitive' } }
        : {},
      certificationLevel
        ? {
            certificationLevel: {
              equals: certificationLevel,
            },
          }
        : {},
      professionalSector
        ? {
            user: {
              userProfile: {
                professionalSector: {
                  contains: professionalSector,
                  mode: 'insensitive',
                },
              },
            },
          }
        : {},
      country
        ? {
            user: {
              userProfile: {
                country: { contains: country, mode: 'insensitive' },
              },
            },
          }
        : {},
    ],
  };

  const certificates = await prisma.certification.findMany({
    where: {
      ...where,
      status: certificationStatus.APPROVED,
      isHidden: false,
    },
    skip: (page - 1) * limit,
    take: limit,
    select: {
      id: true,
      fullName: true,
      jobTitle: true,
      certificationLevel: true,
      CPDHours: true,
      phoneNumber: true,
      documents: true,
      notes: true,
      certificateId: true,
      status: true,
      isHidden: true,
      createdAt: true,
      updatedAt: true,
      user: {
        select: {
          id: true,
          email: true,
          userProfile: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              professionalSector: true,
              country: true,
            },
          },
        },
      },
    },
  });
  const total = await prisma.certification.count({
    where: {
      ...where,
      status: certificationStatus.APPROVED,
      isHidden: false,
    },
  });
  return {
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    data: certificates,
  };
};

const getAllMyCertificates = async (
  userId: string,
  page: number,
  limit: number,
) => {
  const certificates = await prisma.certification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    skip: (page - 1) * limit,
    take: limit,
    include: {
      user: {
        select: {
          id: true,
          subscription: {
            select: {
              id: true,
              subscriptionName: true,
              status: true,
            },
          },
        },
      },
    },
  });
  const total = await prisma.certification.count({
    where: { userId },
  });
  return {
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    data: certificates,
  };
};

const getAllMyApprovedCertificates = async (
  userId: string,
  page: number,
  limit: number,
) => {
  const certificates = await prisma.certification.findMany({
    where: { userId, status: certificationStatus.APPROVED },
    skip: (page - 1) * limit,
    take: limit,
  });
  const total = await prisma.certification.count({
    where: { userId, status: certificationStatus.APPROVED },
  });
  return {
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    data: certificates,
  };
};

const approveCertificationByAdmin = async (
  id: string,
  status: certificationStatus,
) => {
  const certificate = await prisma.certification.update({
    where: { id },
    data: { status },
  });
  return certificate;
};

const hideCertificationByAdmin = async (id: string, isHidden: boolean) => {
  const certificate = await prisma.certification.update({
    where: { id },
    data: { isHidden },
  });
  return certificate;
};

export const CertificationService = {
  createCertification,
  applyCertificateForActivity,
  getCertificateByCertificateId,
  getAllCertificatesForAdmin,
  getAllCertificates,
  getAllMyCertificates,
  getAllMyApprovedCertificates,
  approveCertificationByAdmin,
  hideCertificationByAdmin,
};
