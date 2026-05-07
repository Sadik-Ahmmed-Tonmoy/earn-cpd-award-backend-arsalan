import express from 'express';
import { CourseController } from './course.controller';
import { UserRole } from '@prisma/client';
import auth from '../../middlewares/auth';

const routes = express.Router();

routes.post(
  '/create',
  auth(UserRole.ACCREDITATION_AGENT),
  CourseController.createCourse,
);

routes.get(
  '/my-courses',
  auth(UserRole.ACCREDITATION_AGENT),
  CourseController.getAllMyCourses,
);
routes.get(
  '/admin-courses',
  auth(UserRole.ADMIN, UserRole.SUPER_ADMIN, UserRole.SUB_ADMIN),
  CourseController.getAllCoursesForAdmin,
);

routes.patch(
  '/update/:courseId',
  auth(UserRole.ACCREDITATION_AGENT),
  CourseController.updateCourse,
);
routes.patch(
  '/update-status/:courseId',
  auth(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  CourseController.updateStatus,
);

routes.delete(
  '/delete/:courseId',
  auth(UserRole.ACCREDITATION_AGENT),
  CourseController.deleteCourse,
);

routes.get('/', CourseController.getAllCourse);
routes.get('/:courseId', CourseController.getCourseById);

export const CourseRoutes = routes;
