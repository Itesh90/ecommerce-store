import { router } from '../trpc';
import { authRouter } from './auth';
import { productRouter } from './product';
import { categoryRouter } from './category';
import { cartRouter } from './cart';
import { orderRouter } from './order';
import { userRouter } from './user';

export const appRouter = router({
  auth: authRouter,
  product: productRouter,
  category: categoryRouter,
  cart: cartRouter,
  order: orderRouter,
  user: userRouter,
});

export type AppRouter = typeof appRouter;
