import express from 'express';
import auth from '../../middlewares/auth';
import { UserController } from './user.controller';
import { UserRole } from '@prisma/client';
import { parseBody } from '../../middlewares/parseBody';
import { fileUploader } from '../../../helpars/fileUploader';

const router = express.Router();

router.post(
  '/create-sub-admin',
  fileUploader.profileImage,
  parseBody,
  auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
  UserController.createSubAdmin,
);
router.patch(
  '/update-user-profile',
  fileUploader.profileImage,
  parseBody,
  auth(),
  UserController.updateUserProfile,
);
router.patch(
  '/update-accreditation-profile',
  fileUploader.profileImage,
  parseBody,
  auth(),
  UserController.updateAccreditationAgentProfile,
);
router.get(
  '/all',
  auth(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.SUB_ADMIN),
  UserController.getAllUsers,
);
router.get('/single/:id', auth(), UserController.getUserById);
router.patch(
  '/status/:id',
  auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
  UserController.statusUpdate,
);

router.get(
  '/sub-admins',
  auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
  UserController.getAllSubAdmins,
);

export const UserRouters = router;
