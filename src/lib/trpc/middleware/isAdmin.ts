import { TRPCError } from '@trpc/server';
import { middleware } from '../trpc';

export const adminProcedure = middleware(async ({ ctx, next }) => {
  // Check if user is authenticated
  if (!ctx.session?.user) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'You must be logged in to perform this action',
    });
  }

  // Check if user is an admin
  if (ctx.session.user.role !== 'ADMIN') {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'You do not have permission to perform this action',
    });
  }

  return next({
    ctx: {
      ...ctx,
      // Ensures the session is not null
      session: { ...ctx.session, user: ctx.session.user },
    },
  });
});
