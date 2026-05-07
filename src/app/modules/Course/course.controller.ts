import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import { courseService } from "./course.service";
import sendResponse from "../../../shared/sendResponse";
import { accreditationLevel } from "@prisma/client";


const createCourse = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const courseData = req.body;
  const newCourse = await courseService.createCourse(userId, courseData);
  sendResponse(res, {
    statusCode: 201,
    success: true,
    data: newCourse,
    message: "Course created successfully",
  });
});

const getAllMyCourses = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;

  const courses = await courseService.getAllMyCourses(userId, page, limit);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    data: courses,
    message: "Courses retrieved successfully",
  });
});

const getAllCourse = catchAsync(async (req: Request, res: Response) => {
  const searchTerm = (req.query.searchTerm as string) || "";
  const type = (req.query.type as "ALL" | accreditationLevel) || "ALL";
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const courses = await courseService.getAllCourse(searchTerm, type, page, limit);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    data: courses,
    message: "Courses retrieved successfully",
  });
});

const getAllCoursesForAdmin = catchAsync(async (req: Request, res: Response) => {
  const searchTerm = (req.query.searchTerm as string) || "";
  const type = (req.query.type as "ALL" | accreditationLevel) || "ALL";
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const courses = await courseService.getAllCoursesForAdmin(searchTerm, type, page, limit);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    data: courses,
    message: "Courses retrieved successfully",
  });
});

const updateCourse = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const courseId = req.params.courseId;
  const courseData = req.body;

  const updatedCourse = await courseService.updateCourse(courseId, userId, courseData);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    data: updatedCourse,
    message: "Course updated successfully",
  });
});

const updateStatus = catchAsync(async (req: Request, res: Response) => {
  const courseId = req.params.courseId;
  const { status } = req.body;
  const updatedCourse = await courseService.updateStatus(courseId, status);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    data: updatedCourse,
    message: "Course status updated successfully",
  });
});

const deleteCourse = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const courseId = req.params.courseId;

 const deletedCourse = await courseService.deleteCourse(courseId, userId);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Course deleted successfully",
    data: deletedCourse,
  });
});

const getCourseById = catchAsync(async (req: Request, res: Response) => {
  const courseId = req.params.courseId;

  const course = await courseService.getCourseById(courseId);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    data: course,
    message: "Course retrieved successfully",
  });
});


export const CourseController = {
  createCourse,
  getAllMyCourses,
  updateCourse,
  updateStatus,
  getAllCourse,
  getAllCoursesForAdmin,
  getCourseById,
  deleteCourse,
};
