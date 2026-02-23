import fs from 'fs';

const filePath = './server/routers.ts';
let content = fs.readFileSync(filePath, 'utf-8');

// Add imports
const importSection = `import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { notifyOwner } from "./_core/notification";`;

const newImportSection = `import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { notifyOwner } from "./_core/notification";
import { storagePut } from "./storage";
import { COOKIE_NAME } from "@shared/const";`;

content = content.replace(importSection, newImportSection);

// Add upload router before reward router
const uploadRouter = `  // ============= FILE UPLOAD ROUTES =============
  upload: router({
    rewardImage: adminProcedure
      .input(z.object({
        filename: z.string(),
        base64: z.string(),
        mimeType: z.string(),
      }))
      .mutation(async ({ input }) => {
        try {
          const buffer = Buffer.from(input.base64, 'base64');
          if (buffer.length > 5 * 1024 * 1024) {
            throw new TRPCError({ code: 'BAD_REQUEST', message: 'File too large (max 5MB)' });
          }

          const timestamp = Date.now();
          const random = Math.random().toString(36).substring(7);
          const fileKey = \`rewards/\${timestamp}-\${random}-\${input.filename}\`;

          const { url } = await storagePut(fileKey, buffer, input.mimeType);
          return { url, success: true };
        } catch (error) {
          console.error('Upload error:', error);
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to upload image' });
        }
      }),
  }),

`;

const rewardRouterStart = `  // ============= REWARD ROUTES =============\n  reward: router({`;
content = content.replace(rewardRouterStart, uploadRouter + rewardRouterStart);

fs.writeFileSync(filePath, content, 'utf-8');
console.log('Upload router added!');
