import { z } from "zod";

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const todoSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional().nullable(),
  isCompleted: z.boolean(),
  owner: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const authResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    user: userSchema,
    token: z.string(),
  }),
});

export const todosResponseSchema = z.object({
  success: z.boolean(),
  data: z.array(todoSchema),
});

export const todoResponseSchema = z.object({
  success: z.boolean(),
  data: todoSchema,
});

export const forgotPasswordResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.object({
    resetToken: z.string(),
  }),
});

export const resetPasswordResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

export const deleteTodoResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

export type AuthUser = z.infer<typeof userSchema>;
export type TodoItem = z.infer<typeof todoSchema>;

