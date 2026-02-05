import { z } from "zod";

const textSchema = z
  .string()
  .trim()
  .min(1, "text is required")
  .max(280, "text must be 280 characters or fewer");

export const createPostSchema = z.object({
  text: textSchema,
});

export const replySchema = z.object({
  text: textSchema,
  inReplyToTweetId: z.string().trim().min(1, "inReplyToTweetId is required"),
});

export const threadSchema = z.object({
  replyToTweetId: z.string().trim().min(1).optional(),
  tweets: z.array(z.object({ text: textSchema })).min(1, "tweets must not be empty"),
});
