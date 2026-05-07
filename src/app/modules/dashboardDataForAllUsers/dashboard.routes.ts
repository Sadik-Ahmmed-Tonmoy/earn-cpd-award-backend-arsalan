import  express  from 'express';
import { DashboardDataForAllUsersController } from './dashboard.controller';
import auth from '../../middlewares/auth';
const router = express.Router();

router.get('/admin-dashboard-counts', DashboardDataForAllUsersController.getDashboardDataForAdmin);
router.get('/admin-dashboard-earnings', DashboardDataForAllUsersController.getDashboardEarningsForAdmin);
router.get('/accreditation-dashboard-counts', auth(), DashboardDataForAllUsersController.accreditationDashboardCounts);
router.get('/user-dashboard-data', auth(), DashboardDataForAllUsersController.dashboardDataForUser);

export const DashboardDataForAllUsersRoutes = router;