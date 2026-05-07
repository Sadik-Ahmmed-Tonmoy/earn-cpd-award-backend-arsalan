import ApiError from '../../../errors/ApiErrors';
import { deleteFromDigitalOcean } from '../../../helpars/deleteFromDigitalOccean';
import uploadToDigitalOcean from '../../../helpars/uploadToDigitalOcean';
import prisma from '../../../shared/ommitedPrisma';

const createCaseStudy = async (
  userId: string,
  caseData: {
    title: string;
    subTitle: string;
    description: any;
    image: string;
  },
) => {
    console.log(caseData);
  return prisma.case.create({
    data: {
      ...caseData,
      userId,
    },
  });
};

const updateCaseStudy = async (
  caseId: string,
  userId: string,
  caseData: {
    title?: string;
    subTitle?: string;
    description?: any;
    image?: string;
  },
  file: any,
) => {
  let uploadedImagesUrls: string | null = null;

  try {
    if (file) {
      const getOldImage = await prisma.case.findUnique({
        where: { id: caseId, userId },
        select: { image: true },
      });
      if (!getOldImage) {
        throw new ApiError(404, 'Case study not found');
      }
      if (getOldImage && getOldImage.image) {
        await deleteFromDigitalOcean(getOldImage.image).catch(() => {});
      }
      uploadedImagesUrls = await uploadToDigitalOcean(file);
      caseData.image = uploadedImagesUrls;
    }
    const updatedCaseStudy = await prisma.case.update({
      where: { id: caseId, userId },
      data: caseData,
    });

    return updatedCaseStudy;
  } catch (error) {
    if (uploadedImagesUrls) {
      await Promise.all([deleteFromDigitalOcean(uploadedImagesUrls)]).catch(
        () => {},
      );
    }
    throw error;
  }
};

const deleteCaseStudy = async (caseId: string, userId: string) => {
  const getOldImage = await prisma.case.findUnique({
    where: { id: caseId, userId },
    select: { image: true },
  });

  if (getOldImage && getOldImage.image) {
    await deleteFromDigitalOcean(getOldImage.image).catch(() => {});
  }

  return prisma.case.delete({
    where: { id: caseId, userId },
  });
};

const getAllMyCaseStudies = async (userId: string , page: number = 1, limit: number = 10) => {
  const caseStudies = await prisma.case.findMany({
    where: { userId },
    skip: (page - 1) * limit,
    take: limit,
  });
  const total = await prisma.case.count({ where: { userId } });
  return {
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    data: caseStudies,
  };
}

const getAllCaseStudies = async (page: number, limit: number) => {
  const caseStudies = await prisma.case.findMany({
    skip: (page - 1) * limit,
    take: limit,
  });
  const total = await prisma.case.count();

  return {
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    data: caseStudies,
  };
}

const getSingleCaseStudy = async (caseId: string) => {
  const caseStudy = await prisma.case.findUnique({
    where: { id: caseId },
  });

  return caseStudy;
};

export const caseStudiesService = {
  createCaseStudy,
  updateCaseStudy,
  deleteCaseStudy,
  getAllMyCaseStudies,
  getSingleCaseStudy,
  getAllCaseStudies,
};
