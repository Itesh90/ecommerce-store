import { createRouteHandler } from 'uploadthing/next';
import { UTApi } from 'uploadthing/server';
import { z } from 'zod';

export const utapi = new UTApi();

const fileRouter = {
  productImage: {
    image: {
      maxFileSize: '4MB',
      maxFileCount: 10,
      mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    },
    metadata: z.object({
      productId: z.string().optional(),
      userId: z.string(),
    }),
  },
  categoryImage: {
    image: {
      maxFileSize: '4MB',
      maxFileCount: 1,
      mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    },
    metadata: z.object({
      categoryId: z.string().optional(),
      userId: z.string(),
    }),
  },
} as const;

export const { GET, POST, middleware } = createRouteHandler({
  router: fileRouter,
  config: {
    uploadthingId: process.env.UPLOADTHING_APP_ID,
    uploadthingSecret: process.env.UPLOADTHING_SECRET,
    isDev: process.env.NODE_ENV === 'development',
  },
});

export type OurFileRouter = typeof fileRouter;
