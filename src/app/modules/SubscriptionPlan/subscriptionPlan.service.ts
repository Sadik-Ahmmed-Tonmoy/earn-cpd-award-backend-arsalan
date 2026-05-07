import httpStatus from 'http-status';
import {
  certificationLevel,
  certificationStatus,
  duration,
  PlanFor,
  PlanType,
  SubscriptionStatus,
  UserRole,
} from '@prisma/client';
import prisma from '../../../shared/ommitedPrisma';
import ApiError from '../../../errors/ApiErrors';
import Stripe from 'stripe';
import config from '../../../config';
import { CertificationService } from '../Certification/certification.service';

const stripe = new Stripe(config.stripe.stripe_secret_key as string);
// const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
//   apiVersion: "2022-11-15",
// });
const intervalMap: Record<string, 'month' | 'year'> = {
  MONTHLY: 'month',
  YEARLY: 'year',
};

const createProductAndPriceOnStripe = async (
  payload: any,
): Promise<Stripe.Product | null> => {
  let product: Stripe.Product | null = null;

  if (payload.displayName) {
    const interval = intervalMap[payload.duration]; // ✅ Convert to correct format

    if (!interval) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `Invalid duration: ${payload.duration}`,
      );
    }

    product = await stripe.products.create({
      name: `${payload.displayName} ${payload.duration}`,
      default_price_data: {
        currency: 'usd',
        unit_amount: Math.round(parseFloat(payload.price) * 100),
        recurring: {
          interval, // ✅ now 'month' or 'year'
        },
      },
      expand: ['default_price'],
    });

    if (!product)
      throw new ApiError(httpStatus.BAD_REQUEST, 'Product not created');
  }

  return product;
};

const createSubscriptionPlan = async (planData: {
  displayName: string;
  subTitle?: string;
  CPDHours?: number;
  monthlyPrice?: number;
  yearlyPrice?: number;
  services?: string[];
  planFor: PlanFor;
  planType: PlanType;
}) => {
  const existingPlan = await prisma.subscriptionPlan.findFirst({
    where: { planType: planData.planType },
  });
  if (existingPlan) {
    throw new ApiError(
      409,
      'Subscription plan with this plan type already exists',
    );
  } else {
    const monthlyPlan = await createProductAndPriceOnStripe({
      displayName: planData.displayName,
      price: planData.monthlyPrice,
      duration: duration.MONTHLY,
    });

    console.log(monthlyPlan?.default_price);

    const yearlyPlan = await createProductAndPriceOnStripe({
      displayName: planData.displayName,
      price: planData.yearlyPrice,
      duration: duration.YEARLY,
    });

    if (
      !monthlyPlan ||
      !monthlyPlan.default_price ||
      !yearlyPlan ||
      !yearlyPlan.default_price
    ) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        'Failed to create Stripe product or price',
      );
    }

    return prisma.subscriptionPlan.create({
      data: {
        ...planData,
        monthlyPlanId: monthlyPlan.id,
        monthlyPriceId: (monthlyPlan.default_price as Stripe.Price).id,
        yearlyPlanId: yearlyPlan.id,
        yearlyPriceId: (yearlyPlan.default_price as Stripe.Price).id,
      },
    });
  }
};

const updateSubscriptionPlan = async (
  planId: string,
  planData: {
    displayName?: string;
    subTitle?: string;
    CPDHours?: number;
    monthlyPrice?: number;
    yearlyPrice?: number;
    services?: string[];
    planFor?: PlanFor;
    planType?: PlanType;
  },
) => {
  const existingPlan = await prisma.subscriptionPlan.findUnique({
    where: { id: planId },
  });
  if (!existingPlan) {
    throw new ApiError(404, 'Subscription plan not found');
  }

  const updatedData: any = { ...planData };

  // ✅ Update product name on Stripe if displayName is changed
  if (planData.displayName) {
    await stripe.products.update(existingPlan.monthlyPlanId!, {
      name: `${planData.displayName} MONTHLY`,
    });
    await stripe.products.update(existingPlan.yearlyPlanId!, {
      name: `${planData.displayName} YEARLY`,
    });
  }

  // ✅ If monthlyPrice changed => create new Stripe price
  if (
    planData.monthlyPrice &&
    planData.monthlyPrice !== existingPlan.monthlyPrice
  ) {
    const newMonthlyPrice = await stripe.prices.create({
      product: existingPlan.monthlyPlanId!,
      currency: 'usd',
      unit_amount: Math.round(planData.monthlyPrice * 100),
      recurring: { interval: 'month' },
    });

    updatedData.monthlyPriceId = newMonthlyPrice.id;
  }

  // ✅ If yearlyPrice changed => create new Stripe price
  if (
    planData.yearlyPrice &&
    planData.yearlyPrice !== existingPlan.yearlyPrice
  ) {
    const newYearlyPrice = await stripe.prices.create({
      product: existingPlan.yearlyPlanId!,
      currency: 'usd',
      unit_amount: Math.round(planData.yearlyPrice * 100),
      recurring: { interval: 'year' },
    });

    updatedData.yearlyPriceId = newYearlyPrice.id;
  }

  return prisma.subscriptionPlan.update({
    where: { id: planId },
    data: updatedData,
  });
};

