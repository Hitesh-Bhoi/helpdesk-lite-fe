import { z } from "zod";

export const createCommentSchema = z
  .object({
    content: z.string().trim().min(1, "Comment content is required").max(5000),
  })
  .strict();

export type CreateCommentFormInput = z.input<typeof createCommentSchema>;
