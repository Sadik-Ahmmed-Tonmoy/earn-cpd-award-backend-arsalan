
import cors from "cors";
import express, { Application, NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import path from 'path';
import globalErrorHandler from "./app/middlewares/globalErrorHandler";
import router from "./app/routes";
import { cancelTemplate } from './lib/stripe/cancelTemplete';
import { subscriptionPlanService } from "./app/modules/SubscriptionPlan/subscriptionPlan.service";
import { duration } from "@prisma/client";
import handleWebHook from "./helpars/stripe.webhook";
const app: Application = express();

// app.post(
//   "/api/v1/payments/webhook",
//   express.raw({ type: "application/json" }),
//   StripeWebHook
// );

app.use(
  cors({
    origin: [
      "http://localhost:3001",
      "http://localhost:3000",
      "http://172.252.13.78:3014",
      "https://davidokey.vercel.app",
      "http://206.162.244.131:3132",
      "http://206.162.244.142:3005",
      "http://206.162.244.142:3016",
      "https://dashboard.cpdawards.org.uk",
      "https://cpdawards.org.uk",
    ],
    credentials: true,
  })
);

app.use(
  "/payment-webhook",
  express.raw({ type: "application/json" }),
  handleWebHook
);

//parser
// app.use(express.json());
app.use(express.json({ limit: "500mb" }));
app.use(express.urlencoded({ limit: "500mb", extended: true }));

app.get("/", (req: Request, res: Response) => {
  res.send({
    Message: "The server is running. . .",
  });
});




app.use("/payment-success", async (req: Request, res: Response) => {
  // const { session_id: sessionId, userId, subscriptionPlanId, stripePriceId, price, duration } = req.query;
  const getFirst = (v: any) => Array.isArray(v) ? v[0] : v;

  const payload = {
    session_id: String(getFirst(req.query.session_id)),
    userId: String(getFirst(req.query.userId)),
    subscriptionPlanId: String(getFirst(req.query.subscriptionPlanId)),
    stripePriceId: String(getFirst(req.query.stripePriceId)),
    duration: getFirst(req.query.duration) as unknown as duration,
  } as {
    session_id: string;
    userId: string;
    subscriptionPlanId: string;
    stripePriceId: string;
    duration: duration;
  };

  await subscriptionPlanService.handlePaymentSuccess(payload, res);
});

app.use("/cancel", (req: Request, res: Response) => {
  res.send(cancelTemplate());
});

app.use("/api/v1", router);

app.use(globalErrorHandler);
app.use('/upload', express.static(path.join(__dirname, 'app', 'upload')));
app.use((req: Request, res: Response, next: NextFunction) => {
  res.status(httpStatus.NOT_FOUND).json({
    success: false,
    message: "API NOT FOUND!",
    error: {
      path: req.originalUrl,
      message: "Your requested path is not found!",
    },
  });
});

export default app;
