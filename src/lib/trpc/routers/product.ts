import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { adminProcedure, publicProcedure, router } from '../trpc';

export const productInput = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().min(10, 'Description must be at least 10 characters').optional(),
  price: z.number().min(0, 'Price must be a positive number'),
  compareAtPrice: z.number().optional().nullable(),
  costPerItem: z.number().optional().nullable(),
  sku: z.string().optional(),
  barcode: z.string().optional(),
  images: z.array(z.string().url()).optional(),
  categoryId: z.string().min(1, 'Category is required'),
  inventory: z.number().min(0, 'Inventory cannot be negative').default(0),
  status: z.enum(['active', 'draft', 'archived']).default('draft'),
  isFeatured: z.boolean().default(false),
  trackInventory: z.boolean().default(true),
  isTaxable: z.boolean().default(true),
  requiresShipping: z.boolean().default(true),
  weight: z.number().optional().nullable(),
  weightUnit: z.enum(['g', 'kg', 'oz', 'lb']).default('kg'),
});

// Input schema for product listing with filters and pagination
const productFilterInput = z.object({
  categoryId: z.string().optional(),
  status: z.enum(['active', 'draft', 'archived']).optional(),
  featured: z.boolean().optional(),
  search: z.string().optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
  sortBy: z.enum(['name', 'price', 'createdAt', 'updatedAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const productRouter = router({
  // Get all products with pagination and filters (admin)
  list: adminProcedure
    .input(productFilterInput)
    .query(async ({ ctx, input }) => {
      const { page, limit, sortBy, sortOrder, ...filters } = input;
      const skip = (page - 1) * limit;
      
      const where = {
        ...(filters.categoryId && { categoryId: filters.categoryId }),
        ...(filters.status && { status: filters.status }),
        ...(filters.featured !== undefined && { isFeatured: filters.featured }),
        ...(filters.search && {
          OR: [
            { name: { contains: filters.search, mode: 'insensitive' } },
            { description: { contains: filters.search, mode: 'insensitive' } },
            { sku: { contains: filters.search, mode: 'insensitive' } },
          ],
        }),
      };

      try {
        const [items, total] = await Promise.all([
          ctx.prisma.product.findMany({
            where,
            include: {
              category: true,
            },
            orderBy: {
              [sortBy]: sortOrder,
            },
            skip,
            take: limit,
          }),
          ctx.prisma.product.count({ where }),
        ]);

        return {
          items,
          meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
          },
        };
      } catch (error) {
        console.error('Error fetching products:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch products',
        });
      }
    }),

  // Get all products (public)
  getAll: publicProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(20),
        cursor: z.string().nullish(),
      })
    )
    .query(async ({ ctx, input }) => {
      const { limit, cursor } = input;
      
      try {
        const items = await ctx.prisma.product.findMany({
          where: {
            status: 'active',
            isArchived: false,
          },
          include: {
            category: true,
          },
          take: limit + 1,
          cursor: cursor ? { id: cursor } : undefined,
          orderBy: {
            createdAt: 'desc',
          },
        });

        let nextCursor: typeof cursor | undefined = undefined;
        if (items.length > limit) {
          const nextItem = items.pop();
          nextCursor = nextItem?.id;
        }

        return {
          items,
          nextCursor,
        };
      } catch (error) {
        console.error('Error fetching products:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch products',
        });
      }
    }),

  // Get featured products
  getFeatured: publicProcedure.query(async ({ ctx }) => {
    try {
      return await ctx.prisma.product.findMany({
        where: {
          isFeatured: true,
          isArchived: false,
        },
        include: {
          category: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch featured products',
      });
    }
  }),

  // Get product by ID (public)
  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      try {
        const product = await ctx.prisma.product.findUnique({
          where: { 
            id: input.id,
            status: 'active',
            isArchived: false,
          },
          include: {
            category: true,
          },
        });

        if (!product) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Product not found',
          });
        }

        return product;
      } catch (error) {
        console.error(`Error fetching product ${input.id}:`, error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch product',
        });
      }
    }),

  // Get product by ID (admin - includes all statuses)
  getByIdAdmin: adminProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      try {
        const product = await ctx.prisma.product.findUnique({
          where: { id: input.id },
          include: {
            category: true,
          },
        });

        if (!product) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Product not found',
          });
        }

        return product;
      } catch (error) {
        console.error(`Error fetching product ${input.id}:`, error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch product',
        });
      }
    }),

  // Create product (admin only)
  create: adminProcedure
    .input(productInput)
    .mutation(async ({ input, ctx }) => {
      try {
        const product = await ctx.prisma.product.create({
          data: {
            ...input,
            images: input.images || [],
            isArchived: input.status === 'archived',
          },
        });
        
        // Invalidate product list cache if needed
        // await ctx.redis?.del('products:list');
        
        return product;
      } catch (error) {
        console.error('Error creating product:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create product',
        });
      }
    }),

  // Update product (admin only)
  update: adminProcedure
    .input(
      z.object({
        id: z.string(),
        data: productInput.partial(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const { id, data } = input;
        
        // Check if product exists
        const existingProduct = await ctx.prisma.product.findUnique({
          where: { id },
        });
        
        if (!existingProduct) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Product not found',
          });
        }
        
        const updatedProduct = await ctx.prisma.product.update({
          where: { id },
          data: {
            ...data,
            isArchived: data.status === 'archived',
          },
        });
        
        // Invalidate product cache
        // await ctx.redis?.del(`product:${id}`);
        // await ctx.redis?.del('products:list');
        
        return updatedProduct;
      } catch (error) {
        console.error(`Error updating product ${input.id}:`, error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update product',
        });
      }
    }),

  // Delete product (admin only)
  delete: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      try {
        // Check if product exists
        const existingProduct = await ctx.prisma.product.findUnique({
          where: { id: input.id },
        });
        
        if (!existingProduct) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Product not found',
          });
        }
        
        // Instead of deleting, we'll archive the product to preserve order history
        // await ctx.prisma.product.delete({ where: { id: input.id } });
        
        const archivedProduct = await ctx.prisma.product.update({
          where: { id: input.id },
          data: {
            status: 'archived',
            isArchived: true,
          },
        });
        
        // Invalidate caches
        // await ctx.redis?.del(`product:${input.id}`);
        // await ctx.redis?.del('products:list');
        
        return { success: true, product: archivedProduct };
      } catch (error) {
        console.error(`Error deleting product ${input.id}:`, error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to delete product',
        });
      }
    }),
});
