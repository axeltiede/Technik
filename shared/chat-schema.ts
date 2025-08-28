import { z } from "zod";

export const chatMessageSchema = z.object({
  id: z.string(),
  userId: z.string(),
  username: z.string(),
  userInitials: z.string(),
  message: z.string(),
  timestamp: z.date(),
});

export const sendMessageSchema = z.object({
  message: z.string().min(1).max(500),
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type SendMessage = z.infer<typeof sendMessageSchema>;