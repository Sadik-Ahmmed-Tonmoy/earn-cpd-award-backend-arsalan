
import { Request, Response } from 'express';
import httpStatus from 'http-status';
import sendResponse from '../../../shared/sendResponse';
import catchAsync from '../../utils/catchAsync';
import { CertificationService } from './certification.service';
import { certificationLevel, certificationStatus } from '@prisma/client';

const createCertification = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as {
    documents?: any[];
  };
  const userId = req.user.id;
  const result = await CertificationService.createCertification(
    userId,
    files,
    req.body,
  );
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Certification created successfully',
    data: result,
  });
});

const applyCertificateForActivity = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;

  const result = await CertificationService.applyCertificateForActivity(
    userId,
    req.body,
  );
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Certificate applied through activity successfully',
    data: result,
  });
});

const getCertificateByCertificateId = catchAsync(
  async (req: Request, res: Response) => {
    const { certificateId } = req.params;
    const result =
      await CertificationService.getCertificateByCertificateId(certificateId);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Certificate retrieved successfully',
      data: result,
    });
  },
);

const getAllCertificatesForAdmin = catchAsync(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const filter = req.query.filter as certificationStatus | undefined;
  const searchTerm = req.query.searchTerm as string | undefined;
  const result = await CertificationService.getAllCertificatesForAdmin(page, limit, filter, searchTerm);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Certificates retrieved successfully',
    data: result,
  });
});

const getAllCertificates = catchAsync(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const searchTerm = req.query.searchTerm as string | undefined;
  const certificationLevel = req.query.certificationLevel as certificationLevel | undefined;
  const professionalSector = req.query.professionalSector as string | undefined;
  const country = req.query.country as string | undefined;
  const result = await CertificationService.getAllCertificates(page, limit, searchTerm, certificationLevel, professionalSector, country);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Certificates retrieved successfully',
    data: result,
  });
});

const getAllMyCertificates = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const result = await CertificationService.getAllMyCertificates(userId, page, limit);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Certificates retrieved successfully',
    data: result,
  });
});

const getAllMyApprovedCertificates = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const result = await CertificationService.getAllMyApprovedCertificates(userId, page, limit);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Certificates retrieved successfully',
    data: result,
  });
});

const approveCertificateByAdmin = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  const result = await CertificationService.approveCertificationByAdmin(id, status);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Certificate approved successfully',
    data: result,
  });
});

const hideCertificateByAdmin = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { isHidden } = req.body;
  const result = await CertificationService.hideCertificationByAdmin(id, isHidden);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Certificate visibility updated successfully',
    data: result,
  });
});

export const CertificationController = {
  createCertification,
  applyCertificateForActivity,
  getCertificateByCertificateId,
  getAllCertificatesForAdmin,
  getAllCertificates,
  getAllMyCertificates,
  getAllMyApprovedCertificates,
  approveCertificateByAdmin,
  hideCertificateByAdmin,
};
