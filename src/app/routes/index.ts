import express from 'express';
import { AuthRoutes } from '../modules/Auth/auth.routes';
import { UserRouters } from '../modules/User/user.routes';
import { CertificationRoutes } from '../modules/Certification/certification.routes';
import { ContactUsRoutes } from '../modules/ContactUs/contact.routes';
import { LogActivityRoutes } from '../modules/LogActivity/logActivity.routes';
import { CourseRoutes } from '../modules/Course/course.routes';
import { CaseStudiesRoutes } from '../modules/CaseStudies/caseStudies.routes';
import { SubscriptionPlanRoutes } from '../modules/SubscriptionPlan/subscriptionPlan.routes';
import { DashboardDataForAllUsersRoutes } from '../modules/dashboardDataForAllUsers/dashboard.routes';
const router = express.Router();

const moduleRoutes = [
  {
    path: '/auth',
    route: AuthRoutes,
  },
  {
    path: '/users',
    route: UserRouters,
  },
  {
    path: '/certifications',
    route: CertificationRoutes,
  },
  {
    path: '/contact',
    route: ContactUsRoutes,
  },
  {
    path: '/log',
    route: LogActivityRoutes,
  },
  {
    path: '/courses',
    route: CourseRoutes,
  },
  {
    path: '/case-studies',
    route: CaseStudiesRoutes,
  },
  {
    path: '/subscription-plans',
    route: SubscriptionPlanRoutes,
  },

  {
    path: '/dashboard',
    route: DashboardDataForAllUsersRoutes,
  },
  // {
  //   path: '/payments',
  //   route: PaymentRoutes,
  // },

];

moduleRoutes.forEach(route => router.use(route.path, route.route));

export default router;
