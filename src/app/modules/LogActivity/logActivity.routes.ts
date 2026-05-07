import express from 'express';
import { LogActivityController } from './logActivity.controller';
import auth from '../../middlewares/auth';
import { fileUploader } from '../../../helpars/fileUploader';
import { parseBody } from '../../middlewares/parseBody';

const router = express.Router();

router.post(
  '/create',
  fileUploader.multipleDocumentsUpload,
  parseBody,
  auth(),
  LogActivityController.createLogActivity,
);

router.get('/my-logs', auth(), LogActivityController.getAllMyLogs);
router.get(
  '/admin',
  auth('SUPER_ADMIN', 'ADMIN', 'SUB_ADMIN'),
  LogActivityController.getAllLogsForAdmin,
);
router.patch(
  '/admin/update-status/:id',
  auth('SUPER_ADMIN', 'ADMIN', 'SUB_ADMIN'),
  LogActivityController.updateLogStatusByAdmin,
);

export const LogActivityRoutes = router;
