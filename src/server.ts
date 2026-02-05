import "dotenv/config";
import express from "express";
import rateLimit from "express-rate-limit";
import { XClient } from "./xClient.js";
import { createPostSchema, replySchema, threadSchema } from "./validators.js";

const requiredEnv = [
  "X_API_BASE_URL",
  "X_CONSUMER_KEY",
  "X_CONSUMER_SECRET",
  "X_ACCESS_TOKEN",
  "X_ACCESS_TOKEN_SECRET",
];

for (const key of requiredEnv) {
  if (!process.env[key]) {
    throw new Error(`Missing required env var: ${key}`);
  }
}

const app = express();
app.use(express.json({ limit: "1mb" }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

const client = new XClient({
  baseUrl: process.env.X_API_BASE_URL!,
  consumerKey: process.env.X_CONSUMER_KEY!,
  consumerSecret: process.env.X_CONSUMER_SECRET!,
  accessToken: process.env.X_ACCESS_TOKEN!,
  accessTokenSecret: process.env.X_ACCESS_TOKEN_SECRET!,
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/posts", async (req, res) => {
  const parsed = createPostSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  try {
    const data = await client.createPost({ text: parsed.data.text });
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err?.response?.data ?? err?.message ?? "unknown error" });
  }
});

app.post("/replies", async (req, res) => {
  const parsed = replySchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  try {
    const data = await client.createPost({
      text: parsed.data.text,
      inReplyToTweetId: parsed.data.inReplyToTweetId,
    });
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err?.response?.data ?? err?.message ?? "unknown error" });
  }
});

app.post("/tweet", async (req, res) => {
  const body = req.body ?? {};
  if (body?.inReplyToTweetId) {
    const parsed = replySchema.safeParse(body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }
    try {
      const data = await client.createPost({
        text: parsed.data.text,
        inReplyToTweetId: parsed.data.inReplyToTweetId,
      });
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err?.response?.data ?? err?.message ?? "unknown error" });
    }
    return;
  }
  const parsed = createPostSchema.safeParse(body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  try {
    const data = await client.createPost({ text: parsed.data.text });
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err?.response?.data ?? err?.message ?? "unknown error" });
  }
});

app.post("/thread", async (req, res) => {
  const parsed = threadSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { tweets, replyToTweetId } = parsed.data;
  const results: any[] = [];
  let replyTo = replyToTweetId;

  try {
    for (const tweet of tweets) {
      const data = await client.createPost({
        text: tweet.text,
        inReplyToTweetId: replyTo,
      });
      results.push(data);
      const newId = data?.data?.id;
      if (!newId) {
        throw new Error("Missing tweet id in response");
      }
      replyTo = newId;
    }
    res.json({ ok: true, results });
  } catch (err: any) {
    res.status(500).json({ error: err?.response?.data ?? err?.message ?? "unknown error", results });
  }
});

const port = Number(process.env.PORT ?? 3005);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`X API service listening on http://127.0.0.1:${port}`);
});
