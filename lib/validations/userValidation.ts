import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().min(1, 'Email required').email('Invalid email'),
  password: z.string().min(1, 'Password required'),
});

export const registerBaseSchema = z.object({
  name: z.string()
    .min(1, 'Name required')
    .regex(/^[A-Za-z\s]+$/, 'Only letters and spaces'),
  email: z.string()
    .min(1, 'Email required')
    .email('Invalid email'),
  password: z.string()
    .min(1, 'Password required')
    .regex(/^[A-Za-z0-9_@]{8,}$/, 'Min 8 chars: letters, numbers, _ or @'),
  confirmPassword: z.string(),
  nidNumber: z.string()
    .min(1, 'NID required')
    .regex(/^\d{13}$|^\d{17}$/, 'NID must be 13 or 17 digits'),
});

export type RegisterFormData = z.infer<typeof registerBaseSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;