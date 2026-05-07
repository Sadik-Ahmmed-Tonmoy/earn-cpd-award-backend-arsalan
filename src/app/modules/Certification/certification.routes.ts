import express from 'express';
import { CertificationController } from './certification.controller';
import auth from '../../middlewares/auth';
import { parseBody } from '../../middlewares/parseBody';
import { fileUploader } from '../../../helpars/fileUploader';
import { UserRole } from '@prisma/client';

const router = express.Router();

router.post(
  '/create',
  fileUploader.multipleDocumentsUpload,
  parseBody,
  auth(),
  CertificationController.createCertification,
);

router.post(
  '/apply-through-activity',
  auth(),
  CertificationController.applyCertificateForActivity,
);

router.get(
  '/admin',
  auth(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.SUB_ADMIN),
  CertificationController.getAllCertificatesForAdmin,
);

router.get('/all', CertificationController.getAllCertificates);

router.get(
  '/find/:certificateId',
  CertificationController.getCertificateByCertificateId,
);

router.get(
  '/my-certificates',
  auth(),
  CertificationController.getAllMyCertificates,
);

router.get(
  '/my-approved-certificates',
  auth(),
  CertificationController.getAllMyApprovedCertificates,
);

router.patch(
  '/approve/:id',
  auth(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.SUB_ADMIN),
  CertificationController.approveCertificateByAdmin,
);

router.patch(
  '/hide/:id',
  auth(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.SUB_ADMIN),
  CertificationController.hideCertificateByAdmin,
);
export const CertificationRoutes = router;
