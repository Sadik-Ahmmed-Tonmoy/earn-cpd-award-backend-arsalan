import { Request, Response } from "express";
import sendResponse from "../../../shared/sendResponse";
import catchAsync from "../../utils/catchAsync";
import { subscriptionPlanService } from "./subscriptionPlan.service";

const createSubscriptionPlan = catchAsync(async (req: Request, res: Response) => {
  const planData = req.body;
  const newPlan = await subscriptionPlanService.createSubscriptionPlan(planData);
  sendResponse(res, {
    statusCode: 201,
    success: true,
    data: newPlan,
    message: "Subscription plan created successfully",
  });
});

const updateSubscriptionPlan = catchAsync(async (req: Request, res: Response) => {
  const planId = req.params.planId;
  const planData = req.body;
  const updatedPlan = await subscriptionPlanService.updateSubscriptionPlan(planId, planData);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    data: updatedPlan,
    message: "Subscription plan updated successfully",
  });
});
const getAllSubscriptionPlanForApplicant = catchAsync(async (req: Request, res: Response) => {
  const plans = await subscriptionPlanService.getAllSubscriptionPlanForApplicant();
  sendResponse(res, {
    statusCode: 200,
    success: true,
    data: plans,
    message: "Subscription plans retrieved successfully",
  });
});

const getAllSubscriptionPlanForProvider = catchAsync(async (req: Request, res: Response) => {
  const plans = await subscriptionPlanService.getAllSubscriptionPlanForProvider();
  sendResponse(res, {
    statusCode: 200,
    success: true,
    data: plans,
    message: "Subscription plans retrieved successfully",
  });
});

const planPurchase = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id;
  const payload = req.body;
  const session = await subscriptionPlanService.planPurchase(userId, payload);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    data: session,
    message: "Subscription plan purchase initiated successfully",
  });
});

export const SubscriptionPlanController = {
  createSubscriptionPlan,
  updateSubscriptionPlan,
  getAllSubscriptionPlanForApplicant,
  getAllSubscriptionPlanForProvider,
  planPurchase,
};