const planPurchase = async (
  userId: string,
  payload: {
    subscriptionPlanId: string;
    duration: duration;
  },
) => {
  try {
    const { subscriptionPlanId, duration } = payload;

    // 1️⃣ Fetch user and subscription plan
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const plan = await prisma.subscriptionPlan.findUnique({
      where: { id: subscriptionPlanId },
    });

    if (!user || !plan) {
      throw new ApiError(
        httpStatus.NOT_FOUND,
        'User or Subscription Plan not found',
      );
    }

    const stripePriceId =
      duration === 'MONTHLY' ? plan.monthlyPriceId : plan.yearlyPriceId;

    // 2️⃣ Ensure user has a Stripe Customer ID
    let stripeCustomerId = user.stripeCustomerId;

    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { userId: user.id },
      });

      stripeCustomerId = customer.id;

      await prisma.user.update({
        where: { id: user.id },
        data: { stripeCustomerId },
      });
    }

    // 3️⃣ Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: stripeCustomerId,
      line_items: [{ price: stripePriceId, quantity: 1 }],
      success_url: `${config?.base_url_server}/payment-success?session_id={CHECKOUT_SESSION_ID}&userId=${userId}&subscriptionPlanId=${subscriptionPlanId}&stripePriceId=${stripePriceId}&duration=${duration}`,
      cancel_url: `${config?.base_url_server}/cancel`,
      metadata: {
        userId: user.id,
        subscriptionPlanId: subscriptionPlanId,
      },
    });
    return { sessionUrl: session.url };
  } catch (error) {
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Subscription failed');
  }
};

const handlePaymentSuccess = async (
  payload: {
    session_id: string;
    userId: string;
    subscriptionPlanId: string;
    stripePriceId: string;
    duration: duration;
  },
  res: any,
) => {
  const sessionId = payload.session_id;
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ['payment_intent'],
  });

  if (session.payment_status !== 'paid') {
    throw new Error('Payment not completed');
  }

  const stripeSubscriptionId = session.subscription as string;
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
  });

  if (!user) {
    throw new Error('User not found');
  }

  const plan = await prisma.subscriptionPlan.findUnique({
    where: { id: payload.subscriptionPlanId },
  });

  if (!plan) {
    throw new Error('Subscription Plan not found');
  }

  const price =
    payload.duration === 'MONTHLY' ? plan.monthlyPrice : plan.yearlyPrice;

  if (price == null) {
    throw new Error('Price not set for the selected duration');
  }

  const now = new Date();

  const oneYearLater = new Date();
  oneYearLater.setFullYear(now.getFullYear() + 1);
  const oneMonthLater = new Date();
  oneMonthLater.setMonth(now.getMonth() + 1);

  const subscriptionEndDate =
    payload.duration === 'YEARLY' ? oneYearLater : oneMonthLater;

  await prisma.$transaction(async tx => {
    await tx.userSubscription.create({
      data: {
        userId: user.id,
        subscriptionId: payload.subscriptionPlanId,
        stripePriceId: payload.stripePriceId,
        duration: payload.duration,
        price: price,
        subscriptionName: plan.displayName,
        stripeSubscriptionId: stripeSubscriptionId,
        currentPeriodStart: now,
        currentPeriodEnd: subscriptionEndDate,
      },
    });

    await tx.user.update({
      where: { id: user.id },
      data: { isSubscribed: true },
    });

    if (user.role === UserRole.ACCREDITATION_AGENT) {
      const files = session.metadata?.documents
        ? JSON.parse(session.metadata.documents)
        : undefined;

      const data = {
        fullName: session.metadata?.fullName || '',
        jobTitle: session.metadata?.jobTitle || '',
        certificationLevel:
          session.metadata?.certificationLevel || certificationLevel.STANDARD,
        CPDHours: session.metadata?.CPDHours || 0,
        phoneNumber: session.metadata?.phoneNumber || '',
        status: certificationStatus.APPROVED,

        notes: session.metadata?.notes || '',
      };
      await CertificationService.createCertification(user.id, files, data);
    }
  });

  // ✅ Redirect to frontend success page
  res.redirect(
    `${config.base_url_client}/certification/price?session_id=${sessionId}&userId=${payload.userId}&isSuccess=true`,
  );
};

const getAllSubscriptionPlanForApplicant = async () => {
  return prisma.subscriptionPlan.findMany({
    where: { planFor: PlanFor.APPLICANT },
  });
};

const getAllSubscriptionPlanForProvider = async () => {
  return prisma.subscriptionPlan.findMany({
    where: { planFor: PlanFor.PROVIDER },
  });
};

const handleSubscriptionSucceed = async (payload: any) => {
  const result = await prisma.userSubscription.updateMany({
    where: {
      userId: payload.subscription_details.metadata.userId,
      subscriptionId: payload.subscription_details.metadata.subscriptionPlanId,
    },
    data: {
      status: SubscriptionStatus.ACTIVE,
    },
  });
  console.log('webhook', result);
  return result;
};

const handleSubscriptionCancel = async (payload: {
  stripeSubscriptionId: string;
}) => {
  return prisma.userSubscription.updateMany({
    where: { stripeSubscriptionId: payload.stripeSubscriptionId },
    data: { status: 'CANCELED', cancelAtPeriodEnd: true },
  });
};

const handlePaymentFailure = async (payload: {
  stripeSubscriptionId: string;
}) => {
  return prisma.userSubscription.updateMany({
    where: { stripeSubscriptionId: payload.stripeSubscriptionId },
    data: { status: SubscriptionStatus.PAST_DUE },
  });
};

export const subscriptionPlanService = {
  createSubscriptionPlan,
  updateSubscriptionPlan,
  planPurchase,
  handlePaymentSuccess,
  getAllSubscriptionPlanForApplicant,
  getAllSubscriptionPlanForProvider,
  handleSubscriptionSucceed,
  handleSubscriptionCancel,
  handlePaymentFailure,
};
