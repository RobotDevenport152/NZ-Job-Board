import { z } from 'zod';

export const SubmitApplicationSchema = z.object({
  jobId:     z.string().min(1),
  coverNote: z.string().max(2000).optional(),
});

export type SubmitApplicationInput = z.infer<typeof SubmitApplicationSchema>;
