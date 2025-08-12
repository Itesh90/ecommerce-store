import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { protectedProcedure, publicProcedure, router } from '../trpc';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import { adminProcedure } from '../middleware/isAdmin';

const orderInput = z.object({
  addressId: z.string(),
  paymentMethod: z.string(),
  notes: z.string().optional(),
});

export const orderRouter = router({
  // Get user's orders
  getMyOrders: protectedProcedure.query(async ({ ctx }) => {
    try {
      return await ctx.prisma.order.findMany({
        where: { userId: ctx.session.user.id },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  price: true,
                  images: true,
                },
              },
              variant: true,
            },
          },
          address: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch orders',
      });
    }
  }),

  // Get order by ID
  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const order = await ctx.prisma.order.findUnique({
        where: { id: input.id },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  price: true,
                  images: true,
                },
              },
              variant: true,
            },
          },
          address: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      if (!order) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Order not found',
        });
      }

      // Check if the user is authorized to view this order
      if (order.userId !== ctx.session.user.id && ctx.session.user.role !== 'ADMIN') {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Not authorized to view this order',
        });
      }

      return order;
    }),

  // Create a new order
  create: protectedProcedure
    .input(orderInput)
    .mutation(async ({ input, ctx }) => {
      const { addressId, paymentMethod, notes } = input;
      const userId = ctx.session.user.id;

      try {
        // Get user's cart
        const cart = await ctx.prisma.cart.findUnique({
          where: { userId },
          include: {
            items: {
              include: {
                product: true,
                variant: true,
              },
            },
          },
        });

        if (!cart || cart.items.length === 0) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Cart is empty',
          });
        }

        // Calculate total
        const total = cart.items.reduce((sum, item) => {
          const price = item.variant?.price ?? item.product.price;
          return sum + price * item.quantity;
        }, 0);

        // Create order
        const order = await ctx.prisma.$transaction(async (prisma) => {
          // Create order
          const newOrder = await prisma.order.create({
            data: {
              userId,
              addressId,
              total,
              paymentMethod,
              notes,
              status: OrderStatus.PENDING,
              paymentStatus: PaymentStatus.PENDING,
              items: {
                create: cart.items.map((item) => ({
                  productId: item.productId,
                  variantId: item.variantId,
                  quantity: item.quantity,
                  price: item.variant?.price ?? item.product.price,
                })),
              },
            },
            include: {
              items: true,
            },
          });

          // Clear cart
          await prisma.cartItem.deleteMany({
            where: { cartId: cart.id },
          });

          return newOrder;
        });

        // TODO: Send order confirmation email
        // TODO: Process payment based on payment method

        return order;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create order',
        });
      }
    }),

  // Cancel an order
  cancel: protectedProcedure
    .input(z.object({ orderId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      try {
        const order = await ctx.prisma.order.findUnique({
          where: { id: input.orderId },
        });

        if (!order) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Order not found',
          });
        }

        // Check if user is authorized to cancel this order
        if (order.userId !== ctx.session.user.id && ctx.session.user.role !== 'ADMIN') {
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Not authorized to cancel this order',
          });
        }

        // Only allow cancelling pending orders
        if (order.status !== OrderStatus.PENDING) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Only pending orders can be cancelled',
          });
        }

        // Update order status
        const updatedOrder = await ctx.prisma.order.update({
          where: { id: input.orderId },
          data: {
            status: OrderStatus.CANCELLED,
            cancelledAt: new Date(),
          },
        });

        // TODO: Process refund if payment was made
        // TODO: Send cancellation email

        return updatedOrder;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to cancel order',
        });
      }
    }),

  // Admin: Get all orders with pagination and filters
  getAdminOrders: adminProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(10),
        cursor: z.string().nullish(),
        status: z.nativeEnum(OrderStatus).optional(),
        search: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const { limit, cursor, status, search, startDate, endDate } = input;

      try {
        const where: any = {};
        
        // Filter by status if provided
        if (status) {
          where.status = status;
        }

        // Date range filter
        if (startDate || endDate) {
          where.createdAt = {};
          if (startDate) where.createdAt.gte = new Date(startDate);
          if (endDate) {
            const endOfDay = new Date(endDate);
            endOfDay.setHours(23, 59, 59, 999);
            where.createdAt.lte = endOfDay;
          }
        }

        // Search by order number, customer name, or email
        if (search) {
          where.OR = [
            { orderNumber: { contains: search, mode: 'insensitive' } },
            {
              user: {
                OR: [
                  { name: { contains: search, mode: 'insensitive' } },
                  { email: { contains: search, mode: 'insensitive' } },
                ],
              },
            },
          ];
        }

        const orders = await ctx.prisma.order.findMany({
          take: limit + 1,
          cursor: cursor ? { id: cursor } : undefined,
          where,
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            _count: {
              select: { items: true },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        });

        let nextCursor: typeof cursor | undefined = undefined;
        if (orders.length > limit) {
          const nextItem = orders.pop();
          nextCursor = nextItem?.id;
        }

        return {
          orders,
          nextCursor,
        };
      } catch (error) {
        console.error('Error fetching orders:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch orders',
        });
      }
    }),

  // Admin: Get order details by ID
  getOrderById: adminProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      try {
        const order = await ctx.prisma.order.findUnique({
          where: { id: input.id },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
            items: {
              include: {
                product: {
                  select: {
                    id: true,
                    name: true,
                    price: true,
                    images: {
                      take: 1,
                      select: { url: true },
                    },
                  },
                },
                variant: {
                  select: {
                    id: true,
                    name: true,
                    price: true,
                  },
                },
              },
            },
            address: true,
          },
        });

        if (!order) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Order not found',
          });
        }

        return order;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch order',
        });
      }
    }),

  // Admin: Get order statistics
  getOrderStats: adminProcedure.query(async ({ ctx }) => {
    try {
      const [
        totalOrders,
        pendingOrders,
        processingOrders,
        shippedOrders,
        deliveredOrders,
        cancelledOrders,
        totalRevenue,
      ] = await Promise.all([
        ctx.prisma.order.count(),
        ctx.prisma.order.count({ where: { status: OrderStatus.PENDING } }),
        ctx.prisma.order.count({ where: { status: OrderStatus.PROCESSING } }),
        ctx.prisma.order.count({ where: { status: OrderStatus.SHIPPED } }),
        ctx.prisma.order.count({ where: { status: OrderStatus.DELIVERED } }),
        ctx.prisma.order.count({ where: { status: OrderStatus.CANCELLED } }),
        ctx.prisma.order.aggregate({
          _sum: { total: true },
          where: { status: OrderStatus.DELIVERED },
        }),
      ]);

      // Get monthly revenue for the last 6 months
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      const monthlyRevenue = await ctx.prisma.$queryRaw`
        SELECT 
          DATE_TRUNC('month', "createdAt") as month,
          SUM(total) as total
        FROM "Order"
        WHERE "createdAt" >= ${sixMonthsAgo}
        AND status = 'DELIVERED'
        GROUP BY DATE_TRUNC('month', "createdAt")
        ORDER BY month ASC
      `;

      return {
        totalOrders,
        pendingOrders,
        processingOrders,
        shippedOrders,
        deliveredOrders,
        cancelledOrders,
        totalRevenue: totalRevenue._sum.total || 0,
        monthlyRevenue,
      };
    } catch (error) {
      console.error('Error fetching order stats:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch order statistics',
      });
    }
  }),

  // Admin: Update order status
  updateStatus: adminProcedure
    .input(
      z.object({
        orderId: z.string(),
        status: z.nativeEnum(OrderStatus),
        paymentStatus: z.nativeEnum(PaymentStatus).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Check if user is admin
      if (ctx.session.user.role !== 'ADMIN') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Not authorized',
        });
      }

      try {
        const { orderId, status, paymentStatus } = input;

        const data: any = { status };
        if (paymentStatus) {
          data.paymentStatus = paymentStatus;
        }

        // Update status timestamps
        if (status === OrderStatus.PROCESSING) {
          data.processingAt = new Date();
        } else if (status === OrderStatus.SHIPPED) {
          data.shippedAt = new Date();
        } else if (status === OrderStatus.DELIVERED) {
          data.deliveredAt = new Date();
        } else if (status === OrderStatus.CANCELLED) {
          data.cancelledAt = new Date();
        }

        const order = await ctx.prisma.order.update({
          where: { id: orderId },
          data,
        });

        // TODO: Send status update email to customer

        return order;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update order status',
        });
      }
    }),
});
