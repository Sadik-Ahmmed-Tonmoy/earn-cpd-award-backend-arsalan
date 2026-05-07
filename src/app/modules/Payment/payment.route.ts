// import express from 'express';
// import { PaymentController } from './payment.controller';
// import auth from '../../middlewares/auth';
// import { UserRole } from '@prisma/client';

// const router = express.Router();

// router.post('/create', auth(UserRole.USER), PaymentController.createPayment);
// router.post('/cancel/:id', auth(UserRole.USER), PaymentController.cancelPayment);
// router.get('/orders', auth(UserRole.USER, UserRole.ADMIN, UserRole.SUPER_ADMIN), PaymentController.getAllOrders);
// router.get('/all', auth(UserRole.SUPER_ADMIN, UserRole.ADMIN), PaymentController.getAllPayments);

// export const PaymentRoutes = router;
