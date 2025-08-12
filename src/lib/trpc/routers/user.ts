import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { protectedProcedure, router } from '../trpc';
import { hash } from 'argon2';

const userProfileInput = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  avatar: z.string().url().optional(),
});

const changePasswordInput = z.object({
  currentPassword: z.string().min(8, 'Password must be at least 8 characters'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});

export const userRouter = router({
  // Get current user's profile
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    try {
      return await ctx.prisma.user.findUnique({
        where: { id: ctx.session.user.id },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar: true,
          role: true,
          emailVerified: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch user profile',
      });
    }
  }),

  // Update user profile
  updateProfile: protectedProcedure
    .input(userProfileInput.partial())
    .mutation(async ({ input, ctx }) => {
      try {
        return await ctx.prisma.user.update({
          where: { id: ctx.session.user.id },
          data: input,
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatar: true,
          },
        });
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update profile',
        });
      }
    }),

  // Change password
  changePassword: protectedProcedure
    .input(changePasswordInput)
    .mutation(async ({ input, ctx }) => {
      const { currentPassword, newPassword } = input;

      try {
        // Get current user with password
        const user = await ctx.prisma.user.findUnique({
          where: { id: ctx.session.user.id },
          select: { password: true },
        });

        if (!user) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'User not found',
          });
        }

        // Verify current password
        const isValid = await verify(user.password, currentPassword);
        if (!isValid) {
          throw new TRPCError({
            code: 'UNAUTHORIZED',
            message: 'Current password is incorrect',
          });
        }

        // Hash new password
        const hashedPassword = await hash(newPassword);

        // Update password
        await ctx.prisma.user.update({
          where: { id: ctx.session.user.id },
          data: { password: hashedPassword },
        });

        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to change password',
        });
      }
    }),

  // Get user addresses
  getAddresses: protectedProcedure.query(async ({ ctx }) => {
    try {
      return await ctx.prisma.address.findMany({
        where: { userId: ctx.session.user.id },
        orderBy: { isDefault: 'desc' },
      });
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch addresses',
      });
    }
  }),

  // Add new address
  addAddress: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, 'Name is required'),
        phone: z.string().min(1, 'Phone number is required'),
        addressLine1: z.string().min(1, 'Address line 1 is required'),
        addressLine2: z.string().optional(),
        city: z.string().min(1, 'City is required'),
        state: z.string().min(1, 'State is required'),
        postalCode: z.string().min(1, 'Postal code is required'),
        country: z.string().min(1, 'Country is required'),
        isDefault: z.boolean().default(false),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        // If setting as default, unset any existing default address
        if (input.isDefault) {
          await ctx.prisma.address.updateMany({
            where: {
              userId: ctx.session.user.id,
              isDefault: true,
            },
            data: {
              isDefault: false,
            },
          });
        }

        return await ctx.prisma.address.create({
          data: {
            ...input,
            userId: ctx.session.user.id,
          },
        });
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to add address',
        });
      }
    }),

  // Update address
  updateAddress: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        data: z.object({
          name: z.string().min(1, 'Name is required').optional(),
          phone: z.string().min(1, 'Phone number is required').optional(),
          addressLine1: z.string().min(1, 'Address line 1 is required').optional(),
          addressLine2: z.string().optional(),
          city: z.string().min(1, 'City is required').optional(),
          state: z.string().min(1, 'State is required').optional(),
          postalCode: z.string().min(1, 'Postal code is required').optional(),
          country: z.string().min(1, 'Country is required').optional(),
          isDefault: z.boolean().optional(),
        }),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { id, data } = input;

      try {
        // Verify user owns this address
        const address = await ctx.prisma.address.findUnique({
          where: { id },
        });

        if (!address || address.userId !== ctx.session.user.id) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Address not found',
          });
        }

        // If setting as default, unset any existing default address
        if (data.isDefault) {
          await ctx.prisma.address.updateMany({
            where: {
              userId: ctx.session.user.id,
              isDefault: true,
              id: { not: id },
            },
            data: {
              isDefault: false,
            },
          });
        }

        return await ctx.prisma.address.update({
          where: { id },
          data,
        });
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update address',
        });
      }
    }),

  // Delete address
  deleteAddress: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      try {
        // Verify user owns this address
        const address = await ctx.prisma.address.findUnique({
          where: { id: input.id },
        });

        if (!address || address.userId !== ctx.session.user.id) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Address not found',
          });
        }

        await ctx.prisma.address.delete({
          where: { id: input.id },
        });

        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to delete address',
        });
      }
    }),

  // Admin: Get all users
  getAll: protectedProcedure.query(async ({ ctx }) => {
    // Check if user is admin
    if (ctx.session.user.role !== 'ADMIN') {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Not authorized',
      });
    }

    try {
      return await ctx.prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          emailVerified: true,
          createdAt: true,
          _count: {
            select: { orders: true },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    } catch (error) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to fetch users',
      });
    }
  }),

  // Admin: Update user role
  updateRole: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
        role: z.enum(['USER', 'ADMIN']),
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

      // Prevent changing own role
      if (input.userId === ctx.session.user.id) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Cannot change your own role',
        });
      }

      try {
        return await ctx.prisma.user.update({
          where: { id: input.userId },
          data: { role: input.role },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        });
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update user role',
        });
      }
    }),
});
