import express from 'express';
import { SubscriptionPlanController } from './subscriptionPlan.controller';
import auth from '../../middlewares/auth';

const router = express.Router();

router.post('/create', SubscriptionPlanController.createSubscriptionPlan);
router.get(
  '/applicant',
  SubscriptionPlanController.getAllSubscriptionPlanForApplicant,
);
router.get(
  '/provider',
  SubscriptionPlanController.getAllSubscriptionPlanForProvider,
);
router.put(
  '/update/:planId',
  SubscriptionPlanController.updateSubscriptionPlan,
);

router.post('/purchase', auth(), SubscriptionPlanController.planPurchase);

export const SubscriptionPlanRoutes = router;
