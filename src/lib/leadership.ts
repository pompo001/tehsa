import { z } from 'zod';
import type { Tables } from '@/integrations/supabase/types';
export type Leader = Tables<'leaders'>;
export const leaderSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter the leader’s name').max(100),
  position: z.string().trim().min(2, 'Enter the leadership position').max(100),
  photoPath: z.string().regex(/^[0-9a-f-]{36}\.(jpg|png|webp)$/, 'Upload a leader photo'),
  active: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(10000),
});
