import { z } from "zod";

export const messageSchema = z.object({
  kind: z.enum(["contact", "volunteer", "partner"]),
  name: z.string().trim().min(1, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email").max(255),
  phone: z.string().trim().max(40),
  subject: z.string().trim().max(200),
  message: z.string().trim().min(1, "Please write a message").max(4000),
  trap: z.string().max(200),
  startedAt: z.number().int().positive(),
});

export type MessageInput = z.infer<typeof messageSchema>;

export function hasHumanSubmissionTiming(startedAt: number, now: number, minimumMs = 3000): boolean {
  return now >= startedAt && now - startedAt >= minimumMs;
}
