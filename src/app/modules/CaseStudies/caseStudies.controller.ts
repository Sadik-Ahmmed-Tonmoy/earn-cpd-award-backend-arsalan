import httpStatus from 'http-status';
import { Request, Response } from 'express';
import sendResponse from '../../../shared/sendResponse';
import catchAsync from '../../utils/catchAsync';
import uploadToDigitalOcean from '../../../helpars/uploadToDigitalOcean';
import { caseStudiesService } from './caseStudies.service';
import { deleteFromDigitalOcean } from '../../../helpars/deleteFromDigitalOccean';

const createCaseStudy = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  let uploadedImagesUrls: string | null = null;
  try {
    const file = req.file;
    if (file) {
      uploadedImagesUrls = await uploadToDigitalOcean(file);
      req.body.image = uploadedImagesUrls;
    }
    const newCaseStudy = await caseStudiesService.createCaseStudy(
      userId,
      req.body,
    );
    sendResponse(res, {
      success: true,
      statusCode: httpStatus.CREATED,
      message: 'Case study created successfully',
      data: newCaseStudy,
    });
  } catch (error) {
    if (uploadedImagesUrls) {
      await Promise.all([deleteFromDigitalOcean(uploadedImagesUrls)]).catch(
        () => {},
      );
    }
    throw error;
  }
});

const updateCaseStudy = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const caseId = req.params.caseId;
  const caseData = req.body;
  const file = req.file;

  const updatedCaseStudy = await caseStudiesService.updateCaseStudy(
    caseId,
    userId,
    caseData,
    file,
  );
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Case study updated successfully',
    data: updatedCaseStudy,
  });
});

const deleteCaseStudy = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const caseId = req.params.caseId;
  const caseStudy = await caseStudiesService.deleteCaseStudy(caseId, userId);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Case study deleted successfully',
    data: null,
  });
});

const getAllMyCaseStudies = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const { page, limit } = req.query;
  const caseStudies = await caseStudiesService.getAllMyCaseStudies(
    userId,
    Number(page),
    Number(limit),
  );
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'All my case studies retrieved successfully',
    data: caseStudies,
  });
});

const getAllCaseStudies = catchAsync(async (req: Request, res: Response) => {
  const { page, limit } = req.query;
  const caseStudies = await caseStudiesService.getAllCaseStudies(
    Number(page),
    Number(limit),
  );
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'All case studies retrieved successfully',
    data: caseStudies,
  });
});

const getSingleCaseStudy = catchAsync(async (req: Request, res: Response) => {
  const caseId = req.params.caseId;
  const caseStudy = await caseStudiesService.getSingleCaseStudy(caseId);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Case study retrieved successfully',
    data: caseStudy,
  });
});

export const CaseStudiesController = {
  createCaseStudy,
  updateCaseStudy,
  deleteCaseStudy,
  getAllMyCaseStudies,
  getAllCaseStudies,
  getSingleCaseStudy
};
