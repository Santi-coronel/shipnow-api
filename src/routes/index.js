import { Router } from 'express';
import healthRouter from './health.router.js';
import usersRouter from './users.router.js';
import productsRouter from './products.router.js';
import ordersRouter from './orders.router.js';
import deliveriesRouter from './deliveries.router.js';
import mocksRouter from './mocks.router.js';
import loggerRouter from './logger.router.js';

export const createApiRouter = ({ internalEndpoints = true } = {}) => {
  const router = Router();

  router.use('/health', healthRouter);
  router.use('/users', usersRouter);
  router.use('/products', productsRouter);
  router.use('/orders', ordersRouter);
  router.use('/deliveries', deliveriesRouter);

  if (internalEndpoints) {
    router.use('/mocks', mocksRouter);
    router.use('/logger', loggerRouter);
  }

  return router;
};
