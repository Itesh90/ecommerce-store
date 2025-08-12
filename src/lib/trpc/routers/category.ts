import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { publicProcedure, router } from '../trpc';

const categoryInput = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  image: z.string().url().optional(),
  parentId: z.string().optional(),
  isFeatured: z.boolean().default(false),
});

export const categoryRouter = router({
  // Get all categories
  getAll: publicProcedure.query(async ({ ctx }) => {
    try {
      return await ctx.prisma.category.findMany({
        include: {
          parent: true,
          children: true,
          _count: {
            select: { products: true },
          },
        },
        orderBy: {
          name: 'asc',
        },
      });
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch categories',
      });
    }
  }),

  // Get featured categories
  getFeatured: publicProcedure.query(async ({ ctx }) => {
    try {
      return await ctx.prisma.category.findMany({
        where: {
          isFeatured: true,
        },
        include: {
          _count: {
            select: { products: true },
          },
        },
        take: 6,
      });
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch featured categories',
      });
    }
  }),

  // Get category by ID
  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const category = await ctx.prisma.category.findUnique({
        where: { id: input.id },
        include: {
          parent: true,
          children: true,
          products: {
            include: {
              category: true,
            },
          },
        },
      });

      if (!category) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Category not found',
        });
      }

      return category;
    }),

  // Create category (admin only)
  create: publicProcedure
    .input(categoryInput)
    .mutation(async ({ input, ctx }) => {
      try {
        const category = await ctx.prisma.category.create({
          data: input,
        });
        return category;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create category',
        });
      }
    }),

  // Update category (admin only)
  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        data: categoryInput.partial(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const category = await ctx.prisma.category.update({
          where: { id: input.id },
          data: input.data,
        });
        return category;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update category',
        });
      }
    }),

  // Delete category (admin only)
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      try {
        // Check if category has products
        const products = await ctx.prisma.product.findMany({
          where: { categoryId: input.id },
        });

        if (products.length > 0) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Cannot delete category with products',
          });
        }

        await ctx.prisma.category.delete({
          where: { id: input.id },
        });
        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to delete category',
        });
      }
    }),
});
