import { accreditationLevel, CourseStatus } from '@prisma/client';
import prisma from '../../../shared/ommitedPrisma';
import ApiError from '../../../errors/ApiErrors';

const createCourse = async (
  userId: string,
  courseData: {
    title: string;
    description?: string;
    accreditationLevel?: accreditationLevel;
    location?: string;
    specialties: string[];
    website?: string;
    facebook?: string;
    linkedin?: string;
    twitter?: string;
    learnersTrainedCount: number;
  },
) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');

  return prisma.course.create({
    data: {
      ...courseData,
      user: { connect: { id: user.id } },
    },
  });
};

const getAllMyCourses = async (userId: string, page: number, limit: number) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');

  const courses = await prisma.course.findMany({
    where: { userId: user.id },
    skip: (page - 1) * limit,
    take: limit,
  });

  const total = await prisma.course.count({ where: { userId: user.id } });

  return {
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    data: courses,
  };
};

const getAllCourse = async (
  searchTerm: string,
  type: 'ALL' | accreditationLevel,
  page: number,
  limit: number,
) => {
  const whereConditions: any = {};

  if (searchTerm) {
    whereConditions.OR = [
      { title: { contains: searchTerm, mode: 'insensitive' } },
      { description: { contains: searchTerm, mode: 'insensitive' } },
      { location: { contains: searchTerm, mode: 'insensitive' } },
      { specialties: { has: searchTerm } },
    ];
  }
  if (type && type !== 'ALL') {
    whereConditions.accreditationLevel = type;
  }
  whereConditions.status = CourseStatus.ACTIVE;
  const courses = await prisma.course.findMany({
    where: whereConditions,
    skip: (page - 1) * limit,
    take: limit,
  });
  const total = await prisma.course.count({ where: whereConditions });

  return {
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    data: courses,
  };
};

const getAllCoursesForAdmin = async (
  searchTerm: string,
  type: 'ALL' | accreditationLevel,
  page: number,
  limit: number,
) => {
  const whereConditions: any = {};

  if (searchTerm) {
    whereConditions.OR = [
      { title: { contains: searchTerm, mode: 'insensitive' } },
      { description: { contains: searchTerm, mode: 'insensitive' } },
      { location: { contains: searchTerm, mode: 'insensitive' } },
      { specialties: { has: searchTerm } },
    ];
  }
  if (type && type !== 'ALL') {
    whereConditions.accreditationLevel = type;
  }
  const courses = await prisma.course.findMany({
    where: whereConditions,
    skip: (page - 1) * limit,
    take: limit,
    include: { user: true },
    orderBy: { createdAt: 'desc' },
  });
  const total = await prisma.course.count({ where: whereConditions });

  return {
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
    data: courses,
  };
};

const updateCourse = async (
  courseId: string,
  userId: string,
  courseData: {
    title?: string;
    description?: string;
    accreditationLevel?: accreditationLevel;
    location?: string;
    specialties?: string[];
    website?: string;
    facebook?: string;
    linkedin?: string;
    twitter?: string;
    learnersTrainedCount?: number;
  },
) => {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) throw new ApiError(404, 'Course not found');
  if (course.userId !== userId)
    throw new ApiError(403, 'You are not authorized to update this course');
  return prisma.course.update({
    where: { id: courseId },
    data: { ...courseData },
  });
};

const updateStatus = async (courseId: string, status: CourseStatus) => {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) throw new ApiError(404, 'Course not found');
  return prisma.course.update({
    where: { id: courseId },
    data: { status },
  });
};

const deleteCourse = async (courseId: string, userId: string) => {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) throw new ApiError(404, 'Course not found');
  if (course.userId !== userId)
    throw new ApiError(403, 'You are not authorized to delete this course');
  const deletedCourse = await prisma.course.delete({ where: { id: courseId } });
  return deletedCourse;
};

const getCourseById = async (courseId: string) => {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) throw new ApiError(404, 'Course not found');
  return course;
};

export const courseService = {
  createCourse,
  getAllMyCourses,
  getAllCourse,
  getAllCoursesForAdmin,
  updateCourse,
  updateStatus,
  deleteCourse,
  getCourseById,
};
