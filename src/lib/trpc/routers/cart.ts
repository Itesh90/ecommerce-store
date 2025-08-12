import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { protectedProcedure, router } from '../trpc';

const cartItemInput = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
  variantId: z.string().optional(),
});

export const cartRouter = router({
  // Get user's cart
  getCart: protectedProcedure.query(async ({ ctx }) => {
    try {
      const cart = await ctx.prisma.cart.findUnique({
        where: { userId: ctx.session.user.id },
        include: {
          items: {
            include: {
              product: {
                include: {
                  images: true,
                },
              },
              variant: true,
            },
          },
        },
      });

      if (!cart) {
        // Create a new cart if it doesn't exist
        return await ctx.prisma.cart.create({
          data: {
            userId: ctx.session.user.id,
            items: {
              create: [],
            },
          },
          include: {
            items: {
              include: {
                product: {
                  include: {
                    images: true,
                  },
                },
                variant: true,
              },
            },
          },
        });
      }

      return cart;
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch cart',
      });
    }
  }),

  // Add item to cart
  addItem: protectedProcedure
    .input(cartItemInput)
    .mutation(async ({ input, ctx }) => {
      try {
        const { productId, quantity, variantId } = input;
        const userId = ctx.session.user.id;

        // Get or create cart
        let cart = await ctx.prisma.cart.findUnique({
          where: { userId },
        });

        if (!cart) {
          cart = await ctx.prisma.cart.create({
            data: {
              userId,
            },
          });
        }

        // Check if item already exists in cart
        const existingItem = await ctx.prisma.cartItem.findFirst({
          where: {
            cartId: cart.id,
            productId,
            variantId: variantId || null,
          },
        });

        if (existingItem) {
          // Update quantity if item exists
          return await ctx.prisma.cartItem.update({
            where: { id: existingItem.id },
            data: {
              quantity: existingItem.quantity + quantity,
            },
            include: {
              product: true,
              variant: true,
            },
          });
        }

        // Add new item to cart
        return await ctx.prisma.cartItem.create({
          data: {
            cartId: cart.id,
            productId,
            variantId: variantId || null,
            quantity,
          },
          include: {
            product: true,
            variant: true,
          },
        });
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to add item to cart',
        });
      }
    }),

  // Update cart item quantity
  updateItemQuantity: protectedProcedure
    .input(
      z.object({
        itemId: z.string(),
        quantity: z.number().int().min(0),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const { itemId, quantity } = input;

        if (quantity === 0) {
          // Remove item if quantity is 0
          return await ctx.prisma.cartItem.delete({
            where: { id: itemId },
          });
        }

        return await ctx.prisma.cartItem.update({
          where: { id: itemId },
          data: { quantity },
          include: {
            product: true,
            variant: true,
          },
        });
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update cart item',
        });
      }
    }),

  // Remove item from cart
  removeItem: protectedProcedure
    .input(z.object({ itemId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      try {
        return await ctx.prisma.cartItem.delete({
          where: { id: input.itemId },
        });
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to remove item from cart',
        });
      }
    }),

  // Clear cart
  clearCart: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      const cart = await ctx.prisma.cart.findUnique({
        where: { userId: ctx.session.user.id },
      });

      if (!cart) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Cart not found',
        });
      }

      await ctx.prisma.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return { success: true };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to clear cart',
      });
    }
  }),
});
